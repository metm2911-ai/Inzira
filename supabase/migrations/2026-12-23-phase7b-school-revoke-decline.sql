-- Phase 7b - learner removal, request decline and clean rejoining.
--
-- * school_revoke_learner() now clears consent and seat_no, so a removed
--   learner is no longer shown as consented and does not keep a stale seat no.
-- * school_decline_request() lets an owner/admin decline a pending join request
--   without granting a seat or exposing learner data.
-- * request_school_seat() revives a previously revoked/declined row for the
--   same school instead of failing on the (school_id, user_id) unique key or
--   keeping old consent / seat data.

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
     set status = 'revoked',
         revoked_at = now(),
         consent_at = null,
         consent_version = null,
         consent_revoked_at = null,
         seat_no = null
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
     set status = 'revoked',
         revoked_at = now(),
         consent_at = null,
         consent_version = null,
         consent_revoked_at = null,
         seat_no = null
   where id = m.id returning * into m;
  return to_jsonb(m);
end $$;
revoke all on function public.school_decline_request(uuid) from public;
grant execute on function public.school_decline_request(uuid) to authenticated;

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

  -- Reuse a previously revoked/declined row for this school so re-joining
  -- starts clean: fresh request timestamp, no old verification/consent/seat.
  select * into m from public.school_members
   where school_id = sch.id and user_id = uid and role = 'learner' and status = 'revoked'
   order by joined_at desc limit 1
   for update;
  if found then
    update public.school_members
       set status = 'pending',
           verified_at = null,
           verified_by = null,
           consent_at = null,
           consent_version = null,
           consent_revoked_at = null,
           revoked_at = null,
           seat_no = null,
           joined_at = now()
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
