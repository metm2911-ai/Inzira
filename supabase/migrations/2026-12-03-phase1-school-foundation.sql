-- Phase 1 — school data foundation.
--
-- Adds school records, staff memberships, school payments and reviews, plus
-- admin-only RPCs and read policies. It does NOT change entitlement, the
-- school-code bridge, individual payments, profiles or any learner-facing
-- access decision.
--
-- Scope notes:
--   * memberships are owner/instructor only in Phase 1; the learner role is
--     added in Phase 3 together with join/seat enforcement.
--   * all writes are admin-only and go through security-definer RPCs.
--   * approving a school payment updates seats/expiry/status as metadata only;
--     it does not enforce seats or change learner access.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-03-phase1-school-foundation.sql

-- ---------------------------------------------------------------- schools
create table if not exists public.schools (
  id             uuid primary key default gen_random_uuid(),
  code           text not null unique check (code = upper(code) and length(trim(code)) > 1),
  name           text not null,
  owner_user_id  uuid references auth.users(id) on delete set null,
  contact_name   text,
  contact_phone  text,
  status         text not null default 'pilot'
                 check (status in ('pilot','active','suspended','expired')),
  seats          int  not null default 0 check (seats >= 0),
  starts_at      timestamptz,
  expires_at     timestamptz,
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists schools_status_idx on public.schools (status);
create index if not exists schools_expires_idx on public.schools (expires_at);

create or replace function public.schools_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists schools_set_updated_at on public.schools;
create trigger schools_set_updated_at
  before update on public.schools
  for each row execute function public.schools_touch_updated_at();

-- Seed the pilot schools so the admin tab has something to show. This does not
-- change redeem_school_code() or get_entitlement().
insert into public.schools (code, name, status, seats, starts_at, expires_at)
values
  ('INZIRA2026', 'Inzira pilot', 'pilot', 300, now(), date '2027-06-30'),
  ('KIGALI01',   'Kigali (pilot school)', 'pilot', 100, now(), date '2027-06-30')
on conflict (code) do nothing;

-- ---------------------------------------------------------------- members
create table if not exists public.school_members (
  id           uuid primary key default gen_random_uuid(),
  school_id    uuid not null references public.schools(id) on delete cascade,
  user_id      uuid not null references auth.users(id) on delete cascade,
  role         text not null check (role in ('owner','instructor')),
  status       text not null default 'active' check (status in ('active','revoked')),
  seat_no      int,
  joined_at    timestamptz not null default now(),
  last_seen_at timestamptz,
  unique (school_id, user_id)
);

create index if not exists school_members_school_idx on public.school_members (school_id, status, role);
create index if not exists school_members_user_idx on public.school_members (user_id);

-- ---------------------------------------------------------------- payments
create table if not exists public.school_payments (
  id           uuid primary key default gen_random_uuid(),
  school_id    uuid not null references public.schools(id) on delete cascade,
  seats        int not null default 0 check (seats >= 0),
  amount       int not null check (amount > 0),
  method       text not null default 'momo'
               check (method in ('momo','bank','cash','other')),
  ref          text,
  txn          text,
  status       text not null default 'pending'
               check (status in ('pending','approved','rejected')),
  note         text,
  starts_at    timestamptz,
  expires_at   timestamptz,
  created_by   uuid references auth.users(id) on delete set null,
  reviewed_by  uuid references auth.users(id) on delete set null,
  reviewed_at  timestamptz,
  created_at   timestamptz not null default now()
);

create index if not exists school_payments_school_idx on public.school_payments (school_id, status, created_at desc);
create unique index if not exists school_payments_ref_uniq on public.school_payments (ref) where ref is not null;

-- ---------------------------------------------------------------- reviews
create table if not exists public.school_reviews (
  id             uuid primary key default gen_random_uuid(),
  school_id      uuid not null references public.schools(id) on delete cascade,
  user_id        uuid references auth.users(id) on delete set null,
  rating         int not null check (rating between 1 and 5),
  body           text,
  publish_name   boolean not null default false,
  status         text not null default 'pending'
                 check (status in ('pending','published','hidden')),
  review_period  text,
  created_at     timestamptz not null default now(),
  published_at   timestamptz
);

create index if not exists school_reviews_school_idx on public.school_reviews (school_id, status);
create unique index if not exists school_reviews_period_uniq
  on public.school_reviews (school_id, review_period) where review_period is not null;

-- ---------------------------------------------------------------- helpers
-- Security-definer helpers so RLS policies on school_members do not recurse.
create or replace function public.is_school_member(p_school uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.school_members m
    where m.school_id = p_school and m.user_id = auth.uid() and m.status = 'active'
  );
$$;

create or replace function public.is_school_staff(p_school uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.school_members m
    where m.school_id = p_school and m.user_id = auth.uid()
      and m.status = 'active' and m.role in ('owner','instructor')
  );
$$;

revoke all on function public.is_school_member(uuid) from public;
revoke all on function public.is_school_staff(uuid) from public;
grant execute on function public.is_school_member(uuid) to authenticated;
grant execute on function public.is_school_staff(uuid) to authenticated;

-- ---------------------------------------------------------------- RLS
alter table public.schools enable row level security;
alter table public.school_members enable row level security;
alter table public.school_payments enable row level security;
alter table public.school_reviews enable row level security;

drop policy if exists schools_select_member on public.schools;
create policy schools_select_member on public.schools
  for select to authenticated
  using (public.is_admin() or public.is_school_member(id));

drop policy if exists school_members_select on public.school_members;
create policy school_members_select on public.school_members
  for select to authenticated
  using (public.is_admin() or user_id = auth.uid() or public.is_school_staff(school_id));

drop policy if exists school_payments_select on public.school_payments;
create policy school_payments_select on public.school_payments
  for select to authenticated
  using (public.is_admin() or public.is_school_staff(school_id));

drop policy if exists school_reviews_select_public on public.school_reviews;
create policy school_reviews_select_public on public.school_reviews
  for select to authenticated
  using (status = 'published');

drop policy if exists school_reviews_select_school on public.school_reviews;
create policy school_reviews_select_school on public.school_reviews
  for select to authenticated
  using (public.is_admin() or public.is_school_staff(school_id));

-- Read-only exposure. There are deliberately no write grants for authenticated.
-- Default privileges in this schema grant writes to authenticated on new tables,
-- so revoke them explicitly before granting select.
revoke all on public.schools, public.school_members, public.school_payments, public.school_reviews from public;
revoke all on public.schools, public.school_members, public.school_payments, public.school_reviews from anon;
revoke all on public.schools, public.school_members, public.school_payments, public.school_reviews from authenticated;
grant select on public.schools, public.school_members, public.school_payments, public.school_reviews to authenticated;

-- ---------------------------------------------------------------- admin RPCs
-- Every RPC below checks is_admin() first.

create or replace function public.admin_schools()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', s.id,
      'code', s.code,
      'name', s.name,
      'status', s.status,
      'seats', s.seats,
      'startsAt', s.starts_at,
      'expiresAt', s.expires_at,
      'contactName', s.contact_name,
      'contactPhone', s.contact_phone,
      'notes', s.notes,
      'activeLearners', (
        select count(*) from public.school_members m
        where m.school_id = s.id and m.role = 'learner' and m.status = 'active'
      ),
      'staff', (
        select count(*) from public.school_members m
        where m.school_id = s.id and m.role in ('owner','instructor') and m.status = 'active'
      ),
      'pendingPayments', (
        select count(*) from public.school_payments p
        where p.school_id = s.id and p.status = 'pending'
      ),
      'reviews', (
        select count(*) from public.school_reviews r where r.school_id = s.id
      ),
      'lastPaymentAt', (
        select max(p.created_at) from public.school_payments p where p.school_id = s.id
      )
    ) order by s.name)
    from public.schools s
  ), '[]'::jsonb);
