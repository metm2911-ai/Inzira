-- Phase 6C — "hide this question until verified".
--
-- Additive. An administrator can hide a question so it stops appearing in
-- practice, mocks and future exams until it is verified (approved). Approving a
-- question automatically reveals it. Only approved corrections and approved
-- materials reach learners, as before.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-06-phase6c-hide-until-verified.sql

alter table public.question_reviews add column if not exists hidden boolean not null default false;

-- Toggle the hidden flag for one question.
create or replace function public.admin_question_hide(p_question_id text, p_hidden boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  if coalesce(trim(p_question_id), '') = '' then
    raise exception 'question id required' using errcode = '22023';
  end if;

  insert into public.question_reviews (question_id, hidden)
  values (p_question_id, coalesce(p_hidden, false))
  on conflict (question_id) do update set hidden = coalesce(p_hidden, false), updated_at = now();

  insert into public.question_events (question_id, entity, action, actor, detail)
  values (p_question_id, 'question',
          case when p_hidden then 'hidden' else 'unhidden' end,
          auth.uid(), jsonb_build_object('hidden', coalesce(p_hidden, false)));

  return jsonb_build_object('ok', true, 'hidden', coalesce(p_hidden, false));
end $$;
revoke all on function public.admin_question_hide(text,boolean) from public;
grant execute on function public.admin_question_hide(text,boolean) to authenticated;

-- Approving a correction verifies the question: reveal it automatically.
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
      set question_status = 'approved', reviewer_id = auth.uid(), reviewed_at = now(),
          hidden = false, updated_at = now();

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

-- Setting the question to approved (verified, no change) also reveals it.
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
    set question_status = p_status, reviewer_id = auth.uid(), reviewed_at = now(),
        hidden = case when p_status = 'approved' then false else public.question_reviews.hidden end,
        updated_at = now();

  insert into public.question_events (question_id, entity, action, actor, detail)
  values (p_question_id, 'question', 'status:' || p_status, auth.uid(),
          jsonb_build_object('note', p_note));

  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_question_review_set(text,text,text) from public;
grant execute on function public.admin_question_review_set(text,text,text) to authenticated;

-- Learner overlay now also carries the hidden ids (tier-filtered, and never for
-- an approved question).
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
    ), '{}'::jsonb),
    'hidden', coalesce((
      select jsonb_agg(r.question_id order by r.question_id)
      from public.question_reviews r
      where r.hidden and r.question_status <> 'approved'
        and (v_full or (v_free ? r.question_id))
    ), '[]'::jsonb)
  );
end $$;
revoke all on function public.get_corrections() from public;
grant execute on function public.get_corrections() to authenticated;

-- ---------------------------------------------------------------- checks
select 'function' as object, proname as name from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('admin_question_hide','get_corrections','admin_question_correction_decide','admin_question_review_set')
order by 1, 2;
