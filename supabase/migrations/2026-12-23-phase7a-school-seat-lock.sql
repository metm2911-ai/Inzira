-- Phase 7a - school seat approval concurrency fix.
--
-- school_approve_learner() used to read the school row without a lock, count
-- occupied seats and write the new seat number. Two concurrent approvals could
-- both see the same "used" count and both take the last seat (and reuse the
-- same seat number). It now locks the school row first, in the same order as
-- request_school_seat() (school -> member), re-checks that the request is still
-- pending, and only then counts and assigns the seat.
--
-- A unique partial index on active verified learners' seat numbers is added as
-- a backstop. Production currently has no active learner rows, so it can be
-- created directly; if duplicates ever exist, the index creation will fail and
-- must be fixed before applying.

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

  select school_id into v_school_id
    from public.school_members
   where id = p_member_id;
  if not found then raise exception 'member not found' using errcode = 'P0002'; end if;

  -- Lock the school BEFORE reading the member row or counting seats. This is
  -- the same lock order as request_school_seat() so the two cannot deadlock,
  -- and it serializes concurrent approvals for the same school.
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

create unique index if not exists school_members_active_seat_uniq
  on public.school_members (school_id, seat_no)
  where role = 'learner' and status = 'active' and verified_at is not null and seat_no is not null;
