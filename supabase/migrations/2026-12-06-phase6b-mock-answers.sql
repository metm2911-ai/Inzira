-- Phase 6B — answer-level examination records + genuine administrator stats.
--
-- Additive. public.mock_results (aggregate history) is untouched; answer-level
-- rows hang off it by result_id. Every stored answer freezes the correct answer
-- at the time of the attempt, so a later correction never rewrites history.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-06-phase6b-mock-answers.sql

create table if not exists public.mock_attempt_answers (
  id            bigint generated always as identity primary key,
  result_id     uuid not null references public.mock_results(id) on delete cascade,
  user_id       uuid not null references auth.users(id) on delete cascade,
  question_id   text not null,
  topic         text,
  chosen_index  int,             -- null = left blank
  correct_index int not null,    -- the correct answer AT THE TIME of the attempt
  is_correct    boolean not null default false,
  content_hash  text,            -- hash of the question record at the time
  created_at    timestamptz not null default now()
);
create index if not exists mock_attempt_answers_result_idx on public.mock_attempt_answers (result_id);
create index if not exists mock_attempt_answers_q_idx on public.mock_attempt_answers (question_id);
create index if not exists mock_attempt_answers_user_idx on public.mock_attempt_answers (user_id, created_at desc);

alter table public.mock_attempt_answers enable row level security;
revoke all on public.mock_attempt_answers from public;
revoke all on public.mock_attempt_answers from anon;
revoke all on public.mock_attempt_answers from authenticated;
grant select on public.mock_attempt_answers to authenticated;

drop policy if exists mock_answers_select_own on public.mock_attempt_answers;
create policy mock_answers_select_own on public.mock_attempt_answers
  for select to authenticated using (user_id = auth.uid());
drop policy if exists mock_answers_select_admin on public.mock_attempt_answers;
create policy mock_answers_select_admin on public.mock_attempt_answers
  for select to authenticated using (public.is_admin());

-- Insert the aggregate result AND its answer-level rows in one call.
create or replace function public.record_mock_attempt(
  p_mock_id text,
  p_total int,
  p_score int,
  p_topics jsonb default '{}'::jsonb,
  p_answers jsonb default '[]'::jsonb
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  v_id uuid;
  v_ans jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  if p_total is null or p_total <= 0 or p_score is null or p_score < 0 or p_score > p_total then
    raise exception 'invalid score' using errcode = '22023';
  end if;

  insert into public.mock_results (user_id, mock_id, total, score, topics)
  values (uid, coalesce(p_mock_id, 'drill'), p_total, p_score, coalesce(p_topics, '{}'::jsonb))
  returning id into v_id;

  if jsonb_typeof(p_answers) = 'array' then
    for v_ans in select * from jsonb_array_elements(p_answers) loop
      insert into public.mock_attempt_answers
        (result_id, user_id, question_id, topic, chosen_index, correct_index, is_correct, content_hash)
      values (
        v_id, uid,
        coalesce(v_ans->>'qid', ''),
        v_ans->>'topic',
        nullif(v_ans->>'chosen','')::int,
        coalesce(nullif(v_ans->>'correct','')::int, 0),
        coalesce((v_ans->>'ok')::boolean, false),
        v_ans->>'hash'
      )
      on conflict do nothing;
    end loop;
  end if;

  return jsonb_build_object('ok', true, 'resultId', v_id);
end $$;
revoke all on function public.record_mock_attempt(text,int,int,jsonb,jsonb) from public;
grant execute on function public.record_mock_attempt(text,int,int,jsonb,jsonb) to authenticated;

-- Genuine administrator statistics. Nothing is fabricated: question difficulty
-- is only reported for questions with at least p_min answer records.
create or replace function public.admin_exam_stats(p_min int default 10)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_min int := greatest(1, coalesce(p_min, 10));
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;

  return jsonb_build_object(
    'learners', (select count(*) from public.profiles where role = 'learner'),
    'activeLearners', (select count(distinct user_id) from public.mock_results
                       where taken_at > now() - interval '30 days'),
    'exams', (select count(*) from public.mock_results),
    'avgPct', (select coalesce(round(avg(score::numeric / nullif(total,0) * 100), 1), 0)
               from public.mock_results),
    'passed', (select count(*) from public.mock_results where score::numeric >= total * 0.6),
    'failed', (select count(*) from public.mock_results where score::numeric < total * 0.6),
    'trend', coalesce((
      select jsonb_agg(jsonb_build_object('day', d, 'exams', n) order by d)
      from (select date_trunc('day', taken_at)::date as d, count(*) as n
            from public.mock_results where taken_at > now() - interval '30 days'
            group by 1) t), '[]'::jsonb),
    'byTopic', coalesce((
      select jsonb_object_agg(topic, jsonb_build_object('attempts', a, 'correct', c))
      from (
        select topic, count(*) as a, count(*) filter (where is_correct) as c
        from public.mock_attempt_answers where topic is not null group by topic) x), '{}'::jsonb),
    'answerCount', (select count(*) from public.mock_attempt_answers),
    'difficultyMin', v_min,
    'mostMissed', coalesce((
      select jsonb_agg(jsonb_build_object(
        'questionId', question_id, 'attempts', a, 'incorrect', inc,
        'missRate', round(100.0 * inc / a, 1)) order by inc desc, a desc)
      from (
        select question_id, count(*) as a, count(*) filter (where not is_correct) as inc
        from public.mock_attempt_answers
        group by question_id having count(*) >= v_min) m), '[]'::jsonb),
    'difficulty', coalesce((
      select jsonb_agg(jsonb_build_object(
        'questionId', question_id, 'attempts', a, 'incorrect', inc,
        'accuracy', round(100.0 * (a - inc) / a, 1)) order by (100.0*(a-inc)/a) asc)
      from (
        select question_id, count(*) as a, count(*) filter (where not is_correct) as inc
        from public.mock_attempt_answers
        group by question_id having count(*) >= v_min) q), '[]'::jsonb)
  );
end $$;
revoke all on function public.admin_exam_stats(int) from public;
grant execute on function public.admin_exam_stats(int) to authenticated;

-- ---------------------------------------------------------------- checks
select 'table' as object, 'mock_attempt_answers' as name
union all
select 'function', proname from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('record_mock_attempt','admin_exam_stats')
order by 1, 2;
