-- Phase 6A — Question-bank review & corrections overlay + learning-material verification.
--
-- Additive. The static question bank stays the source of truth; nothing here
-- copies the bank into Postgres. This is an OVERLAY: review state, proposed and
-- approved corrections, per-question learning-material approval, one global
-- setting, and an append-only audit log.
--
-- Only APPROVED corrections and APPROVED material associations reach learners,
-- through public.get_corrections(). Everything is gated by public.is_admin().
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-06-phase6a-question-review.sql

-- ---------------------------------------------------------------- settings
create table if not exists public.app_settings (
  key        text primary key,
  value      jsonb not null default 'null'::jsonb,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);
alter table public.app_settings enable row level security;
revoke all on public.app_settings from public;
revoke all on public.app_settings from anon;
revoke all on public.app_settings from authenticated;

-- Fail closed: learning materials are OFF until an administrator enables them.
-- free_question_ids is seeded by tools/seed_app_settings.py from data/free.js so
-- the corrections overlay can enforce the free/premium boundary server-side.
insert into public.app_settings (key, value) values
  ('learning_materials_enabled', 'false'::jsonb),
  ('free_question_ids', '[]'::jsonb)
on conflict (key) do nothing;

-- ---------------------------------------------------------------- reviews
create table if not exists public.question_reviews (
  question_id      text primary key,
  question_status  text not null default 'pending'
                   check (question_status in ('pending','under_review','approved','needs_correction')),
  material_status  text not null default 'unverified'
                   check (material_status in ('unverified','pending','approved','rejected')),
  material_lesson  text,
  material_block   text,
  material_article text,
  material_note    text,
  reviewer_id      uuid references auth.users(id) on delete set null,
  reviewed_at      timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create index if not exists question_reviews_status_idx
  on public.question_reviews (question_status, material_status);
alter table public.question_reviews enable row level security;
revoke all on public.question_reviews from public;
revoke all on public.question_reviews from anon;
revoke all on public.question_reviews from authenticated;

-- ---------------------------------------------------------------- corrections
create table if not exists public.question_corrections (
  id            uuid primary key default gen_random_uuid(),
  question_id   text not null,
  fields        jsonb not null default '{}'::jsonb,  -- proposed patch (overrides.json shape)
  before_values jsonb,                               -- snapshot before the change
  after_values  jsonb,                               -- resulting values
  status        text not null default 'pending'
                check (status in ('pending','under_review','approved','rejected','superseded')),
  note          text,
  submitted_by  uuid references auth.users(id) on delete set null,
  submitted_at  timestamptz not null default now(),
  approved_by   uuid references auth.users(id) on delete set null,
  approved_at   timestamptz
);
create index if not exists question_corrections_q_idx
  on public.question_corrections (question_id, submitted_at desc);
-- At most one approved correction per question.
create unique index if not exists question_corrections_one_approved
  on public.question_corrections (question_id) where status = 'approved';
alter table public.question_corrections enable row level security;
revoke all on public.question_corrections from public;
revoke all on public.question_corrections from anon;
revoke all on public.question_corrections from authenticated;

-- ---------------------------------------------------------------- audit
-- Append-only: no UPDATE/DELETE is ever exposed; only INSERT via RPCs.
create table if not exists public.question_events (
  id          bigint generated always as identity primary key,
  question_id text,
  entity      text not null,   -- question | correction | material | settings
  action      text not null,
  actor       uuid references auth.users(id) on delete set null,
  detail      jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);
create index if not exists question_events_q_idx
  on public.question_events (question_id, created_at desc);
alter table public.question_events enable row level security;
revoke all on public.question_events from public;
revoke all on public.question_events from anon;
revoke all on public.question_events from authenticated;

-- ==================================================================== RPCs

-- Full overlay state for the admin review UI (the bank itself stays on the client).
create or replace function public.admin_question_bank_state()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return jsonb_build_object(
    'materialsEnabled', coalesce((
      select (value #>> '{}')::boolean from public.app_settings where key = 'learning_materials_enabled'), false),
    'reviews', coalesce((
      select jsonb_agg(to_jsonb(r) order by r.question_id) from public.question_reviews r), '[]'::jsonb),
    'corrections', coalesce((
      select jsonb_agg(to_jsonb(c) order by c.submitted_at desc) from public.question_corrections c), '[]'::jsonb)
  );
end $$;
revoke all on function public.admin_question_bank_state() from public;
grant execute on function public.admin_question_bank_state() to authenticated;

-- One question: review row, all corrections, recent audit events.
create or replace function public.admin_question_state(p_question_id text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return jsonb_build_object(
    'review', (select to_jsonb(r) from public.question_reviews r where r.question_id = p_question_id),
    'corrections', coalesce((
      select jsonb_agg(to_jsonb(c) order by c.submitted_at desc)
      from public.question_corrections c where c.question_id = p_question_id), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(to_jsonb(e) order by e.created_at desc)
      from (select * from public.question_events where question_id = p_question_id
            order by created_at desc limit 50) e), '[]'::jsonb)
  );
end $$;
revoke all on function public.admin_question_state(text) from public;
grant execute on function public.admin_question_state(text) to authenticated;

-- Submit (or re-submit) a proposed correction. before/after snapshots are sent
-- by the client because the bank lives on the client.
create or replace function public.admin_question_submit(
  p_question_id text,
  p_fields jsonb,
  p_before jsonb default null,
  p_after jsonb default null,
  p_status text default 'pending',
  p_note text default null
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  if coalesce(trim(p_question_id), '') = '' then
    raise exception 'question id required' using errcode = '22023';
  end if;
  if p_status not in ('pending','under_review') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  if p_fields is null or p_fields = '{}'::jsonb then
    raise exception 'no fields to change' using errcode = '22023';
  end if;

  insert into public.question_reviews (question_id, question_status, reviewer_id, reviewed_at)
  values (p_question_id, p_status, auth.uid(), now())
  on conflict (question_id) do update
    set question_status = p_status, reviewer_id = auth.uid(), reviewed_at = now(), updated_at = now();

  insert into public.question_corrections
    (question_id, fields, before_values, after_values, status, note, submitted_by)
  values
    (p_question_id, p_fields, p_before, p_after, p_status, p_note, auth.uid())
  returning id into v_id;

  insert into public.question_events (question_id, entity, action, actor, detail)
  values (p_question_id, 'correction', 'submitted', auth.uid(),
          jsonb_build_object('correctionId', v_id, 'fields', p_fields, 'status', p_status, 'note', p_note));

  return jsonb_build_object('ok', true, 'correctionId', v_id);
end $$;
revoke all on function public.admin_question_submit(text,jsonb,jsonb,jsonb,text,text) from public;
grant execute on function public.admin_question_submit(text,jsonb,jsonb,jsonb,text,text) to authenticated;

-- Approve or reject a correction. Approving supersedes the previous approved one.
create or replace function public.admin_question_correction_decide(
  p_correction_id uuid,
  p_approve boolean,
  p_note text default null
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c public.question_corrections;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  select * into c from public.question_corrections where id = p_correction_id for update;
  if not found then raise exception 'correction not found' using errcode = 'P0002'; end if;

  if p_approve then
    update public.question_corrections
      set status = 'superseded'
      where question_id = c.question_id and status = 'approved' and id <> c.id;

    update public.question_corrections
      set status = 'approved', approved_by = auth.uid(), approved_at = now(),
          note = coalesce(p_note, note)
      where id = c.id;

    insert into public.question_reviews (question_id, question_status, reviewer_id, reviewed_at)
    values (c.question_id, 'approved', auth.uid(), now())
    on conflict (question_id) do update
      set question_status = 'approved', reviewer_id = auth.uid(), reviewed_at = now(), updated_at = now();

    insert into public.question_events (question_id, entity, action, actor, detail)
    values (c.question_id, 'correction', 'approved', auth.uid(),
            jsonb_build_object('correctionId', c.id, 'fields', c.fields, 'note', p_note));
  else
    update public.question_corrections
      set status = 'rejected', approved_by = auth.uid(), approved_at = now(),
          note = coalesce(p_note, note)
      where id = c.id;

    insert into public.question_events (question_id, entity, action, actor, detail)
    values (c.question_id, 'correction', 'rejected', auth.uid(),
            jsonb_build_object('correctionId', c.id, 'note', p_note));
  end if;

  return jsonb_build_object('ok', true, 'status', case when p_approve then 'approved' else 'rejected' end);
end $$;
revoke all on function public.admin_question_correction_decide(uuid,boolean,text) from public;
grant execute on function public.admin_question_correction_decide(uuid,boolean,text) to authenticated;

-- Set the question-level review status without a field change ("verified, no change").
create or replace function public.admin_question_review_set(
  p_question_id text,
  p_status text,
  p_note text default null
)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  if p_status not in ('pending','under_review','approved','needs_correction') then
    raise exception 'invalid status' using errcode = '22023';
  end if;

  insert into public.question_reviews (question_id, question_status, reviewer_id, reviewed_at)
  values (p_question_id, p_status, auth.uid(), now())
  on conflict (question_id) do update
    set question_status = p_status, reviewer_id = auth.uid(), reviewed_at = now(), updated_at = now();

  insert into public.question_events (question_id, entity, action, actor, detail)
  values (p_question_id, 'question', 'status:' || p_status, auth.uid(),
          jsonb_build_object('note', p_note));

  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_question_review_set(text,text,text) from public;
grant execute on function public.admin_question_review_set(text,text,text) to authenticated;

-- Approve or reject the learning-material association for one question.
-- Question approval and material approval are deliberately separate.
create or replace function public.admin_material_decide(
  p_question_id text,
  p_approve boolean,
  p_lesson text default null,
  p_block text default null,
  p_article text default null,
  p_note text default null
)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;

  insert into public.question_reviews
    (question_id, material_status, material_lesson, material_block, material_article,
     material_note, reviewer_id, reviewed_at)
  values
    (p_question_id,
     case when p_approve then 'approved' else 'rejected' end,
     case when p_approve then p_lesson else null end,
     case when p_approve then p_block else null end,
     case when p_approve then p_article else null end,
     p_note, auth.uid(), now())
  on conflict (question_id) do update set
    material_status  = case when p_approve then 'approved' else 'rejected' end,
    material_lesson  = case when p_approve then p_lesson else null end,
    material_block   = case when p_approve then p_block else null end,
    material_article = case when p_approve then p_article else null end,
    material_note    = p_note,
    reviewer_id      = auth.uid(),
    reviewed_at      = now(),
    updated_at       = now();

  insert into public.question_events (question_id, entity, action, actor, detail)
  values (p_question_id, 'material', case when p_approve then 'approved' else 'rejected' end, auth.uid(),
          jsonb_build_object('lesson', p_lesson, 'block', p_block, 'article', p_article, 'note', p_note));

  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_material_decide(text,boolean,text,text,text,text) from public;
grant execute on function public.admin_material_decide(text,boolean,text,text,text,text) to authenticated;

-- Global learning-materials switch.
create or replace function public.admin_learning_materials_set(p_enabled boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  insert into public.app_settings (key, value, updated_by, updated_at)
  values ('learning_materials_enabled', to_jsonb(coalesce(p_enabled, false)), auth.uid(), now())
  on conflict (key) do update set value = excluded.value, updated_by = auth.uid(), updated_at = now();
  insert into public.question_events (question_id, entity, action, actor, detail)
  values (null, 'settings', 'learning_materials:' || (case when p_enabled then 'on' else 'off' end), auth.uid(),
          jsonb_build_object('enabled', p_enabled));
  return jsonb_build_object('ok', true, 'enabled', coalesce(p_enabled, false));
end $$;
revoke all on function public.admin_learning_materials_set(boolean) from public;
grant execute on function public.admin_learning_materials_set(boolean) to authenticated;

-- Audit history for one question.
create or replace function public.admin_question_events(p_question_id text, p_limit int default 100)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(to_jsonb(e) order by e.created_at desc)
    from (select * from public.question_events where question_id = p_question_id
          order by created_at desc limit greatest(1, least(coalesce(p_limit,100), 500))) e
  ), '[]'::jsonb);
end $$;
revoke all on function public.admin_question_events(text,int) from public;
grant execute on function public.admin_question_events(text,int) to authenticated;

-- Admin content key: lets an administrator decrypt the SAME existing premium
-- bundle for the review UI without holding a paid plan. No bank in Postgres.
create or replace function public.admin_content_key()
returns jsonb language plpgsql stable security definer set search_path = public, private as $$
declare ck private.content_keys;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  select * into ck from private.content_keys where active order by created_at desc limit 1;
  if not found then raise exception 'no active content key' using errcode = 'P0001'; end if;
  return jsonb_build_object('keyId', ck.key_id, 'bundle', ck.bundle, 'key', encode(ck.key, 'base64'));
end $$;
revoke all on function public.admin_content_key() from public;
grant execute on function public.admin_content_key() to authenticated;

-- ----------------------------------------------------------- learner overlay
-- Approved corrections + approved material associations, filtered by tier so a
-- free caller never receives premium question text through a correction.
create or replace function public.get_corrections()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  s record;
  v_full boolean := false;
  v_enabled boolean := false;
  v_free jsonb := '[]'::jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into p from public.profiles where id = uid;
  if not found then raise exception 'profile not found' using errcode = 'P0002'; end if;

  v_full := (p.plan = 'full' and (p.plan_expires is null or p.plan_expires > now()));
  if not v_full and p.school_code is not null then
    select * into s from public.school_code_info(p.school_code);
    if found and s.active and (s.expires is null or s.expires >= current_date) then
      v_full := true;
    end if;
  end if;

  select coalesce((value #>> '{}')::boolean, false) into v_enabled
    from public.app_settings where key = 'learning_materials_enabled';
  select coalesce(value, '[]'::jsonb) into v_free
    from public.app_settings where key = 'free_question_ids';

  return jsonb_build_object(
    'materialsEnabled', coalesce(v_enabled, false),
    'corrections', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.question_id, 'fields', c.fields)
                       order by c.question_id)
      from public.question_corrections c
      where c.status = 'approved'
        and (v_full or (v_free ? c.question_id))
    ), '[]'::jsonb),
    'materials', coalesce((
      select jsonb_object_agg(r.question_id,
               jsonb_build_object('l', r.material_lesson, 'b', r.material_block, 'a', r.material_article))
      from public.question_reviews r
      where r.material_status = 'approved' and r.material_lesson is not null
        and (v_full or (v_free ? r.question_id))
    ), '{}'::jsonb)
  );
end $$;
revoke all on function public.get_corrections() from public;
grant execute on function public.get_corrections() to authenticated;

-- ---------------------------------------------------------------- checks
select 'table' as object, 'app_settings' as name
union all select 'table', 'question_reviews'
union all select 'table', 'question_corrections'
union all select 'table', 'question_events'
union all
select 'function', proname from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('admin_question_bank_state','admin_question_state','admin_question_submit',
    'admin_question_correction_decide','admin_question_review_set','admin_material_decide',
    'admin_learning_materials_set','admin_question_events','admin_content_key','get_corrections')
order by 1, 2;
