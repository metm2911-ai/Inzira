-- Phase 3 — verified learner membership, consent and school reports.
--
-- Adds the learner layer on top of Phase 1/2:
--   * school_members gains the 'learner' role, a 'pending' state, and
--     verification + consent columns.
--   * mock_results — server-stamped results used for verified indicators.
--   * learner RPCs: request_school_seat, cancel_school_request, set_consent,
--     my_school_data, record_mock_result.
--   * staff RPCs: school_approve_learner, school_revoke_learner,
--     school_roster, and verified counts in school_overview.
--   * get_entitlement() reads verified memberships first, with the Phase 0
--     school_code bridge kept as a fallback for pre-Phase-3 accounts.
--
-- Decisions (docs/26 §9): consent gates reporting, not access; seat consumed at
-- staff approval; display name only; instructors see the roster read-only;
-- revoke/withdrawal hides immediately.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-04-phase3-learner-membership.sql

-- ------------------------------------------------ school_members extensions
alter table public.school_members drop constraint if exists school_members_role_check;
alter table public.school_members add constraint school_members_role_check
  check (role in ('owner','instructor','learner'));
alter table public.school_members drop constraint if exists school_members_status_check;
alter table public.school_members add constraint school_members_status_check
  check (status in ('pending','active','revoked'));

alter table public.school_members add column if not exists verified_at       timestamptz;
alter table public.school_members add column if not exists verified_by       uuid references auth.users(id) on delete set null;
alter table public.school_members add column if not exists consent_at        timestamptz;
alter table public.school_members add column if not exists consent_version   text;
alter table public.school_members add column if not exists consent_revoked_at timestamptz;
alter table public.school_members add column if not exists revoked_at        timestamptz;

create index if not exists school_members_active_learners_idx
  on public.school_members (school_id) where role = 'learner' and status = 'active';

-- ---------------------------------------------------------------- results
create table if not exists public.mock_results (
  id       uuid primary key default gen_random_uuid(),
  user_id  uuid not null references auth.users(id) on delete cascade,
  mock_id  text not null,
  total    int  not null check (total > 0),
  score    int  not null check (score >= 0),
  topics   jsonb not null default '{}'::jsonb,   -- { topic: { a: answered, c: correct } }
  taken_at timestamptz not null default now()
);
alter table public.mock_results drop constraint if exists mock_results_score_check;
alter table public.mock_results add constraint mock_results_score_check check (score <= total);
create index if not exists mock_results_user_idx on public.mock_results (user_id, taken_at desc);

alter table public.mock_results enable row level security;
revoke all on public.mock_results from public;
revoke all on public.mock_results from anon;
revoke all on public.mock_results from authenticated;
grant select on public.mock_results to authenticated;

-- Consent-aware read helper so RLS does not recurse.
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

drop policy if exists mock_results_select_own on public.mock_results;
create policy mock_results_select_own on public.mock_results
  for select to authenticated using (user_id = auth.uid());
drop policy if exists mock_results_select_admin on public.mock_results;
create policy mock_results_select_admin on public.mock_results
  for select to authenticated using (public.is_admin());
drop policy if exists mock_results_select_school on public.mock_results;
create policy mock_results_select_school on public.mock_results
  for select to authenticated using (public.can_school_view_user(user_id));

-- ---------------------------------------------------------------- helpers
create or replace function public.readiness_band(p_mocks int, p_avg numeric, p_weak boolean)
returns text language sql immutable as $$
  select case
    when coalesce(p_mocks,0) = 0 then 'no_data'
    when p_mocks >= 3 and p_avg >= 70 and not p_weak then 'ready'
    when p_mocks >= 3 and ((p_avg >= 60 and p_avg < 70) or (p_avg >= 70 and p_weak)) then 'borderline'
    when p_mocks between 1 and 2 and p_avg >= 60 then 'insufficient'
    else 'at_risk'
  end;
$$;
revoke all on function public.readiness_band(int, numeric, boolean) from public;

