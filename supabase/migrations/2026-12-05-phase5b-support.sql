-- Phase 5B — support inbox (asynchronous conversations).
--
-- A learner opens a conversation; staff reply from the admin queue. This is a
-- persistent, asynchronous inbox — NOT real-time chat, and it is labelled that
-- way in the UI. Ownership and staff permissions are enforced server-side.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-05-phase5b-support.sql

create table if not exists public.support_conversations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  category    text not null default 'general'
              check (category in ('general','learning','exams','payments','account','schools','other')),
  subject     text not null,
  status      text not null default 'open' check (status in ('open','resolved')),
  assigned_to uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists support_conv_user_idx on public.support_conversations (user_id, updated_at desc);
create index if not exists support_conv_status_idx on public.support_conversations (status, updated_at desc);

create table if not exists public.support_messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.support_conversations(id) on delete cascade,
  sender_id       uuid references auth.users(id) on delete set null,
  sender_role     text not null check (sender_role in ('learner','staff')),
  body            text not null,
  created_at      timestamptz not null default now()
);
create index if not exists support_msg_conv_idx on public.support_messages (conversation_id, created_at);

alter table public.support_conversations enable row level security;
alter table public.support_messages enable row level security;
revoke all on public.support_conversations from public;
revoke all on public.support_conversations from anon;
revoke all on public.support_conversations from authenticated;
grant select on public.support_conversations to authenticated;
revoke all on public.support_messages from public;
revoke all on public.support_messages from anon;
revoke all on public.support_messages from authenticated;
grant select on public.support_messages to authenticated;

drop policy if exists support_conv_select on public.support_conversations;
create policy support_conv_select on public.support_conversations
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

drop policy if exists support_msg_select on public.support_messages;
create policy support_msg_select on public.support_messages
  for select to authenticated using (
    exists (select 1 from public.support_conversations c
            where c.id = conversation_id and (c.user_id = auth.uid() or public.is_admin()))
  );

-- ---------------------------------------------------------------- learner RPCs
create or replace function public.support_create(p_category text, p_subject text, p_body text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c public.support_conversations; m public.support_messages;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if p_category is null or p_category not in ('general','learning','exams','payments','account','schools','other') then
    raise exception 'invalid category' using errcode = '22023';
  end if;
  if coalesce(trim(p_subject), '') = '' or coalesce(trim(p_body), '') = '' then
    raise exception 'subject and message are required' using errcode = '22023';
  end if;
  insert into public.support_conversations (user_id, category, subject)
  values (uid, p_category, left(trim(p_subject), 160)) returning * into c;
  insert into public.support_messages (conversation_id, sender_id, sender_role, body)
  values (c.id, uid, 'learner', left(trim(p_body), 4000)) returning * into m;
  return jsonb_build_object('ok', true, 'conversationId', c.id);
end $$;
revoke all on function public.support_create(text,text,text) from public;
grant execute on function public.support_create(text,text,text) to authenticated;

create or replace function public.support_list_mine()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', c.id, 'category', c.category, 'subject', c.subject, 'status', c.status,
    'updatedAt', c.updated_at,
    'last', (select m.body from public.support_messages m where m.conversation_id = c.id order by m.created_at desc limit 1)
  ) order by c.updated_at desc), '[]'::jsonb)
  from public.support_conversations c
  where c.user_id = auth.uid();
$$;
revoke all on function public.support_list_mine() from public;
grant execute on function public.support_list_mine() to authenticated;

create or replace function public.support_thread(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); c public.support_conversations;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into c from public.support_conversations where id = p_id;
  if not found or (c.user_id <> uid and not public.is_admin()) then
    raise exception 'not found' using errcode = 'P0002';
  end if;
  return jsonb_build_object(
    'conversation', to_jsonb(c),
    'messages', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'role', m.sender_role, 'body', m.body, 'at', m.created_at)
                       order by m.created_at)
      from public.support_messages m where m.conversation_id = c.id), '[]'::jsonb)
  );
end $$;
revoke all on function public.support_thread(uuid) from public;
grant execute on function public.support_thread(uuid) to authenticated;

create or replace function public.support_reply(p_id uuid, p_body text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c public.support_conversations; m public.support_messages;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if coalesce(trim(p_body), '') = '' then raise exception 'message is required' using errcode = '22023'; end if;
  select * into c from public.support_conversations where id = p_id;
  if not found or c.user_id <> uid then raise exception 'not found' using errcode = 'P0002'; end if;
  insert into public.support_messages (conversation_id, sender_id, sender_role, body)
  values (c.id, uid, 'learner', left(trim(p_body), 4000)) returning * into m;
  update public.support_conversations set updated_at = now(), status = 'open' where id = c.id;
  return jsonb_build_object('ok', true, 'id', m.id);
end $$;
revoke all on function public.support_reply(uuid,text) from public;
grant execute on function public.support_reply(uuid,text) to authenticated;

-- ------------------------------------------------------------------ admin RPCs
create or replace function public.admin_support_list(p_limit int default 60)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', c.id, 'userId', c.user_id, 'name', p.name,
      'category', c.category, 'subject', c.subject, 'status', c.status,
      'updatedAt', c.updated_at,
      'last', (select m.body from public.support_messages m where m.conversation_id = c.id order by m.created_at desc limit 1)
    ) order by (c.status = 'open') desc, c.updated_at desc)
    from (
      select * from public.support_conversations order by updated_at desc
      limit greatest(1, least(coalesce(p_limit, 60), 200))
    ) c
    left join public.profiles p on p.id = c.user_id), '[]'::jsonb);
end $$;
revoke all on function public.admin_support_list(int) from public;
grant execute on function public.admin_support_list(int) to authenticated;

create or replace function public.admin_support_reply(p_id uuid, p_body text, p_status text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c public.support_conversations; m public.support_messages;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  if coalesce(trim(p_body), '') = '' then raise exception 'message is required' using errcode = '22023'; end if;
  if p_status is not null and p_status not in ('open','resolved') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  select * into c from public.support_conversations where id = p_id for update;
  if not found then raise exception 'not found' using errcode = 'P0002'; end if;
  insert into public.support_messages (conversation_id, sender_id, sender_role, body)
  values (c.id, uid, 'staff', left(trim(p_body), 4000)) returning * into m;
  update public.support_conversations
     set updated_at = now(), assigned_to = uid, status = coalesce(p_status, 'open')
   where id = c.id;
  return jsonb_build_object('ok', true, 'id', m.id);
end $$;
revoke all on function public.admin_support_reply(uuid,text,text) from public;
grant execute on function public.admin_support_reply(uuid,text,text) to authenticated;

create or replace function public.admin_support_resolve(p_id uuid, p_status text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  if p_status not in ('open','resolved') then raise exception 'invalid status' using errcode = '22023'; end if;
  update public.support_conversations set status = p_status, updated_at = now() where id = p_id;
  if not found then raise exception 'not found' using errcode = 'P0002'; end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_support_resolve(uuid,text) from public;
grant execute on function public.admin_support_resolve(uuid,text) to authenticated;

-- ---------------------------------------------------------------- checks
select 'table' as object, 'support_conversations' as name
union all
select 'table', 'support_messages'
union all
select 'function', proname from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('support_create','support_list_mine','support_thread','support_reply',
                  'admin_support_list','admin_support_reply','admin_support_resolve')
order by 1, 2;