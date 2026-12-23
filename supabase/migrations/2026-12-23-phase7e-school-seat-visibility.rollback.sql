-- Rollback Phase 7e: restore the optional-consent columns/functions used by
-- Phase 3 + 7d and remove leave_school_seat().
--
-- Run after rolling back 7e only (7a-7d stay applied).

alter table public.school_members add column if not exists consent_at timestamptz;
alter table public.school_members add column if not exists consent_version text;
alter table public.school_members add column if not exists consent_revoked_at timestamptz;

drop function if exists public.leave_school_seat();

drop policy if exists mock_results_select_school on public.mock_results;
create policy mock_results_select_school on public.mock_results
  for select to authenticated using (public.can_school_view_user(user_id));
drop function if exists public.can_school_view_mock(uuid, timestamptz);

create or replace function public.can_school_view_user(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.school_members m
    where m.user_id = p_user and m.role = 'learner' and m.status = 'active'
      and m.verified_at is not null and m.consent_at is not null
      and public.is_school_staff(m.school_id)
  );
$$;
revoke all on function public.can_school_view_user(uuid) from public;
grant execute on function public.can_school_view_user(uuid) to authenticated;

create or replace function public.request_school_seat(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  v_code text := upper(trim(coalesce(p_code, '')));
  sch public.schools;
  m public.school_members;
  used int;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into sch from public.schools where code = v_code for update;
  if not found then raise exception 'invalid school code' using errcode = '22023'; end if;
  if sch.status not in ('active','pilot') then raise exception 'school not active' using errcode = '22023'; end if;
  if sch.expires_at is not null and sch.expires_at <= now() then raise exception 'school licence expired' using errcode = '22023'; end if;

  select * into m from public.school_members
   where user_id = uid and role = 'learner' and status in ('active','pending')
   order by joined_at limit 1;
  if found then
    if m.school_id = sch.id then
      return jsonb_build_object('ok', true, 'schoolId', sch.id, 'name', sch.name,
                                'status', m.status, 'verified', m.verified_at is not null,
                                'consent', m.consent_at is not null);
    end if;
    raise exception 'already a member of another school' using errcode = '22023';
  end if;

  select count(*) into used from public.school_members
   where school_id = sch.id and role = 'learner' and status = 'active' and verified_at is not null;
  if used >= sch.seats then raise exception 'no free seat at this school' using errcode = '22023'; end if;

  select * into m from public.school_members
   where school_id = sch.id and user_id = uid and role = 'learner' and status = 'revoked'
   order by joined_at desc limit 1
   for update;
  if found then
    update public.school_members
       set status = 'pending', verified_at = null, verified_by = null,
           consent_at = null, consent_version = null, consent_revoked_at = null,
           revoked_at = null, seat_no = null, last_seen_at = null, joined_at = now()
     where id = m.id returning * into m;
  else
    insert into public.school_members (school_id, user_id, role, status)
    values (sch.id, uid, 'learner', 'pending')
    returning * into m;
  end if;

  return jsonb_build_object('ok', true, 'schoolId', sch.id, 'name', sch.name,
                            'status', m.status, 'verified', m.verified_at is not null,
                            'consent', m.consent_at is not null);
end $$;
revoke all on function public.request_school_seat(text) from public;
grant execute on function public.request_school_seat(text) to authenticated;

create or replace function public.cancel_school_request()
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); n int;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  update public.school_members set status = 'revoked', revoked_at = now()
   where user_id = uid and role = 'learner' and status = 'pending';
  get diagnostics n = row_count;
  return jsonb_build_object('ok', true, 'cancelled', n);
end $$;
revoke all on function public.cancel_school_request() from public;
grant execute on function public.cancel_school_request() to authenticated;

create or replace function public.touch_last_seen()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  ts timestamptz;
  n int;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  update public.school_members
     set last_seen_at = now()
   where user_id = uid and role = 'learner' and status = 'active'
     and verified_at is not null and consent_at is not null;
  get diagnostics n = row_count;
  if n > 0 then
    select last_seen_at into ts from public.school_members
     where user_id = uid and role = 'learner' and status = 'active'
       and verified_at is not null and consent_at is not null
     order by joined_at limit 1;
  end if;
  return jsonb_build_object('ok', true, 'updated', n, 'at', ts);
end $$;
revoke all on function public.touch_last_seen() from public;
grant execute on function public.touch_last_seen() to authenticated;

create or replace function public.set_consent(p_grant boolean, p_version text default 'v1')
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into m from public.school_members
   where user_id = uid and role = 'learner' and status = 'active' and verified_at is not null
   order by joined_at limit 1;
  if not found then raise exception 'no verified membership' using errcode = '22023'; end if;

  if p_grant then
    update public.school_members
       set consent_at = now(),
           consent_version = coalesce(nullif(trim(p_version), ''), 'v1'),
           consent_revoked_at = null,
           last_seen_at = null
     where id = m.id returning * into m;
  else
    update public.school_members
       set consent_at = null, consent_revoked_at = now(), last_seen_at = null
     where id = m.id returning * into m;
  end if;

  return jsonb_build_object('ok', true, 'consent', m.consent_at is not null,
                            'version', m.consent_version, 'at', m.consent_at);
end $$;
revoke all on function public.set_consent(boolean, text) from public;
grant execute on function public.set_consent(boolean, text) to authenticated;

