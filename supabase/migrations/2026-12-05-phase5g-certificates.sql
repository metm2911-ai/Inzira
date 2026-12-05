-- Phase 5G — practice certificates.
--
-- Server-verified eligibility from mock_results (not client self-report):
-- at least 3 recorded mocks with average >= 70%. One issued certificate per
-- learner (re-issue returns the existing one). Unique, non-guessable code.
-- A public verify RPC reveals only validity + name + achievement + date; never
-- phone/email. Admin can revoke with a reason (audited).
--
-- This is an INZIRA PRACTICE RECORD, not a government licence/qualification.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-05-phase5g-certificates.sql

create table if not exists public.certificates (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  code          text not null unique,
  achievement   text not null default 'practice_ready',
  mocks         int  not null default 0,
  avg_score     numeric not null default 0,
  status        text not null default 'issued' check (status in ('issued','revoked')),
  issued_at     timestamptz not null default now(),
  revoked_at    timestamptz,
  revoked_by    uuid references auth.users(id) on delete set null,
  revoke_reason text
);
create index if not exists certificates_user_idx on public.certificates (user_id, issued_at desc);

alter table public.certificates enable row level security;
revoke all on public.certificates from public;
revoke all on public.certificates from anon;
revoke all on public.certificates from authenticated;
grant select on public.certificates to authenticated;

drop policy if exists certificates_select on public.certificates;
create policy certificates_select on public.certificates
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

create or replace function public.certificate_metrics(p_user uuid)
returns record language sql stable security definer set search_path = public as $$
  select count(*)::int as mocks,
         coalesce(avg(score::numeric / nullif(total,0)), 0) as avg
  from public.mock_results where user_id = p_user;
$$;
revoke all on function public.certificate_metrics(uuid) from public;

create or replace function public.certificate_status()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  n int; av numeric; certs jsonb;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select count(*)::int, coalesce(avg(score::numeric / nullif(total,0)), 0)
    into n, av
    from public.mock_results where user_id = uid;
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', c.id, 'code', c.code, 'achievement', c.achievement, 'status', c.status,
      'issuedAt', c.issued_at, 'mocks', c.mocks, 'avg', c.avg_score, 'reason', c.revoke_reason
    ) order by c.issued_at desc), '[]'::jsonb) into certs
    from public.certificates c where c.user_id = uid;
  return jsonb_build_object(
    'mocks', n, 'avg', round(av * 100, 1),
    'eligible', (n >= 3 and av >= 0.70),
    'certificates', certs
  );
end $$;
revoke all on function public.certificate_status() from public;
grant execute on function public.certificate_status() to authenticated;

create or replace function public.issue_certificate()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  n int; av numeric; c public.certificates;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select count(*)::int, coalesce(avg(score::numeric / nullif(total,0)), 0)
    into n, av
    from public.mock_results where user_id = uid;
  if n < 3 or av < 0.70 then
    return jsonb_build_object('ok', false, 'eligible', false, 'mocks', n, 'avg', round(av * 100, 1));
  end if;
  select * into c from public.certificates
   where user_id = uid order by issued_at desc limit 1;
  if found then
    return jsonb_build_object('ok', true, 'eligible', true, 'existing', true, 'certificate', to_jsonb(c));
  end if;
  insert into public.certificates (user_id, code, achievement, mocks, avg_score)
  values (uid, upper(left(replace(gen_random_uuid()::text, '-', ''), 16)), 'practice_ready', n, round(av * 100, 1))
  returning * into c;
  return jsonb_build_object('ok', true, 'eligible', true, 'certificate', to_jsonb(c));
end $$;
revoke all on function public.issue_certificate() from public;
grant execute on function public.issue_certificate() to authenticated;

-- Public verification: minimal fields only; no phone/email.
create or replace function public.verify_certificate(p_code text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((
    select jsonb_build_object(
      'found', true,
      'valid', (c.status = 'issued'),
      'revoked', (c.status = 'revoked'),
      'name', p.name,
      'achievement', c.achievement,
      'issuedAt', c.issued_at
    )
    from public.certificates c
    left join public.profiles p on p.id = c.user_id
    where c.code = upper(trim(coalesce(p_code, '')))
  ), jsonb_build_object('found', false, 'valid', false));
$$;
revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon;
grant execute on function public.verify_certificate(text) to authenticated;

create or replace function public.admin_certificates_list(p_limit int default 60)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', c.id, 'userId', c.user_id, 'name', p.name,
      'code', c.code, 'achievement', c.achievement, 'status', c.status,
      'mocks', c.mocks, 'avg', c.avg_score, 'issuedAt', c.issued_at,
      'revokedAt', c.revoked_at, 'reason', c.revoke_reason
    ) order by c.issued_at desc)
    from (
      select * from public.certificates order by issued_at desc
      limit greatest(1, least(coalesce(p_limit, 60), 200))
    ) c
    left join public.profiles p on p.id = c.user_id), '[]'::jsonb);
end $$;
revoke all on function public.admin_certificates_list(int) from public;
grant execute on function public.admin_certificates_list(int) to authenticated;

create or replace function public.admin_certificate_revoke(p_id uuid, p_reason text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  update public.certificates
     set status = 'revoked', revoked_at = now(), revoked_by = auth.uid(), revoke_reason = p_reason
   where id = p_id;
  if not found then raise exception 'certificate not found' using errcode = 'P0002'; end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_certificate_revoke(uuid,text) from public;
grant execute on function public.admin_certificate_revoke(uuid,text) to authenticated;

-- ---------------------------------------------------------------- checks
select 'table' as object, 'certificates' as name
union all
select 'function', proname from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('certificate_status','issue_certificate','verify_certificate',
                  'admin_certificates_list','admin_certificate_revoke','certificate_metrics')
order by 1, 2;