-- Revert Phase 6B. Aggregate mock_results history is preserved.

drop function if exists public.admin_exam_stats(int);
drop function if exists public.record_mock_attempt(text,int,int,jsonb,jsonb);
drop table if exists public.mock_attempt_answers;