create or replace function public.learner_stats(p_user uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_mocks int; v_avg numeric; v_best int; v_weak jsonb;
begin
  select count(*),
         coalesce(round(avg(score::numeric / nullif(total,0) * 100), 1), 0),
         coalesce(max(round(score::numeric / nullif(total,0) * 100)), 0)
    into v_mocks, v_avg, v_best
    from public.mock_results where user_id = p_user;

  select coalesce(jsonb_agg(topic order by topic), '[]'::jsonb) into v_weak
  from (
    select e.key as topic
    from public.mock_results r, jsonb_each(r.topics) e
    where r.user_id = p_user
      and coalesce((e.value->>'a')::int, 0) >= 5
      and ((e.value->>'c')::numeric / nullif((e.value->>'a')::int, 0)) < 0.5
    group by e.key
  ) w;

  return jsonb_build_object(
    'mocks', v_mocks, 'avg', v_avg, 'best', v_best,
    'band', public.readiness_band(v_mocks, v_avg, jsonb_array_length(v_weak) > 0),
    'weakTopics', v_weak
  );
end $$;
revoke all on function public.learner_stats(uuid) from public;

create or replace function public.school_learner_member(p_user uuid)
returns public.school_members language sql stable security definer set search_path = public as $$
  select * from public.school_members
   where user_id = p_user and role = 'learner' and status in ('active','pending')
   order by joined_at limit 1;
$$;
revoke all on function public.school_learner_member(uuid) from public;

-- ---------------------------------------------------------------- learner RPCs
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

  insert into public.school_members (school_id, user_id, role, status)
  values (sch.id, uid, 'learner', 'pending')
  returning * into m;

  return jsonb_build_object('ok', true, 'schoolId', sch.id, 'name', sch.name,
                            'status', 'pending', 'verified', false, 'consent', false);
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
           consent_revoked_at = null
     where id = m.id returning * into m;
  else
    update public.school_members
       set consent_at = null, consent_revoked_at = now()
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
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into m from public.school_members
   where user_id = uid and role = 'learner' and status in ('active','pending')
   order by joined_at limit 1;
  if not found then return null; end if;

  select * into s from public.schools where id = m.school_id;
  stats := public.learner_stats(uid);

  return jsonb_build_object(
    'schoolId', s.id, 'schoolName', s.name, 'status', m.status,
    'verified', m.verified_at is not null,
    'consent', m.consent_at is not null, 'consentVersion', m.consent_version,
    'seatNo', m.seat_no,
    'schoolSees', case
      when m.status = 'active' and m.verified_at is not null and m.consent_at is not null
      then jsonb_build_object(
        'name', (select name from public.profiles where id = uid),
        'mocks', stats->'mocks', 'best', stats->'best', 'avg', stats->'avg',
        'band', stats->'band', 'weakTopics', stats->'weakTopics')
      else null end
  );
end $$;
revoke all on function public.my_school_data() from public;
grant execute on function public.my_school_data() to authenticated;

create or replace function public.record_mock_result(
  p_mock_id text,
  p_total int,
  p_score int,
  p_topics jsonb default '{}'::jsonb
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v public.mock_results;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if coalesce(p_total,0) <= 0 or coalesce(p_score,-1) < 0 or p_score > p_total then
    raise exception 'invalid score' using errcode = '22023';
  end if;
  insert into public.mock_results (user_id, mock_id, total, score, topics)
  values (uid, coalesce(nullif(trim(p_mock_id), ''), 'mock'), p_total, p_score, coalesce(p_topics, '{}'::jsonb))
  returning * into v;
  return to_jsonb(v);
end $$;
revoke all on function public.record_mock_result(text, int, int, jsonb) from public;
grant execute on function public.record_mock_result(text, int, int, jsonb) to authenticated;

-- ---------------------------------------------------------------- staff RPCs
create or replace function public.school_approve_learner(p_member_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
  sch public.schools;
  used int;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into m from public.school_members where id = p_member_id for update;
  if not found then raise exception 'member not found' using errcode = 'P0002'; end if;
  if m.role <> 'learner' then raise exception 'not a learner member' using errcode = '22023'; end if;
  if not (public.is_admin() or public.is_school_owner(m.school_id)) then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  select * into sch from public.schools where id = m.school_id;
  select count(*) into used from public.school_members
   where school_id = m.school_id and role = 'learner' and status = 'active'
     and verified_at is not null and id <> m.id;
  if used >= sch.seats then raise exception 'no free seat' using errcode = '22023'; end if;

  update public.school_members
     set status = 'active', verified_at = now(), verified_by = uid, revoked_at = null,
         seat_no = coalesce(m.seat_no, used + 1)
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

  update public.school_members set status = 'revoked', revoked_at = now()
   where id = m.id returning * into m;
  return to_jsonb(m);
end $$;
revoke all on function public.school_revoke_learner(uuid) from public;
grant execute on function public.school_revoke_learner(uuid) to authenticated;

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

  -- Only verified + consented learners. Withdrawing consent removes the learner
  -- from here immediately.
  select coalesce(jsonb_agg(jsonb_build_object(
    'memberId', lm.id,
    'userId', lm.user_id,
    'name', coalesce(nullif(trim(p.name), ''), 'Umunyeshuri'),
    'seatNo', lm.seat_no,
    'lastActive', (select max(mr.taken_at) from public.mock_results mr where mr.user_id = lm.user_id),
    'stats', public.learner_stats(lm.user_id)
  ) order by coalesce(p.name, '')), '[]'::jsonb) into rows
  from public.school_members lm
  left join public.profiles p on p.id = lm.user_id
  where lm.school_id = m.school_id and lm.role = 'learner' and lm.status = 'active'
    and lm.verified_at is not null and lm.consent_at is not null;

  return rows;
end $$;
revoke all on function public.school_roster() from public;
grant execute on function public.school_roster() to authenticated;

-- Pending join requests for the owner to verify. Names only, no learner data.
create or replace function public.school_requests()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
  rows jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into m from public.school_members
   where user_id = uid and status = 'active' and role = 'owner'
   order by joined_at limit 1;
  if not found then raise exception 'not authorized' using errcode = '42501'; end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'memberId', lm.id, 'userId', lm.user_id,
    'name', coalesce(nullif(trim(p.name), ''), 'Umunyeshuri'),
    'joinedAt', lm.joined_at
  ) order by lm.joined_at), '[]'::jsonb) into rows
  from public.school_members lm
  left join public.profiles p on p.id = lm.user_id
  where lm.school_id = m.school_id and lm.role = 'learner' and lm.status = 'pending';

  return rows;
