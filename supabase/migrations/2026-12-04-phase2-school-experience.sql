-- Phase 2 — school staff experience (school-level only).
--
-- Adds read-only school RPCs for owners/instructors:
--   school_me(), school_overview(), school_payments_mine(), school_submit_review()
--
-- It does NOT expose learner names or learner-level progress. Roster, student
-- detail and learner reports stay in Phase 3 behind verified membership and
-- consent.
--
-- Small-count suppression: counts below 5 are returned as
-- { suppressed: true, text: "fewer_than_5" } so small schools cannot identify
-- a learner from a count.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-04-phase2-school-experience.sql

-- Monthly review period format, e.g. 2026-12.
alter table public.school_reviews drop constraint if exists school_reviews_period_format;
alter table public.school_reviews
  add constraint school_reviews_period_format
  check (review_period is null or review_period ~ '^[0-9]{4}-[0-9]{2}$');

create or replace function public.is_school_owner(p_school uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.school_members m
    where m.school_id = p_school and m.user_id = auth.uid()
      and m.status = 'active' and m.role = 'owner'
  );
$$;
revoke all on function public.is_school_owner(uuid) from public;
grant execute on function public.is_school_owner(uuid) to authenticated;

-- Pure helper. Not granted to clients.
create or replace function public.small_count(p_n int)
returns jsonb language sql immutable as $$
  select case
    when p_n is null then null
    when p_n = 0 then jsonb_build_object('suppressed', false, 'value', 0)
    when p_n < 5 then jsonb_build_object('suppressed', true, 'text', 'fewer_than_5')
    else jsonb_build_object('suppressed', false, 'value', p_n)
  end;
$$;
revoke all on function public.small_count(int) from public;

create or replace function public.school_me()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
  s public.schools;
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  select * into m from public.school_members
   where user_id = uid and status = 'active' and role in ('owner','instructor')
   order by joined_at limit 1;
  if not found then
    return null;
  end if;
  select * into s from public.schools where id = m.school_id;
  return jsonb_build_object(
    'role', m.role,
    'schoolId', s.id,
    'code', s.code,
    'name', s.name,
    'status', s.status,
    'seats', s.seats,
    'expiresAt', s.expires_at
  );
end $$;
revoke all on function public.school_me() from public;
grant execute on function public.school_me() to authenticated;

create or replace function public.school_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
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
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select * into m from public.school_members
   where user_id = uid and status = 'active' and role in ('owner','instructor')
   order by joined_at limit 1;
  if not found then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  select * into s from public.schools where id = m.school_id;

  -- Attribution by profiles.school_code is a legacy hint, not verified
  -- membership. These are counts only, never learner rows.
  select count(*) into attributed from public.profiles p where p.school_code = s.code;
  select count(*) into active7
    from public.profiles p
    join public.progress pr on pr.user_id = p.id
   where p.school_code = s.code
     and pr.updated_at >= now() - interval '7 days';

  pending := null;
  review := null;
  if m.role = 'owner' then
    select count(*) into pending from public.school_payments
     where school_id = s.id and status = 'pending';
    select jsonb_build_object('id', r.id, 'rating', r.rating, 'status', r.status, 'period', r.review_period)
      into review
      from public.school_reviews r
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
    'pendingPayments', pending,
    'review', review,
    'period', period,
    'verified', false
  );
end $$;
revoke all on function public.school_overview() from public;
grant execute on function public.school_overview() to authenticated;

create or replace function public.school_payments_mine()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  select * into m from public.school_members
   where user_id = uid and status = 'active' and role = 'owner'
   order by joined_at limit 1;
  if not found then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_agg(to_jsonb(p) order by p.created_at desc)
    from public.school_payments p
    where p.school_id = m.school_id
  ), '[]'::jsonb);
end $$;
revoke all on function public.school_payments_mine() from public;
grant execute on function public.school_payments_mine() to authenticated;

create or replace function public.school_submit_review(
  p_rating int,
  p_body text default null,
  p_publish_name boolean default false,
  p_review_period text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  m public.school_members;
  period text := coalesce(nullif(trim(p_review_period), ''), to_char(now(), 'YYYY-MM'));
  v_review public.school_reviews;
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;
  if coalesce(p_rating,0) < 1 or coalesce(p_rating,0) > 5 then
    raise exception 'rating must be between 1 and 5' using errcode = '22023';
  end if;
  if period !~ '^[0-9]{4}-[0-9]{2}$' then
    raise exception 'invalid review period' using errcode = '22023';
  end if;

  select * into m from public.school_members
   where user_id = uid and status = 'active' and role = 'owner'
   order by joined_at limit 1;
  if not found then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  begin
    insert into public.school_reviews (school_id, user_id, rating, body, publish_name, status, review_period)
    values (m.school_id, uid, p_rating, p_body, coalesce(p_publish_name,false), 'pending', period)
    returning * into v_review;
  exception when unique_violation then
    raise exception 'review already submitted for this period' using errcode = '23505';
  end;

  return to_jsonb(v_review);
end $$;
revoke all on function public.school_submit_review(int, text, boolean, text) from public;
grant execute on function public.school_submit_review(int, text, boolean, text) to authenticated;

-- ---------------------------------------------------------------- checks
select 'function' as object, proname as name from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('is_school_owner','small_count','school_me','school_overview','school_payments_mine','school_submit_review')
union all
select 'constraint', conname from pg_constraint
where conrelid = 'public.school_reviews'::regclass and conname = 'school_reviews_period_format'
order by 1, 2;