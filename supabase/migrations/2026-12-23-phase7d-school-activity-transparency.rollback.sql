-- Rollback Phase 7d: restore the Phase 3 consent/roster/transparency
-- functions and drop the Phase 7d helpers.

drop function if exists public.touch_last_seen();
drop function if exists public.learner_activity_summary(uuid, timestamptz, timestamptz);
drop function if exists public.learner_stats_since(uuid, timestamptz);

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
