-- Phase 7c - retire the Phase 0 school-code bridge.
--
-- The old ?school=CODE / Settings "school code" path set profiles.school_code
-- and get_entitlement()/get_corrections() trusted a hardcoded two-code allowlist
-- (school_code_info). That granted full access with no membership row, no seat
-- approval, no consent and an expiry that ignored the schools table.
--
-- Phase 7c removes the bridge from both learner-facing functions, stops
-- school_overview counting legacy profiles.school_code as attributed activity,
-- and drops redeem_school_code()/school_code_info(). Access now comes only from
-- an active paid plan or an active, verified school_members row on an active
-- school that has not expired.
--
-- Preconditions checked before writing: production has 0 profiles with
-- school_code set, so no existing account depends on the bridge. Cached offline
-- leases on old devices expire naturally and are untouched by this migration.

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

create or replace function public.school_overview()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
  s public.schools;
  verified int;
  pending int;
  review jsonb;
  period text := to_char(now(), 'YYYY-MM');
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into m from public.school_members
   where user_id = uid and status = 'active' and role in ('owner','instructor')
   order by joined_at limit 1;
  if not found then raise exception 'not authorized' using errcode = '42501'; end if;
  select * into s from public.schools where id = m.school_id;

  select count(*) into verified from public.school_members lm
   where lm.school_id = s.id and lm.role = 'learner' and lm.status = 'active' and lm.verified_at is not null;

  pending := null;
  review := null;
  if m.role = 'owner' then
    select count(*) into pending from public.school_payments
     where school_id = s.id and status = 'pending';
    select jsonb_build_object('id', r.id, 'rating', r.rating, 'status', r.status, 'period', r.review_period)
      into review from public.school_reviews r
     where r.school_id = s.id and r.review_period = period
     order by r.created_at desc limit 1;
  end if;

  return jsonb_build_object(
    'role', m.role,
    'school', jsonb_build_object(
      'id', s.id, 'code', s.code, 'name', s.name, 'status', s.status,
      'seats', s.seats, 'startsAt', s.starts_at, 'expiresAt', s.expires_at,
      'contactName', s.contact_name, 'contactPhone', s.contact_phone, 'notes', s.notes
    ),
    'verified', false,
    'verifiedLearners', public.small_count(verified),
    'pendingPayments', pending,
    'review', review,
    'period', period
  );
end $$;
revoke all on function public.school_overview() from public;
grant execute on function public.school_overview() to authenticated;

-- Drop the bridge only after both dependants above have been replaced.
drop function if exists public.redeem_school_code(text);
drop function if exists public.school_code_info(text);
