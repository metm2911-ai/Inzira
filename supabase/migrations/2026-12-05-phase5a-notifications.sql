-- Phase 5A — in-app notifications.
--
-- Persistent notifications for a single user or a broadcast (user_id null),
-- with per-user read state. In-app only: push/email/SMS are not available
-- (no provider) and are intentionally not simulated.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-05-phase5a-notifications.sql

create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users(id) on delete cascade,   -- null = broadcast
  category    text not null default 'general'
              check (category in ('general','learning','exams','payments','account','schools','support')),
  title_rw    text not null,
  title_en    text,
  title_fr    text,
  body_rw     text,
  body_en     text,
  body_fr     text,
  link        text,
  created_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists notifications_created_idx on public.notifications (created_at desc);
create index if not exists notifications_user_idx on public.notifications (user_id, created_at desc);

create table if not exists public.notification_reads (
  user_id         uuid not null references auth.users(id) on delete cascade,
  notification_id uuid not null references public.notifications(id) on delete cascade,
  read_at         timestamptz not null default now(),
  primary key (user_id, notification_id)
);

alter table public.notifications enable row level security;
alter table public.notification_reads enable row level security;
revoke all on public.notifications from public;
revoke all on public.notifications from anon;
revoke all on public.notifications from authenticated;
grant select on public.notifications to authenticated;
revoke all on public.notification_reads from public;
revoke all on public.notification_reads from anon;
revoke all on public.notification_reads from authenticated;
grant select on public.notification_reads to authenticated;

drop policy if exists notifications_select_recipient on public.notifications;
create policy notifications_select_recipient on public.notifications
  for select to authenticated
  using (user_id is null or user_id = auth.uid() or public.is_admin());

drop policy if exists notification_reads_select_own on public.notification_reads;
create policy notification_reads_select_own on public.notification_reads
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create or replace function public.notifications_list(p_limit int default 30)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', n.id, 'category', n.category, 'link', n.link, 'at', n.created_at,
    'title', jsonb_build_object('rw', n.title_rw, 'en', coalesce(n.title_en, n.title_rw), 'fr', coalesce(n.title_fr, n.title_rw)),
    'body', jsonb_build_object('rw', coalesce(n.body_rw, ''), 'en', coalesce(n.body_en, n.body_rw, ''), 'fr', coalesce(n.body_fr, n.body_rw, '')),
    'read', (r.read_at is not null)
  ) order by n.created_at desc), '[]'::jsonb)
  from (
    select * from public.notifications
     where user_id is null or user_id = auth.uid()
     order by created_at desc
     limit greatest(1, least(coalesce(p_limit, 30), 100))
  ) n
  left join public.notification_reads r
    on r.notification_id = n.id and r.user_id = auth.uid();
$$;
revoke all on function public.notifications_list(int) from public;
grant execute on function public.notifications_list(int) to authenticated;

create or replace function public.notifications_unread_count()
returns int language sql stable security definer set search_path = public as $$
  select count(*)::int
  from public.notifications n
  where (n.user_id is null or n.user_id = auth.uid())
    and not exists (
      select 1 from public.notification_reads r
       where r.notification_id = n.id and r.user_id = auth.uid()
    );
$$;
revoke all on function public.notifications_unread_count() from public;
grant execute on function public.notifications_unread_count() to authenticated;

create or replace function public.notification_mark_read(p_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  insert into public.notification_reads (user_id, notification_id)
  select uid, n.id from public.notifications n
   where n.id = p_id and (n.user_id is null or n.user_id = uid)
  on conflict (user_id, notification_id) do nothing;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.notification_mark_read(uuid) from public;
grant execute on function public.notification_mark_read(uuid) to authenticated;

create or replace function public.admin_notification_send(
  p_user_id uuid default null,
  p_category text default 'general',
  p_title_rw text default null,
  p_title_en text default null,
  p_title_fr text default null,
  p_body_rw text default null,
  p_body_en text default null,
  p_body_fr text default null,
  p_link text default null
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.notifications;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  if p_category not in ('general','learning','exams','payments','account','schools','support') then
    raise exception 'invalid category' using errcode = '22023';
  end if;
  if coalesce(trim(p_title_rw), '') = '' then
    raise exception 'Rwandan title is required' using errcode = '22023';
  end if;
  insert into public.notifications
    (user_id, category, title_rw, title_en, title_fr, body_rw, body_en, body_fr, link, created_by)
  values
    (p_user_id, p_category, trim(p_title_rw), p_title_en, p_title_fr, p_body_rw, p_body_en, p_body_fr, p_link, auth.uid())
  returning * into v;
  return to_jsonb(v);
end $$;
revoke all on function public.admin_notification_send(uuid,text,text,text,text,text,text,text,text) from public;
grant execute on function public.admin_notification_send(uuid,text,text,text,text,text,text,text,text) to authenticated;

create or replace function public.admin_notifications_list(p_limit int default 40)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', n.id, 'userId', n.user_id, 'category', n.category,
      'title', n.title_rw, 'at', n.created_at, 'link', n.link,
      'reads', (select count(*) from public.notification_reads r where r.notification_id = n.id)
    ) order by n.created_at desc)
    from (
      select * from public.notifications order by created_at desc
      limit greatest(1, least(coalesce(p_limit, 40), 100))
    ) n), '[]'::jsonb);
end $$;
revoke all on function public.admin_notifications_list(int) from public;
grant execute on function public.admin_notifications_list(int) to authenticated;

-- ---------------------------------------------------------------- checks
select 'table' as object, 'notifications' as name
union all
select 'table', 'notification_reads'
union all
select 'function', proname from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('notifications_list','notifications_unread_count','notification_mark_read',
                  'admin_notification_send','admin_notifications_list')
order by 1, 2;