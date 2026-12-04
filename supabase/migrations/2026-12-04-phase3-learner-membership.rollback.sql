-- Rollback for Phase 3 learner membership.
--
-- Drops the Phase 3 objects and restores the Phase 1/2 function bodies that
-- Phase 3 replaced (get_entitlement, school_overview). It does not delete
-- Phase 1/2 rows or any profile/payment/progress data. Learner memberships are
-- removed with the Phase 3 columns.

drop function if exists public.school_requests();
drop function if exists public.school_roster();
drop function if exists public.school_revoke_learner(uuid);
drop function if exists public.school_approve_learner(uuid);
drop function if exists public.record_mock_result(text, int, int, jsonb);
drop function if exists public.my_school_data();
drop function if exists public.set_consent(boolean, text);
drop function if exists public.cancel_school_request();
drop function if exists public.request_school_seat(text);
drop function if exists public.school_learner_member(uuid);
drop function if exists public.learner_stats(uuid);
drop function if exists public.readiness_band(int, numeric, boolean);
drop function if exists public.can_school_view_user(uuid);

drop table if exists public.mock_results;

alter table public.school_members drop column if exists verified_at;
alter table public.school_members drop column if exists verified_by;
alter table public.school_members drop column if exists consent_at;
alter table public.school_members drop column if exists consent_version;
alter table public.school_members drop column if exists consent_revoked_at;
alter table public.school_members drop column if exists revoked_at;
drop index if exists public.school_members_active_learners_idx;

alter table public.school_members drop constraint if exists school_members_role_check;
alter table public.school_members add constraint school_members_role_check check (role in ('owner','instructor'));
alter table public.school_members drop constraint if exists school_members_status_check;
alter table public.school_members add constraint school_members_status_check check (status in ('active','revoked'));

-- Restore Phase 2 school_overview().
create or replace function public.school_overview()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
  s public.schools;
  attributed int;
  active7 int;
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
  select count(*) into attributed from public.profiles p where p.school_code = s.code;
  select count(*) into active7
    from public.profiles p join public.progress pr on pr.user_id = p.id
   where p.school_code = s.code and pr.updated_at >= now() - interval '7 days';
  pending := null; review := null;
  if m.role = 'owner' then
    select count(*) into pending from public.school_payments where school_id = s.id and status = 'pending';
    select jsonb_build_object('id', r.id, 'rating', r.rating, 'status', r.status, 'period', r.review_period)
      into review from public.school_reviews r
     where r.school_id = s.id and r.review_period = period order by r.created_at desc limit 1;
  end if;
  return jsonb_build_object(
    'role', m.role,
    'school', jsonb_build_object('id', s.id, 'code', s.code, 'name', s.name, 'status', s.status,
      'seats', s.seats, 'startsAt', s.starts_at, 'expiresAt', s.expires_at,
      'contactName', s.contact_name, 'contactPhone', s.contact_phone, 'notes', s.notes),
    'attributed', public.small_count(attributed),
    'active7', public.small_count(active7),
    'pendingPayments', pending, 'review', review, 'period', period, 'verified', false);
end $$;
revoke all on function public.school_overview() from public;
grant execute on function public.school_overview() to authenticated;

-- Restore Phase 0.5 get_entitlement().
create or replace function public.get_entitlement(p_device_id text default null)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  s record;
  ck private.content_keys;
  paid boolean;
  school_ok boolean;
  is_full boolean;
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
  school_ok := false; school_name := null; school_expires := null;
  if p.school_code is not null then
    select * into s from public.school_code_info(p.school_code);
    if found and s.active and (s.expires is null or s.expires >= current_date) then
      school_ok := true; school_name := s.name; school_expires := s.expires;
    end if;
  end if;
  is_full := paid or school_ok;
  if not is_full then offline_until := null;
  elsif paid then
    offline_until := server_now + interval '14 days';
    if p.plan_expires is not null then offline_until := least(offline_until, p.plan_expires); end if;
  else
    offline_until := server_now + interval '7 days';
    if school_expires is not null then offline_until := least(offline_until, (school_expires + interval '1 day')::timestamptz); end if;
  end if;
  claims := jsonb_build_object('v',1,'uid',uid,'full',is_full,
    'source', case when paid then 'paid' when school_ok then 'school' else 'free' end,
    'plan', p.plan, 'planExpires', p.plan_expires,
    'school', p.school_code, 'schoolName', school_name, 'schoolExpires', school_expires,
    'bundle', ck.bundle, 'contentKeyId', ck.key_id,
    'iat', server_now, 'serverTime', server_now, 'offlineUntil', offline_until, 'deviceId', p_device_id);
  lease := private.sign_lease(claims);
  return jsonb_build_object('lease', lease,
    'content', case when is_full then jsonb_build_object('keyId', ck.key_id, 'key', encode(ck.key, 'base64')) else null end);
end $$;
revoke all on function public.get_entitlement(text) from public;
grant execute on function public.get_entitlement(text) to authenticated;
