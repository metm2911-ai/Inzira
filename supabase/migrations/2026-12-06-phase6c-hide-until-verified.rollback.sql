-- Revert Phase 6C. Removes the hide RPC and the hidden column and restores the
-- Phase 6A/6B definitions of the affected functions.

drop function if exists public.admin_question_hide(text,boolean);

-- Restore get_corrections() without the hidden list (Phase 6A shape).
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
      where c.status = 'approved' and (v_full or (v_free ? c.question_id))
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

alter table public.question_reviews drop column if exists hidden;
