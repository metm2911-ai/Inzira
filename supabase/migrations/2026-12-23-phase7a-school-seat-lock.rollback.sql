-- Rollback Phase 7a: restore the pre-lock approval function and drop the
-- seat-number uniqueness backstop.

drop index if exists public.school_members_active_seat_uniq;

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
