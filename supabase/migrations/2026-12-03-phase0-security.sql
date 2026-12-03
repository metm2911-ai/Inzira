-- Phase 0 security foundation.
--
-- Goals:
--   1. A learner can no longer write entitlement fields on their own profile.
--   2. Entitlement is read from the database through get_entitlement().
--   3. The temporary school-code bridge is server-validated; learners cannot
--      assign themselves to a school directly.
--   4. Payment approval and normal name/phone updates keep working.
--
-- Revert notes are at the bottom. Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-03-phase0-security.sql
--
-- This migration is additive. It does not delete profiles, payments or progress.

-- ---------------------------------------------------------------- profiles
-- RLS cannot restrict columns, so the write surface is limited with grants.
-- Select stays as-is: own row, or all rows for an admin (profiles_select_admin).
revoke insert, update on public.profiles from authenticated;

-- The only columns a learner may change themselves.
grant update (name, phone) on public.profiles to authenticated;

-- Keep the own-row update policy, but make the new row explicit.
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- The profile row is created by the auth trigger (security definer). There is
-- no reason for a client to insert one.
drop policy if exists profiles_insert_own on public.profiles;

-- Defense in depth: even if a future grant is too broad, these fields cannot be
-- changed by a non-admin. The auth trigger and approve_payment run with
-- auth.uid() null or an admin caller, so they are allowed.
create or replace function public.profiles_guard()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.is_admin() then
    return new;
  end if;

  if new.id is distinct from old.id
     or new.created_at is distinct from old.created_at
     or new.plan is distinct from old.plan
     or new.plan_expires is distinct from old.plan_expires
     or new.role is distinct from old.role then
    raise exception 'protected profile field' using errcode = '42501';
  end if;

  -- school_code is set only by redeem_school_code(), which raises this local
  -- flag for the duration of its transaction.
  if new.school_code is distinct from old.school_code
     and coalesce(current_setting('app.allow_school_code', true), '') <> '1' then
    raise exception 'school code is assigned by the server' using errcode = '42501';
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard
  before update on public.profiles
  for each row execute function public.profiles_guard();

-- ---------------------------------------------------- temporary school bridge
-- Phase 0 keeps the two existing pilot codes working, but only through the
-- server. This function is deliberately a bridge: Phase 1 replaces it with the
-- schools/school_members tables. It is not callable by the browser directly.
create or replace function public.school_code_info(p_code text)
returns table(code text, name text, active boolean, expires date)
language sql
stable
security definer
set search_path = public
as $$
  select v.code, v.name, v.active, v.expires
  from (values
    ('INZIRA2026', 'Inzira pilot', true, date '2027-06-30'),
    ('KIGALI01',   'Kigali (pilot school)', true, date '2027-06-30')
  ) as v(code, name, active, expires)
  where v.code = upper(trim(coalesce(p_code, '')));
$$;

revoke all on function public.school_code_info(text) from public;

create or replace function public.redeem_school_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  s record;
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select * into p from public.profiles where id = uid for update;
  if not found then
    raise exception 'profile not found' using errcode = 'P0002';
  end if;

  select * into s from public.school_code_info(p_code);
  if not found or not s.active or (s.expires is not null and s.expires < current_date) then
    raise exception 'invalid school code' using errcode = '22023';
  end if;

  -- One school per account in Phase 0. Changing schools is an admin action.
  if p.school_code is not null and p.school_code <> s.code then
    raise exception 'already assigned to another school' using errcode = '22023';
  end if;

  if p.school_code is distinct from s.code then
    perform set_config('app.allow_school_code', '1', true);
    update public.profiles set school_code = s.code where id = uid;
    perform set_config('app.allow_school_code', '0', true);
  end if;

  return jsonb_build_object(
    'ok', true,
    'code', s.code,
    'name', s.name,
    'expires', s.expires
  );
end;
$$;

revoke all on function public.redeem_school_code(text) from public;
grant execute on function public.redeem_school_code(text) to authenticated;

-- ---------------------------------------------------------------- entitlement
-- The single server answer the client is allowed to trust. The client caches
-- this with a short offline window; it must not use localStorage plan flags.
create or replace function public.get_entitlement(p_device_id text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  s record;
  paid boolean;
  school_ok boolean;
  is_full boolean;
  school_name text;
  school_expires date;
  offline_until timestamptz;
  server_now timestamptz := now();
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '42501';
  end if;

  select * into p from public.profiles where id = uid;
  if not found then
    raise exception 'profile not found' using errcode = 'P0002';
  end if;

  paid := p.plan = 'full' and (p.plan_expires is null or p.plan_expires > server_now);
  school_ok := false;
  school_name := null;
  school_expires := null;

  if p.school_code is not null then
    select * into s from public.school_code_info(p.school_code);
    if found and s.active and (s.expires is null or s.expires >= current_date) then
      school_ok := true;
      school_name := s.name;
      school_expires := s.expires;
    end if;
  end if;

  is_full := paid or school_ok;

  if not is_full then
    return jsonb_build_object(
      'full', false,
      'source', 'free',
      'plan', p.plan,
      'planExpires', p.plan_expires,
      'school', p.school_code,
      'schoolName', null,
      'schoolExpires', null,
      'offlineUntil', null,
      'serverTime', server_now,
      'deviceId', p_device_id
    );
  end if;

  -- Offline access is deliberately short. It never outlives the paid period or
  -- the school code's expiry.
  offline_until := server_now + interval '14 days';
  if paid and p.plan_expires is not null then
    offline_until := least(offline_until, p.plan_expires);
  end if;
  if school_ok and school_expires is not null then
    offline_until := least(offline_until, (school_expires + interval '1 day')::timestamptz);
  end if;

  return jsonb_build_object(
    'full', true,
    'source', case when paid then 'paid' else 'school' end,
    'plan', p.plan,
    'planExpires', p.plan_expires,
    'school', p.school_code,
    'schoolName', school_name,
    'schoolExpires', school_expires,
    'offlineUntil', offline_until,
    'serverTime', server_now,
    'deviceId', p_device_id
  );
end;
$$;

revoke all on function public.get_entitlement(text) from public;
grant execute on function public.get_entitlement(text) to authenticated;

-- ---------------------------------------------------------------- checks
select 'policy', policyname from pg_policies where schemaname = 'public' and tablename = 'profiles'
union all
select 'trigger', tgname from pg_trigger where tgrelid = 'public.profiles'::regclass and not tgisinternal
union all
select 'function', proname from pg_proc where pronamespace = 'public'::regnamespace
  and proname in ('get_entitlement', 'redeem_school_code', 'school_code_info', 'profiles_guard')
order by 1, 2;

-- Revert:
--   drop trigger if exists profiles_guard on public.profiles;
--   drop function if exists public.profiles_guard();
--   drop function if exists public.get_entitlement(text);
--   drop function if exists public.redeem_school_code(text);
--   drop function if exists public.school_code_info(text);
--   drop policy if exists profiles_update_own on public.profiles;
--   create policy profiles_update_own on public.profiles for update using (auth.uid() = id);
--   grant insert, update on public.profiles to authenticated;