-- Phase 13 rollback - remove the referral program and restore the Phase 7c
-- entitlement functions exactly as they were before Phase 13.

drop trigger if exists referrals_on_mock_insert on public.mock_results;

drop function if exists public.admin_referrals_set(boolean, boolean);
drop function if exists public.referral_admin_state();
drop function if exists public.start_referral_trial();
drop function if exists public.referral_redeem(text);
drop function if exists public.referral_status();

create or replace function public.get_entitlement(p_device_id text default null)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  m public.school_members;
  s public.schools;
  ck private.content_keys;
  paid boolean;
  school_ok boolean;
  is_full boolean;
  school_id uuid;
  seat_no int;
  school_name text;
  school_expires date;
  offline_until timestamptz;
  server_now timestamptz := now();
  claims jsonb;
  lease jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into p from public.profiles where id = uid;
  if not found then raise exception 'profile not found' using errcode = 'P0002'; end if;
  select * into ck from private.content_keys where active order by created_at desc limit 1;
  if not found then raise exception 'no active content key' using errcode = 'P0001'; end if;

  paid := p.plan = 'full' and (p.plan_expires is null or p.plan_expires > server_now);
  school_ok := false; school_id := null; seat_no := null; school_name := null; school_expires := null;

  select * into m from public.school_members
   where user_id = uid and role = 'learner' and status = 'active' and verified_at is not null
   order by joined_at limit 1;
  if found then
    select * into s from public.schools where id = m.school_id;
    if found and s.status in ('active','pilot') and (s.expires_at is null or s.expires_at > server_now) then
      school_ok := true; school_id := s.id; seat_no := m.seat_no;
      school_name := s.name; school_expires := s.expires_at::date;
    end if;
  end if;

  is_full := paid or school_ok;

  if not is_full then
    offline_until := null;
  elsif paid then
    offline_until := server_now + interval '14 days';
    if p.plan_expires is not null then offline_until := least(offline_until, p.plan_expires); end if;
  else
    offline_until := server_now + interval '7 days';
    if school_expires is not null then
      offline_until := least(offline_until, (school_expires + interval '1 day')::timestamptz);
    end if;
  end if;

  claims := jsonb_build_object(
    'v', 1, 'uid', uid, 'full', is_full,
    'source', case when paid then 'paid' when school_ok then 'school' else 'free' end,
    'plan', p.plan, 'planExpires', p.plan_expires,
    'school', case when school_ok then p.school_code else null end,
    'schoolId', school_id, 'seatNo', seat_no,
    'schoolName', school_name, 'schoolExpires', school_expires,
    'bundle', ck.bundle, 'contentKeyId', ck.key_id,
    'iat', server_now, 'serverTime', server_now, 'offlineUntil', offline_until, 'deviceId', p_device_id
  );
  lease := private.sign_lease(claims);

  return jsonb_build_object(
    'lease', lease,
    'content', case when is_full
      then jsonb_build_object('keyId', ck.key_id, 'key', encode(ck.key, 'base64')) else null end
  );
end $$;
revoke all on function public.get_entitlement(text) from public;
grant execute on function public.get_entitlement(text) to authenticated;

create or replace function public.get_corrections()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  v_full boolean := false;
  v_enabled boolean := false;
  v_free jsonb := '[]'::jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into p from public.profiles where id = uid;
  if not found then raise exception 'profile not found' using errcode = 'P0002'; end if;

  v_full := (p.plan = 'full' and (p.plan_expires is null or p.plan_expires > now()));
  if not v_full then
    if exists (
      select 1 from public.school_members m
      join public.schools s on s.id = m.school_id
      where m.user_id = uid and m.role = 'learner' and m.status = 'active'
        and m.verified_at is not null
        and s.status in ('active','pilot')
        and (s.expires_at is null or s.expires_at > now())
    ) then
      v_full := true;
    end if;
  end if;

  select coalesce((value #>> '{}')::boolean, false) into v_enabled
    from public.app_settings where key = 'learning_materials_enabled';
  select coalesce(value, '[]'::jsonb) into v_free
    from public.app_settings where key = 'free_question_ids';

  return jsonb_build_object(
    'materialsEnabled', coalesce(v_enabled, false),
    'corrections', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.question_id, 'fields', c.fields)
                       order by c.question_id)
      from public.question_corrections c
      where c.status = 'approved'
        and (v_full or (v_free ? c.question_id))
    ), '[]'::jsonb),
    'materials', coalesce((
      select jsonb_object_agg(r.question_id,
               jsonb_build_object('l', r.material_lesson, 'b', r.material_block, 'a', r.material_article))
      from public.question_reviews r
      where r.material_status = 'approved' and r.material_lesson is not null
        and (v_full or (v_free ? r.question_id))
    ), '{}'::jsonb),
    'hidden', coalesce((
      select jsonb_agg(r.question_id order by r.question_id)
      from public.question_reviews r
      where r.hidden and r.question_status <> 'approved'
        and (v_full or (v_free ? r.question_id))
    ), '[]'::jsonb)
  );
end $$;
revoke all on function public.get_corrections() from public;
grant execute on function public.get_corrections() to authenticated;

drop function if exists private.referral_on_mock_insert();
drop function if exists private.referral_qualify(uuid, text);
drop function if exists private.referral_credit(uuid, uuid, text, integer);
drop function if exists private.referral_is_paid_active(uuid, timestamptz);
drop function if exists private.referral_is_school_active(uuid, timestamptz);
drop function if exists private.referral_ensure_code(uuid);
drop function if exists private.referral_new_code();
drop function if exists private.referral_forbid_change();
drop function if exists private.setting_ts(text, timestamptz);
drop function if exists private.setting_int(text, integer, integer, integer);
drop function if exists private.setting_bool(text, boolean);

drop table if exists public.referral_events;
drop table if exists public.referral_trials;
drop table if exists public.referral_rewards;
drop table if exists public.referral_wallets;
drop table if exists public.referrals;
drop table if exists public.referral_codes;

delete from public.app_settings where key in (
  'referrals_enabled', 'referral_trials_enabled', 'referral_reward_minutes',
  'referral_max_banked_minutes', 'referral_redeem_max_age_days',
  'referral_program_started_at'
);
