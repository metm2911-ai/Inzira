-- Rollback Phase 7f: restore Phase 7e visibility functions (no licence pause)
-- for can_school_view_user, can_school_view_mock, touch_last_seen,
-- my_school_data, school_requests, school_roster and school_overview.

create or replace function public.can_school_view_user(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.school_members m
    where m.user_id = p_user and m.role = 'learner' and m.status = 'active'
      and m.verified_at is not null
      and public.is_school_staff(m.school_id)
  );
$$;
revoke all on function public.can_school_view_user(uuid) from public;
grant execute on function public.can_school_view_user(uuid) to authenticated;

create or replace function public.can_school_view_mock(p_user uuid, p_taken_at timestamptz)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.school_members m
    where m.user_id = p_user and m.role = 'learner' and m.status = 'active'
      and m.verified_at is not null and p_taken_at >= m.verified_at
      and public.is_school_staff(m.school_id)
  );
$$;
revoke all on function public.can_school_view_mock(uuid, timestamptz) from public;
grant execute on function public.can_school_view_mock(uuid, timestamptz) to authenticated;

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
   where user_id = uid and role = 'learner' and status = 'active' and verified_at is not null;
  get diagnostics n = row_count;
  if n > 0 then
    select last_seen_at into ts from public.school_members
     where user_id = uid and role = 'learner' and status = 'active' and verified_at is not null
     order by joined_at limit 1;
  end if;
  return jsonb_build_object('ok', true, 'updated', n, 'at', ts);
end $$;
revoke all on function public.touch_last_seen() from public;
grant execute on function public.touch_last_seen() to authenticated;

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
  stats := public.learner_stats_since(uid, m.verified_at);
  act := public.learner_activity_summary(uid, m.verified_at, m.last_seen_at);

  return jsonb_build_object(
    'schoolId', s.id, 'schoolName', s.name, 'status', m.status,
    'verified', m.verified_at is not null,
    'seatNo', m.seat_no,
    'schoolSees', case
      when m.status = 'active' and m.verified_at is not null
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
    'stats', public.learner_stats_since(lm.user_id, lm.verified_at)
  ) order by coalesce(p.name, '')), '[]'::jsonb) into rows
  from public.school_members lm
  left join public.profiles p on p.id = lm.user_id
  cross join lateral (
    select public.learner_activity_summary(lm.user_id, lm.verified_at, lm.last_seen_at) as act
  ) la
  where lm.school_id = m.school_id and lm.role = 'learner' and lm.status = 'active'
    and lm.verified_at is not null;

  return rows;
end $$;
revoke all on function public.school_roster() from public;
grant execute on function public.school_roster() to authenticated;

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
