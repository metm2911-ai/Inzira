-- Phase 7d - real learning activity + consent-scoped school reporting.
--
-- * School statistics (mocks, best/average, readiness band, weak topics) are
--   computed only from mock_results taken at/after the learner's current
--   consent_at. Activity before consent is never shown.
-- * last_seen_at (already in the Phase 1 schema, never written before) becomes
--   the real activity timestamp, updated by touch_last_seen() for active,
--   verified, consented learners. Consent grant/withdraw resets it.
-- * school_roster() returns lastActive + lastActiveKind ('activity' | 'mock' |
--   null). A last-mock date is only a fallback when no real activity timestamp
--   exists, and the client labels it "Last mock".
-- * my_school_data().schoolSees carries the exact same fields the roster shows
--   (including lastActive / lastActiveKind) so the learner's transparency view
--   matches what the school receives.

-- ---------------------------------------------------------------- helpers
create or replace function public.learner_stats_since(p_user uuid, p_since timestamptz default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_mocks int; v_avg numeric; v_best int; v_weak jsonb;
begin
  select count(*),
         coalesce(round(avg(score::numeric / nullif(total,0) * 100), 1), 0),
         coalesce(max(round(score::numeric / nullif(total,0) * 100)), 0)
    into v_mocks, v_avg, v_best
    from public.mock_results
   where user_id = p_user and (p_since is null or taken_at >= p_since);

  select coalesce(jsonb_agg(topic order by topic), '[]'::jsonb) into v_weak
  from (
    select e.key as topic
    from public.mock_results r, jsonb_each(r.topics) e
    where r.user_id = p_user
      and (p_since is null or r.taken_at >= p_since)
      and coalesce((e.value->>'a')::int, 0) >= 5
      and ((e.value->>'c')::numeric / nullif((e.value->>'a')::int, 0)) < 0.5
    group by e.key
  ) w;

  return jsonb_build_object(
    'mocks', v_mocks, 'avg', v_avg, 'best', v_best,
    'band', public.readiness_band(v_mocks, v_avg, jsonb_array_length(v_weak) > 0),
    'weakTopics', v_weak
  );
end $$;
revoke all on function public.learner_stats_since(uuid, timestamptz) from public;

create or replace function public.learner_activity_summary(
  p_user uuid, p_since timestamptz, p_last_seen timestamptz
)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'lastActive', coalesce(act.ts, mk.ts),
    'lastActiveKind', case when act.ts is not null then 'activity'
                           when mk.ts is not null then 'mock'
                           else null end
  )
  from (
    select case
             when p_last_seen is not null and (p_since is null or p_last_seen >= p_since)
             then p_last_seen end as ts
  ) act
  cross join (
    select max(r.taken_at) as ts
    from public.mock_results r
    where r.user_id = p_user and (p_since is null or r.taken_at >= p_since)
  ) mk;
$$;
revoke all on function public.learner_activity_summary(uuid, timestamptz, timestamptz) from public;

-- ------------------------------------------------------------ learner RPCs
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
   where user_id = uid and role = 'learner' and status = 'active'
     and verified_at is not null and consent_at is not null;
  get diagnostics n = row_count;
  if n > 0 then
    select last_seen_at into ts from public.school_members
     where user_id = uid and role = 'learner' and status = 'active'
       and verified_at is not null and consent_at is not null
     order by joined_at limit 1;
  end if;
  return jsonb_build_object('ok', true, 'updated', n, 'at', ts);
end $$;
revoke all on function public.touch_last_seen() from public;
grant execute on function public.touch_last_seen() to authenticated;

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
           consent_revoked_at = null,
           last_seen_at = null
     where id = m.id returning * into m;
  else
    update public.school_members
       set consent_at = null,
           consent_revoked_at = now(),
           last_seen_at = null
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
  act jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into m from public.school_members
   where user_id = uid and role = 'learner' and status in ('active','pending')
   order by joined_at limit 1;
  if not found then return null; end if;

  select * into s from public.schools where id = m.school_id;
  stats := public.learner_stats_since(uid, m.consent_at);
  act := public.learner_activity_summary(uid, m.consent_at, m.last_seen_at);

  return jsonb_build_object(
    'schoolId', s.id, 'schoolName', s.name, 'status', m.status,
    'verified', m.verified_at is not null,
    'consent', m.consent_at is not null, 'consentVersion', m.consent_version,
    'seatNo', m.seat_no,
    'schoolSees', case
      when m.status = 'active' and m.verified_at is not null and m.consent_at is not null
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

-- ----------------------------------------------------------- staff RPC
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

  -- Only verified + consented learners. Stats and last-mock fallback are scoped
  -- to the current consent_at; last_seen_at is reset whenever consent changes.
  select coalesce(jsonb_agg(jsonb_build_object(
    'memberId', lm.id,
    'userId', lm.user_id,
    'name', coalesce(nullif(trim(p.name), ''), 'Umunyeshuri'),
    'seatNo', lm.seat_no,
    'lastActive', la.act->'lastActive',
    'lastActiveKind', la.act->'lastActiveKind',
    'stats', public.learner_stats_since(lm.user_id, lm.consent_at)
  ) order by coalesce(p.name, '')), '[]'::jsonb) into rows
  from public.school_members lm
  left join public.profiles p on p.id = lm.user_id
  cross join lateral (
    select public.learner_activity_summary(lm.user_id, lm.consent_at, lm.last_seen_at) as act
  ) la
  where lm.school_id = m.school_id and lm.role = 'learner' and lm.status = 'active'
    and lm.verified_at is not null and lm.consent_at is not null;

  return rows;
end $$;
revoke all on function public.school_roster() from public;
grant execute on function public.school_roster() to authenticated;