create or replace function public.my_school_data()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
  s public.schools;
  stats jsonb;
  act jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into m from public.school_members
   where user_id = uid and role = 'learner' and status in ('active','pending')
   order by joined_at limit 1;
  if not found then return null; end if;

  select * into s from public.schools where id = m.school_id;
  stats := public.learner_stats_since(uid, m.consent_at);
  act := public.learner_activity_summary(uid, m.consent_at, m.last_seen_at);

  return jsonb_build_object(
    'schoolId', s.id, 'schoolName', s.name, 'status', m.status,
    'verified', m.verified_at is not null,
    'consent', m.consent_at is not null, 'consentVersion', m.consent_version,
    'seatNo', m.seat_no,
    'schoolSees', case
      when m.status = 'active' and m.verified_at is not null and m.consent_at is not null
      then jsonb_build_object(
        'name', coalesce(nullif(trim((select name from public.profiles where id = uid)), ''), 'Umunyeshuri'),
        'mocks', stats->'mocks', 'best', stats->'best', 'avg', stats->'avg',
        'band', stats->'band', 'weakTopics', stats->'weakTopics',
        'lastActive', act->'lastActive', 'lastActiveKind', act->'lastActiveKind')
      else null end
  );
end $$;
revoke all on function public.my_school_data() from public;
grant execute on function public.my_school_data() to authenticated;

create or replace function public.school_approve_learner(p_member_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  v_school_id uuid;
  m public.school_members;
  sch public.schools;
  used int;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select school_id into v_school_id from public.school_members where id = p_member_id;
  if not found then raise exception 'member not found' using errcode = 'P0002'; end if;
  select * into sch from public.schools where id = v_school_id for update;
  if not found then raise exception 'school not found' using errcode = 'P0002'; end if;
  select * into m from public.school_members where id = p_member_id for update;
  if not found then raise exception 'member not found' using errcode = 'P0002'; end if;
  if m.role <> 'learner' then raise exception 'not a learner member' using errcode = '22023'; end if;
  if not (public.is_admin() or public.is_school_owner(m.school_id)) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if m.status <> 'pending' or m.verified_at is not null then
    raise exception 'request is not pending' using errcode = '22023';
  end if;
  if sch.status not in ('active','pilot') then
    raise exception 'school not active' using errcode = '22023';
  end if;
  if sch.expires_at is not null and sch.expires_at <= now() then
    raise exception 'school licence expired' using errcode = '22023';
  end if;
  select count(*) into used from public.school_members
   where school_id = m.school_id and role = 'learner' and status = 'active'
     and verified_at is not null and id <> m.id;
  if used >= sch.seats then raise exception 'no free seat' using errcode = '22023'; end if;
  update public.school_members
     set status = 'active', verified_at = now(), verified_by = uid, revoked_at = null,
         seat_no = used + 1
   where id = m.id returning * into m;
  return to_jsonb(m);
end $$;
revoke all on function public.school_approve_learner(uuid) from public;
grant execute on function public.school_approve_learner(uuid) to authenticated;

create or replace function public.school_revoke_learner(p_member_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into m from public.school_members where id = p_member_id for update;
  if not found then raise exception 'member not found' using errcode = 'P0002'; end if;
  if m.role <> 'learner' then raise exception 'not a learner member' using errcode = '22023'; end if;
  if not (public.is_admin() or public.is_school_owner(m.school_id)) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if m.status = 'revoked' then
    raise exception 'member already revoked' using errcode = '22023';
  end if;

  update public.school_members
     set status = 'revoked', revoked_at = now(), consent_at = null,
         consent_version = null, consent_revoked_at = null, seat_no = null
   where id = m.id returning * into m;
  return to_jsonb(m);
end $$;
revoke all on function public.school_revoke_learner(uuid) from public;
grant execute on function public.school_revoke_learner(uuid) to authenticated;

create or replace function public.school_decline_request(p_member_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into m from public.school_members where id = p_member_id for update;
  if not found then raise exception 'member not found' using errcode = 'P0002'; end if;
  if m.role <> 'learner' then raise exception 'not a learner member' using errcode = '22023'; end if;
  if not (public.is_admin() or public.is_school_owner(m.school_id)) then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if m.status <> 'pending' then
    raise exception 'request is not pending' using errcode = '22023';
  end if;

  update public.school_members
     set status = 'revoked', revoked_at = now(), consent_at = null,
         consent_version = null, consent_revoked_at = null, seat_no = null
   where id = m.id returning * into m;
  return to_jsonb(m);
end $$;
revoke all on function public.school_decline_request(uuid) from public;
grant execute on function public.school_decline_request(uuid) to authenticated;

create or replace function public.school_roster()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
  rows jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into m from public.school_members
   where user_id = uid and status = 'active' and role in ('owner','instructor')
   order by joined_at limit 1;
  if not found then raise exception 'not authorized' using errcode = '42501'; end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'memberId', lm.id,
    'userId', lm.user_id,
    'name', coalesce(nullif(trim(p.name), ''), 'Umunyeshuri'),
    'seatNo', lm.seat_no,
    'lastActive', la.act->'lastActive',
    'lastActiveKind', la.act->'lastActiveKind',
    'stats', public.learner_stats_since(lm.user_id, lm.consent_at)
  ) order by coalesce(p.name, '')), '[]'::jsonb) into rows
  from public.school_members lm
  left join public.profiles p on p.id = lm.user_id
  cross join lateral (
    select public.learner_activity_summary(lm.user_id, lm.consent_at, lm.last_seen_at) as act
  ) la
  where lm.school_id = m.school_id and lm.role = 'learner' and lm.status = 'active'
    and lm.verified_at is not null and lm.consent_at is not null;

  return rows;
end $$;
revoke all on function public.school_roster() from public;
grant execute on function public.school_roster() to authenticated;
