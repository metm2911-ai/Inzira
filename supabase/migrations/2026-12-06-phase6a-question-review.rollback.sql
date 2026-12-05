-- Revert Phase 6A. Drops the review overlay, corrections, audit and settings.
-- The static question bank is untouched.

drop function if exists public.get_corrections();
drop function if exists public.admin_content_key();
drop function if exists public.admin_question_events(text,int);
drop function if exists public.admin_learning_materials_set(boolean);
drop function if exists public.admin_material_decide(text,boolean,text,text,text,text);
drop function if exists public.admin_question_review_set(text,text,text);
drop function if exists public.admin_question_correction_decide(uuid,boolean,text);
drop function if exists public.admin_question_submit(text,jsonb,jsonb,jsonb,text,text);
drop function if exists public.admin_question_state(text);
drop function if exists public.admin_question_bank_state();

drop table if exists public.question_events;
drop table if exists public.question_corrections;
drop table if exists public.question_reviews;
drop table if exists public.app_settings;