end $$;
revoke all on function public.school_requests() from public;
grant execute on function public.school_requests() to authenticated;

-- ---------------------------------------------------- verified overview counts
create or replace function public.school_overview()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
  s public.schools;
  attributed int;
  active7 int;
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

  select count(*) into attributed from public.profiles p where p.school_code = s.code;
  select count(*) into active7
    from public.profiles p join public.progress pr on pr.user_id = p.id
   where p.school_code = s.code and pr.updated_at >= now() - interval '7 days';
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
    'attributed', public.small_count(attributed),
    'active7', public.small_count(active7),
    'verified', false,
    'verifiedLearners', public.small_count(verified),
    'pendingPayments', pending,
    'review', review,
    'period', period
  );
end $$;
revoke all on function public.school_overview() from public;
grant execute on function public.school_overview() to authenticated;

-- ---------------------------------------------------------------- entitlement
-- Phase 3: verified learner membership first, then the Phase 0 bridge fallback.
create or replace function public.get_entitlement(p_device_id text default null)
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  m public.school_members;
  s public.schools;
  br record;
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

  if not school_ok and p.school_code is not null then
    select * into br from public.school_code_info(p.school_code);
    if found and br.active and (br.expires is null or br.expires >= current_date) then
      school_ok := true; school_name := br.name; school_expires := br.expires;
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
    'school', p.school_code, 'schoolId', school_id, 'seatNo', seat_no,
    'schoolName', school_name, 'schoolExpires', school_expires,
    'bundle', ck.bundle, 'contentKeyId', ck.key_id,
    'iat', server_now, 'serverTime', server_now, 'offlineUntil', offline_until, 'deviceId', p_device_id
  );
  lease := private.sign_lease(claims);

  return jsonb_build_object(
    'lease', lease,
    'content', case when is_full
      then jsonb_build_object('keyId', ck.key_id, 'key', encode(ck.key, 'base64'))
      else null end
  );
end $$;
revoke all on function public.get_entitlement(text) from public;
grant execute on function public.get_entitlement(text) to authenticated;

-- ---------------------------------------------------------------- checks
select 'function' as object, proname as name from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('can_school_view_user','readiness_band','learner_stats','school_learner_member',
                  'request_school_seat','cancel_school_request','set_consent','my_school_data',
                  'record_mock_result','school_approve_learner','school_revoke_learner','school_roster',
                  'school_requests','school_overview','get_entitlement')
union all
select 'table', tablename from pg_tables where schemaname = 'public' and tablename = 'mock_results'
order by 1, 2;
