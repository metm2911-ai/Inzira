-- Inzira · Supabase schema
-- Paste this whole file into: Supabase dashboard > SQL Editor > New query > Run.
-- Safe to run more than once.

-- ---------------------------------------------------------------- profiles
-- One row per account. `plan` is the entitlement the app reads.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text,
  phone text,
  plan text not null default 'free',        -- 'free' | 'full'
  plan_expires timestamptz,                 -- when a paid 'full' plan runs out
  role text not null default 'learner',     -- 'learner' | 'admin'
  school_code text,                         -- key from data/schools.js (nullable)
  created_at timestamptz default now()
);

-- Add the columns on databases created before they existed (safe to re-run).
alter table public.profiles add column if not exists school_code text;
alter table public.profiles add column if not exists plan_expires timestamptz;
alter table public.profiles add column if not exists role text not null default 'learner';

-- Speeds up the per-school cohort report (see supabase/reports.sql).
create index if not exists profiles_school_code_idx on public.profiles (school_code);

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

-- Auto-create the profile row whenever someone signs up.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    coalesce(new.raw_user_meta_data->>'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- progress
-- One row per account, holding a JSON copy of the learner's progress.
create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
alter table public.progress enable row level security;

drop policy if exists "progress_select_own" on public.progress;
create policy "progress_select_own" on public.progress
  for select using (auth.uid() = user_id);

drop policy if exists "progress_write_own" on public.progress;
create policy "progress_write_own" on public.progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------- payments
-- Consumer MoMo payments with manual approval. The canonical, fully commented
-- version is supabase/migrations/2026-12-02-payments.sql; this copy keeps a
-- fresh setup complete. Apply the migration on an existing database.
create table if not exists public.payments (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  plan        text not null check (plan in ('day', 'week', 'month', 'quarter')),
  amount      integer not null check (amount > 0),
  ref         text not null unique,
  txn         text,
  phone       text,
  status      text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  note        text,
  created_at  timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid
);

create index if not exists payments_pending_idx on public.payments (status, created_at desc);
create unique index if not exists payments_txn_uniq on public.payments (txn)
  where txn is not null and status <> 'rejected';

alter table public.payments enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin');
$$;

drop policy if exists payments_insert_own on public.payments;
create policy payments_insert_own on public.payments for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and reviewed_at is null);

drop policy if exists payments_select_own on public.payments;
create policy payments_select_own on public.payments for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists payments_update_admin on public.payments;
create policy payments_update_admin on public.payments for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.approve_payment(p_payment uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  pay  public.payments;
  days integer;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  select * into pay from public.payments where id = p_payment for update;
  if not found then
    raise exception 'payment not found' using errcode = 'P0002';
  end if;
  if pay.status = 'approved' then
    return;
  end if;
  days := case pay.plan
    when 'day' then 1 when 'week' then 7 when 'month' then 30 when 'quarter' then 90 else 30 end;
  update public.payments
     set status = 'approved', reviewed_at = now(), reviewed_by = auth.uid()
   where id = p_payment;
  update public.profiles
     set plan = 'full',
         plan_expires = greatest(coalesce(plan_expires, now()), now()) + make_interval(days => days)
   where id = pay.user_id;
end $$;

create or replace function public.reject_payment(p_payment uuid, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  update public.payments
     set status = 'rejected', note = coalesce(p_note, note),
         reviewed_at = now(), reviewed_by = auth.uid()
   where id = p_payment and status = 'pending';
end $$;

revoke all on function public.approve_payment(uuid) from public;
revoke all on function public.reject_payment(uuid, text) from public;

-- ---------------------------------------------------------------- grants
-- Creating tables via SQL does not grant access to the API roles. RLS decides
-- *which rows*; these grants decide *whether the role may touch the table*.
-- Only "authenticated" is granted — anon (signed out) gets nothing.
grant usage on schema public to anon, authenticated;

grant select, insert, update on public.profiles to authenticated;

-- Phase 0 security: after this file, apply
-- supabase/migrations/2026-12-03-phase0-security.sql. It revokes insert/update
-- on profiles and leaves only name/phone writable, adds the profiles_guard
-- trigger, and adds get_entitlement()/redeem_school_code().
--
-- Phase 0.5: then apply supabase/migrations/2026-12-03-phase05-content-lease.sql
-- (pgsodium, private.lease_keys/private.content_keys, private.sign_lease and the
-- signed get_entitlement) and run tools/setup_content_keys.py.
--
-- Phase 1: then apply supabase/migrations/2026-12-03-phase1-school-foundation.sql
-- (schools, school_members owner/instructor only, school_payments,
-- school_reviews and the admin school RPCs).
--
-- Phase 2: then apply supabase/migrations/2026-12-04-phase2-school-experience.sql
-- (owner/instructor school_me/overview/payments/review RPCs, monthly period
-- constraint and small-count suppression).
--
-- Phase 3: then apply supabase/migrations/2026-12-04-phase3-learner-membership.sql
-- (learner memberships, consent, mock_results, roster/requests RPCs and the
-- membership-first get_entitlement()).
--
-- Phase 4: then apply supabase/migrations/2026-12-04-phase4-analytics.sql
-- (events table, record_events, admin_insights).
grant select, insert, update, delete on public.progress to authenticated;
grant select, insert, update on public.payments to authenticated;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.approve_payment(uuid) to authenticated;
grant execute on function public.reject_payment(uuid, text) to authenticated;

-- Cover any future tables created in this schema.
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;

-- ---------------------------------------------------------------- helpers
-- Give a learner the full plan after they pay (run by you, by email):
--   update public.profiles set plan = 'full'
--   where id = (select id from auth.users where email = 'learner@example.com');
--
-- Inspect who is on what plan:
--   select p.plan, u.email, p.phone, p.created_at
--   from public.profiles p join auth.users u on u.id = p.id
--   order by p.created_at desc;
