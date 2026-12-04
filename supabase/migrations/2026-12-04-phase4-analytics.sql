-- Phase 4 — measurement (first-party, privacy-respecting analytics).
--
-- Captures a small, allow-listed set of product events so the pilot can report
-- activation, the study → mock → pass funnel, and retention. No PII: event names
-- are allow-listed, props are scalar-only and length-capped, and there is no
-- free text. Events are batched and queued client-side, so this works offline
-- and flushes when the network returns.
--
-- Readable by admins only. Applied additively: nothing else changes.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-04-phase4-analytics.sql

create table if not exists public.events (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete set null,
  anon_id     text,
  name        text not null,
  props       jsonb not null default '{}'::jsonb,
  platform    text,
  app_version text,
  at          timestamptz not null default now()
);
create index if not exists events_name_at_idx on public.events (name, at desc);
create index if not exists events_user_idx on public.events (user_id, at desc);
create index if not exists events_at_idx on public.events (at desc);

alter table public.events enable row level security;
revoke all on public.events from public;
revoke all on public.events from anon;
revoke all on public.events from authenticated;
grant select on public.events to authenticated;

drop policy if exists events_select_admin on public.events;
create policy events_select_admin on public.events
  for select to authenticated using (public.is_admin());

-- Props are scalar-only, capped at 8 keys, strings capped at 80 chars.
create or replace function public.metrics_sanitize(p jsonb)
returns jsonb language sql immutable as $$
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb)
  from (
    select key,
           case when jsonb_typeof(value) = 'string'
                then to_jsonb(left(value #>> '{}', 80)) else value end as value
    from jsonb_each(coalesce(p, '{}'::jsonb))
    where jsonb_typeof(value) in ('string','number','boolean')
    limit 8
  ) s;
$$;
revoke all on function public.metrics_sanitize(jsonb) from public;

create or replace function public.record_events(p_events jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  allowed text[] := array[
    'app_open','signup','login','lesson_open','lesson_complete',
    'mock_start','mock_finish','drill_start','drill_finish',
    'pay_submit','school_join','school_consent','school_leave'];
  e jsonb;
  v_name text;
  n int := 0;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if jsonb_typeof(p_events) <> 'array' then raise exception 'expected an array' using errcode = '22023'; end if;
  if jsonb_array_length(p_events) > 50 then raise exception 'too many events' using errcode = '22023'; end if;

  for e in select value from jsonb_array_elements(p_events) as t(value) loop
    v_name := left(coalesce(e->>'n', e->>'name', ''), 40);
    if v_name = any(allowed) then
      insert into public.events (user_id, anon_id, name, props, platform, app_version)
      values (uid, left(coalesce(e->>'anon', ''), 64), v_name,
              public.metrics_sanitize(coalesce(e->'p', '{}'::jsonb)),
              left(coalesce(e->>'platform', ''), 20), left(coalesce(e->>'v', ''), 20));
      n := n + 1;
    end if;
  end loop;

  return jsonb_build_object('ok', true, 'stored', n);
end $$;
revoke all on function public.record_events(jsonb) from public;
grant execute on function public.record_events(jsonb) to authenticated;

create or replace function public.admin_insights(p_days int default 14)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_days int := greatest(1, least(coalesce(p_days, 14), 90));
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;

  return jsonb_build_object(
    'days', v_days,
    'events', (select count(*) from public.events),
    'users', (select count(distinct user_id) from public.events where user_id is not null),
    'paid', (select count(*) from public.profiles
             where plan = 'full' and (plan_expires is null or plan_expires > now())),
    'funnel', jsonb_build_object(
      'signup', (select count(distinct user_id) from public.events where name = 'signup'),
      'lesson', (select count(distinct user_id) from public.events where name in ('lesson_open','lesson_complete')),
      'mock', (select count(distinct user_id) from public.events where name in ('mock_start','mock_finish')),
      'pass', (select count(distinct user_id) from public.events
               where name = 'mock_finish' and (props->>'pass')::boolean is true),
      'pay', (select count(distinct user_id) from public.events where name = 'pay_submit')
    ),
    'daily', coalesce((
      select jsonb_agg(jsonb_build_object('d', day, 'events', ev, 'users', us) order by day)
      from (
        select to_char(at, 'YYYY-MM-DD') as day, count(*) ev, count(distinct user_id) us
        from public.events
        where at >= now() - (v_days || ' days')::interval
        group by 1
      ) x), '[]'::jsonb),
    'by_event', coalesce((
      select jsonb_agg(jsonb_build_object('name', name, 'n', n) order by n desc)
      from (
        select name, count(*) n from public.events
        where at >= now() - (v_days || ' days')::interval
        group by 1
      ) y), '[]'::jsonb)
  );
end $$;
revoke all on function public.admin_insights(int) from public;
grant execute on function public.admin_insights(int) to authenticated;

-- ---------------------------------------------------------------- checks
select 'table' as object, 'events' as name
union all
select 'function', proname from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('metrics_sanitize','record_events','admin_insights')
order by 1, 2;