end $$;

revoke all on function public.admin_schools() from public;
grant execute on function public.admin_schools() to authenticated;

create or replace function public.admin_school_detail(p_school_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  school jsonb;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  select to_jsonb(s) into school from public.schools s where s.id = p_school_id;
  if school is null then
    raise exception 'school not found' using errcode = 'P0002';
  end if;

  return jsonb_build_object(
    'school', school,
    'members', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', m.id,
        'userId', m.user_id,
        'name', p.name,
        'phone', p.phone,
        'role', m.role,
        'status', m.status,
        'seatNo', m.seat_no,
        'joinedAt', m.joined_at
      ) order by case m.role when 'owner' then 0 else 1 end, p.name)
      from public.school_members m
      left join public.profiles p on p.id = m.user_id
      where m.school_id = p_school_id
    ), '[]'::jsonb),
    'payments', coalesce((
      select jsonb_agg(to_jsonb(pay) order by pay.created_at desc)
      from public.school_payments pay where pay.school_id = p_school_id
    ), '[]'::jsonb),
    'reviews', coalesce((
      select jsonb_agg(to_jsonb(r) order by r.created_at desc)
      from public.school_reviews r where r.school_id = p_school_id
    ), '[]'::jsonb)
  );
end $$;

revoke all on function public.admin_school_detail(uuid) from public;
grant execute on function public.admin_school_detail(uuid) to authenticated;

