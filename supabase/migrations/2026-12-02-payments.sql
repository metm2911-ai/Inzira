-- Inzira — consumer payments (MoMo reference + manual approval).
--
-- Run with:  python tools/apply_sql.py supabase/migrations/2026-12-02-payments.sql
-- Nothing here is applied automatically. Review, then apply.
--
-- Model:
--   * the learner pays the MoMo number / merchant code out of band;
--   * the app records a 'pending' row with the MoMo transaction id;
--   * an admin approves or rejects it;
--   * approval extends profiles.plan_expires and sets plan = 'full'.
--
-- Money never moves through this table: it is a ledger of claims and decisions.

-- ---------------------------------------------------------------- profiles
alter table public.profiles add column if not exists plan_expires timestamptz;
alter table public.profiles add column if not exists role text not null default 'learner';

-- ---------------------------------------------------------------- payments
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

create index if not exists payments_pending_idx
  on public.payments (status, created_at desc);

-- A MoMo transaction id may only be claimed once. Rejected rows are exempt so a
-- learner who mistyped and was rejected can submit the correct id afterwards.
create unique index if not exists payments_txn_uniq
  on public.payments (txn)
  where txn is not null and status <> 'rejected';

alter table public.payments enable row level security;

-- ------------------------------------------------------------------ admin
-- Security definer so the policy on profiles cannot recurse into itself.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid() and p.role = 'admin'
  );
$$;

-- ------------------------------------------------------------------ RLS
drop policy if exists payments_insert_own on public.payments;
create policy payments_insert_own on public.payments
  for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and reviewed_at is null);

drop policy if exists payments_select_own on public.payments;
create policy payments_select_own on public.payments
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists payments_update_admin on public.payments;
create policy payments_update_admin on public.payments
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ------------------------------------------------------------------ rpc
-- Approve: mark the claim, then extend access. Extending from the later of
-- "now" and the current expiry means a learner who pays early is not punished.
create or replace function public.approve_payment(p_payment uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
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
    when 'day' then 1
    when 'week' then 7
    when 'month' then 30
    when 'quarter' then 90
    else 30
  end;

  update public.payments
     set status = 'approved', reviewed_at = now(), reviewed_by = auth.uid()
   where id = p_payment;

  update public.profiles
     set plan = 'full',
         plan_expires = greatest(coalesce(plan_expires, now()), now()) + make_interval(days => days)
   where id = pay.user_id;
end $$;

create or replace function public.reject_payment(p_payment uuid, p_note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  update public.payments
     set status = 'rejected',
         note = coalesce(p_note, note),
         reviewed_at = now(),
         reviewed_by = auth.uid()
   where id = p_payment and status = 'pending';
end $$;

revoke all on function public.approve_payment(uuid) from public;
revoke all on function public.reject_payment(uuid, text) from public;
grant execute on function public.approve_payment(uuid) to authenticated;
grant execute on function public.reject_payment(uuid, text) to authenticated;
grant execute on function public.is_admin() to authenticated;

-- Table privileges: RLS decides which rows, these decide whether the API role
-- may touch the table at all. Without them every query is a 401/403.
grant select, insert, update on public.payments to authenticated;

-- ------------------------------------------------------------------ checks
-- Expected: one row per table below.
select 'payments' as object, count(*) as n from public.payments
union all
select 'policy:' || policyname, 1 from pg_policies where tablename = 'payments'
order by 1;