create or replace function public.admin_create_school(
  p_code text,
  p_name text,
  p_owner_user_id uuid default null,
  p_contact_name text default null,
  p_contact_phone text default null,
  p_status text default 'pilot',
  p_seats int default 0,
  p_starts_at timestamptz default null,
  p_expires_at timestamptz default null,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_code text := upper(trim(coalesce(p_code, '')));
  v_school public.schools;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if length(v_code) < 2 then
    raise exception 'invalid school code' using errcode = '22023';
  end if;
  if p_status not in ('pilot','active','suspended','expired') then
    raise exception 'invalid status' using errcode = '22023';
  end if;

  insert into public.schools (code, name, owner_user_id, contact_name, contact_phone, status, seats, starts_at, expires_at, notes)
  values (v_code, coalesce(nullif(trim(p_name), ''), v_code), p_owner_user_id, p_contact_name, p_contact_phone, p_status, greatest(coalesce(p_seats,0),0), p_starts_at, p_expires_at, p_notes)
  returning * into v_school;

  if p_owner_user_id is not null then
    insert into public.school_members (school_id, user_id, role, status)
    values (v_school.id, p_owner_user_id, 'owner', 'active')
    on conflict (school_id, user_id) do update set role = 'owner', status = 'active';
  end if;

  return to_jsonb(v_school);
end $$;

revoke all on function public.admin_create_school(text,text,uuid,text,text,text,int,timestamptz,timestamptz,text) from public;
grant execute on function public.admin_create_school(text,text,uuid,text,text,text,int,timestamptz,timestamptz,text) to authenticated;

create or replace function public.admin_update_school(
  p_school_id uuid,
  p_name text default null,
  p_contact_name text default null,
  p_contact_phone text default null,
  p_status text default null,
  p_seats int default null,
  p_starts_at timestamptz default null,
  p_expires_at timestamptz default null,
  p_notes text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_school public.schools;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if p_status is not null and p_status not in ('pilot','active','suspended','expired') then
    raise exception 'invalid status' using errcode = '22023';
  end if;

  update public.schools
     set name = coalesce(nullif(trim(p_name), ''), name),
         contact_name = coalesce(p_contact_name, contact_name),
         contact_phone = coalesce(p_contact_phone, contact_phone),
         status = coalesce(p_status, status),
         seats = case when p_seats is null then seats else greatest(p_seats, 0) end,
         starts_at = coalesce(p_starts_at, starts_at),
         expires_at = coalesce(p_expires_at, expires_at),
         notes = coalesce(p_notes, notes)
   where id = p_school_id
   returning * into v_school;

  if not found then
    raise exception 'school not found' using errcode = 'P0002';
  end if;
  return to_jsonb(v_school);
end $$;

revoke all on function public.admin_update_school(uuid,text,text,text,text,int,timestamptz,timestamptz,text) from public;
grant execute on function public.admin_update_school(uuid,text,text,text,text,int,timestamptz,timestamptz,text) to authenticated;

create or replace function public.admin_upsert_school_member(
  p_school_id uuid,
  p_user_id uuid,
  p_role text,
  p_status text default 'active',
  p_seat_no int default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text := lower(coalesce(p_role, ''));
  v_status text := lower(coalesce(p_status, 'active'));
  v_member public.school_members;
  v_other_owners int;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if v_role not in ('owner','instructor') then
    raise exception 'only owner or instructor memberships can be added in Phase 1' using errcode = '22023';
  end if;
  if v_status not in ('active','revoked') then
    raise exception 'invalid member status' using errcode = '22023';
  end if;
  if not exists (select 1 from public.schools where id = p_school_id) then
    raise exception 'school not found' using errcode = 'P0002';
  end if;

  -- Do not remove the last active owner.
  if (v_role = 'instructor' or v_status = 'revoked') then
    select count(*) into v_other_owners
    from public.school_members m
    where m.school_id = p_school_id and m.role = 'owner' and m.status = 'active'
      and m.user_id <> p_user_id;
    if v_other_owners = 0 and exists (
      select 1 from public.school_members m
      where m.school_id = p_school_id and m.user_id = p_user_id and m.role = 'owner' and m.status = 'active'
    ) then
      raise exception 'school must keep at least one active owner' using errcode = '22023';
    end if;
  end if;

  insert into public.school_members (school_id, user_id, role, status, seat_no)
  values (p_school_id, p_user_id, v_role, v_status, p_seat_no)
  on conflict (school_id, user_id) do update
    set role = excluded.role, status = excluded.status, seat_no = excluded.seat_no
  returning * into v_member;

  return to_jsonb(v_member);
end $$;

revoke all on function public.admin_upsert_school_member(uuid,uuid,text,text,int) from public;
grant execute on function public.admin_upsert_school_member(uuid,uuid,text,text,int) to authenticated;

create or replace function public.admin_revoke_school_member(p_member_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_member public.school_members;
  v_other_owners int;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  select * into v_member from public.school_members where id = p_member_id for update;
  if not found then
    raise exception 'member not found' using errcode = 'P0002';
  end if;

  if v_member.role = 'owner' then
    select count(*) into v_other_owners
    from public.school_members m
    where m.school_id = v_member.school_id and m.role = 'owner' and m.status = 'active'
      and m.id <> v_member.id;
    if v_other_owners = 0 then
      raise exception 'school must keep at least one active owner' using errcode = '22023';
    end if;
  end if;

  update public.school_members set status = 'revoked' where id = p_member_id returning * into v_member;
  return to_jsonb(v_member);
end $$;

revoke all on function public.admin_revoke_school_member(uuid) from public;
grant execute on function public.admin_revoke_school_member(uuid) to authenticated;

create or replace function public.admin_create_school_payment(
  p_school_id uuid,
  p_seats int,
  p_amount int,
  p_method text default 'momo',
  p_ref text default null,
  p_txn text default null,
  p_starts_at timestamptz default null,
  p_expires_at timestamptz default null,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment public.school_payments;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if coalesce(p_amount,0) <= 0 then
    raise exception 'invalid amount' using errcode = '22023';
  end if;
  if p_method not in ('momo','bank','cash','other') then
    raise exception 'invalid method' using errcode = '22023';
  end if;

  insert into public.school_payments (school_id, seats, amount, method, ref, txn, starts_at, expires_at, note, created_by)
  values (p_school_id, greatest(coalesce(p_seats,0),0), p_amount, p_method, p_ref, p_txn, p_starts_at, p_expires_at, p_note, auth.uid())
  returning * into v_payment;

  return to_jsonb(v_payment);
end $$;

revoke all on function public.admin_create_school_payment(uuid,int,int,text,text,text,timestamptz,timestamptz,text) from public;
grant execute on function public.admin_create_school_payment(uuid,int,int,text,text,text,timestamptz,timestamptz,text) to authenticated;

create or replace function public.admin_decide_school_payment(
  p_payment_id uuid,
  p_approve boolean,
  p_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_payment public.school_payments;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  select * into v_payment from public.school_payments where id = p_payment_id for update;
  if not found then
    raise exception 'payment not found' using errcode = 'P0002';
  end if;

  update public.school_payments
     set status = case when p_approve then 'approved' else 'rejected' end,
         note = coalesce(p_note, note),
         reviewed_by = auth.uid(),
         reviewed_at = now()
   where id = p_payment_id
   returning * into v_payment;

  -- Administrative metadata only. No seat enforcement and no learner access
  -- change in Phase 1.
  if p_approve then
    update public.schools s
       set seats = greatest(s.seats, v_payment.seats),
           expires_at = greatest(coalesce(s.expires_at, now()), coalesce(v_payment.expires_at, now())),
           status = 'active'
     where s.id = v_payment.school_id;
  end if;

  return to_jsonb(v_payment);
end $$;

revoke all on function public.admin_decide_school_payment(uuid,boolean,text) from public;
grant execute on function public.admin_decide_school_payment(uuid,boolean,text) to authenticated;

create or replace function public.admin_create_school_review(
  p_school_id uuid,
  p_user_id uuid,
  p_rating int,
  p_body text default null,
  p_publish_name boolean default false,
  p_status text default 'pending',
  p_review_period text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_review public.school_reviews;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if coalesce(p_rating,0) < 1 or coalesce(p_rating,0) > 5 then
    raise exception 'rating must be between 1 and 5' using errcode = '22023';
  end if;
  if p_status not in ('pending','published','hidden') then
    raise exception 'invalid review status' using errcode = '22023';
  end if;
  if not exists (select 1 from public.schools where id = p_school_id) then
    raise exception 'school not found' using errcode = 'P0002';
  end if;

  insert into public.school_reviews (school_id, user_id, rating, body, publish_name, status, review_period, published_at)
  values (p_school_id, p_user_id, p_rating, p_body, coalesce(p_publish_name,false), p_status, p_review_period,
          case when p_status = 'published' then now() else null end)
  returning * into v_review;

  return to_jsonb(v_review);
end $$;

revoke all on function public.admin_create_school_review(uuid,uuid,int,text,boolean,text,text) from public;
grant execute on function public.admin_create_school_review(uuid,uuid,int,text,boolean,text,text) to authenticated;

create or replace function public.admin_decide_school_review(
  p_review_id uuid,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_review public.school_reviews;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if p_status not in ('pending','published','hidden') then
    raise exception 'invalid review status' using errcode = '22023';
  end if;

  update public.school_reviews
     set status = p_status,
         published_at = case when p_status = 'published' then now() else published_at end
   where id = p_review_id
   returning * into v_review;

  if not found then
    raise exception 'review not found' using errcode = 'P0002';
  end if;
  return to_jsonb(v_review);
end $$;

revoke all on function public.admin_decide_school_review(uuid,text) from public;
grant execute on function public.admin_decide_school_review(uuid,text) to authenticated;

-- ---------------------------------------------------------------- checks
select 'table' as object, tablename as name from pg_tables
where schemaname = 'public' and tablename in ('schools','school_members','school_payments','school_reviews')
union all
select 'function', proname from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('is_school_member','is_school_staff','admin_schools','admin_school_detail',
                  'admin_create_school','admin_update_school','admin_upsert_school_member',
                  'admin_revoke_school_member','admin_create_school_payment',
                  'admin_decide_school_payment','admin_create_school_review','admin_decide_school_review')
order by 1, 2;