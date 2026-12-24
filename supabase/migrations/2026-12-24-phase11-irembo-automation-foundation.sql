-- Phase 11: Irembo automation foundation.
--
-- Architecture:
--   * irembo_services is the server-owned service catalog (fees, status,
--     adapter_mode). The web app and future API integration both read it.
--   * irembo_requests is the learner application. A BEFORE INSERT trigger
--     fills server-owned fees/adapter fields from the catalog.
--   * irembo_jobs is the queue for the server-side automation worker.
--     The worker uses the service_role key and the worker_* RPCs only.
--   * adapter_mode = 'automation' today; an official API integration can later
--     reuse the same request + job tables with adapter_mode = 'api'.
--
-- Decisions (2026-12-24):
--   * Phase 1 service: provisional driving test registration (Irembo IR2.DLT).
--   * Inzira service fee: RWF 1,000 (paid in Inzira, verified by an admin).
--   * Official Irembo fee: RWF 5,000, paid by the learner directly on Irembo
--     using the payment reference produced by the automation.
--   * National ID number (16 digits) is required for automation/API modes,
--     admin/worker only, and cleared when the request is completed or rejected.
--   * Never collect: ID photo, Irembo password/OTP, vaccination certificate.

begin;

-- ------------------------------------------------------------------ catalog
create table if not exists public.irembo_services (
  code               text primary key check (code ~ '^[a-z][a-z0-9_]{2,40}$'),
  title_rw           text not null,
  title_en           text not null,
  title_fr           text not null,
  description_rw     text not null,
  description_en     text not null,
  description_fr     text not null,
  official_fee_rwf   integer not null check (official_fee_rwf > 0),
  service_fee_rwf    integer check (service_fee_rwf is null or service_fee_rwf > 0),
  adapter_mode       text not null default 'automation'
                     check (adapter_mode in ('automation', 'api', 'handoff')),
  automation_profile text,
  external_url       text,
  status             text not null default 'coming_soon'
                     check (status in ('active', 'coming_soon', 'paused')),
  sort_order         integer not null default 100,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  check (
    status <> 'active'
    or (
      service_fee_rwf is not null
      and (adapter_mode <> 'automation' or automation_profile is not null)
    )
  )
);

alter table public.irembo_services enable row level security;
revoke all on table public.irembo_services from public;
revoke all on table public.irembo_services from anon;
revoke all on table public.irembo_services from authenticated;
grant select on table public.irembo_services to anon, authenticated;
drop policy if exists irembo_services_select_all on public.irembo_services;
create policy irembo_services_select_all on public.irembo_services
  for select to anon, authenticated using (true);

insert into public.irembo_services
  (code, title_rw, title_en, title_fr, description_rw, description_en, description_fr,
   official_fee_rwf, service_fee_rwf, adapter_mode, automation_profile, external_url, status, sort_order)
values
  (
    'theory_test_registration',
    'Kwiyandikisha ikizamini cya provisoire',
    'Provisional driving test registration',
    'Inscription à l''examen théorique provisoire',
    'Inzira ikoresha uburyo bwikora kwandika ubusabe bwawe kuri Irembo. Wishyura amafaranga yemewe ya Irembo kuri Irembo; amafaranga y''ubufasha bwa Inzira uyishyura kuri Inzira.',
    'Inzira uses an automated worker to submit your application on Irembo. You pay the official Irembo fee on Irembo and the Inzira service fee in Inzira.',
    'Inzira utilise un automate pour soumettre votre demande sur Irembo. Vous payez les frais officiels Irembo sur Irembo et les frais de service Inzira dans Inzira.',
    5000, 1000, 'automation', 'dlt_provisional_test', null, 'active', 10
  ),
  (
    'epdl',
    'Gusaba uruhushya rw''agateganyo (e-PDL)',
    'Apply for e-Provisional Driving Licence (e-PDL)',
    'Demander le permis provisoire (e-PDL)',
    'Kubona uruhushya rw''agateganyo nyuma yo gutsinda ikizamini cyemewe. Bizaza vuba; ntibiratangira.',
    'Get your provisional driving licence after passing the official test. Coming soon; not open yet.',
    'Obtenez votre permis de conduire provisoire après avoir réussi l''examen officiel. Bientôt disponible ; pas encore ouvert.',
    10000, null, 'automation', null, null, 'coming_soon', 20
  )
on conflict (code) do update set
  title_rw = excluded.title_rw, title_en = excluded.title_en, title_fr = excluded.title_fr,
  description_rw = excluded.description_rw, description_en = excluded.description_en, description_fr = excluded.description_fr,
  official_fee_rwf = excluded.official_fee_rwf, service_fee_rwf = excluded.service_fee_rwf,
  adapter_mode = excluded.adapter_mode, automation_profile = excluded.automation_profile,
  external_url = excluded.external_url, status = excluded.status, sort_order = excluded.sort_order,
  updated_at = now();

-- ------------------------------------------------------ extend requests table
alter table public.irembo_requests add column if not exists service_code text;
alter table public.irembo_requests add column if not exists official_fee_rwf integer;
alter table public.irembo_requests add column if not exists adapter_mode text;
alter table public.irembo_requests add column if not exists integration_ref text;
alter table public.irembo_requests add column if not exists integration_payload jsonb;
alter table public.irembo_requests add column if not exists last_synced_at timestamptz;

update public.irembo_requests
   set service_code = 'theory_test_registration'
 where service_code is null;
update public.irembo_requests
   set official_fee_rwf = 5000
 where official_fee_rwf is null;
update public.irembo_requests
   set adapter_mode = 'handoff'
 where adapter_mode is null;

alter table public.irembo_requests alter column service_code set default 'theory_test_registration';
alter table public.irembo_requests alter column service_code set not null;
alter table public.irembo_requests alter column official_fee_rwf set not null;
alter table public.irembo_requests alter column adapter_mode set default 'automation';
alter table public.irembo_requests alter column adapter_mode set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'irembo_requests_service_fk'
      and conrelid = 'public.irembo_requests'::regclass
  ) then
    alter table public.irembo_requests
      add constraint irembo_requests_service_fk
      foreign key (service_code) references public.irembo_services(code);
  end if;
end $$;

alter table public.irembo_requests drop constraint if exists irembo_requests_amount_check;
alter table public.irembo_requests drop constraint if exists irembo_requests_amount_positive;
alter table public.irembo_requests
  add constraint irembo_requests_amount_positive check (amount > 0);
alter table public.irembo_requests drop constraint if exists irembo_requests_official_fee_check;
alter table public.irembo_requests
  add constraint irembo_requests_official_fee_check check (official_fee_rwf > 0);
alter table public.irembo_requests drop constraint if exists irembo_requests_adapter_mode_check;
alter table public.irembo_requests
  add constraint irembo_requests_adapter_mode_check
  check (adapter_mode in ('automation', 'api', 'handoff'));
alter table public.irembo_requests drop constraint if exists irembo_requests_national_id_fmt;
alter table public.irembo_requests
  add constraint irembo_requests_national_id_fmt
  check (national_id is null or national_id ~ '^[0-9]{16}$');

-- Server-owned fields always come from the catalog, never from the browser.
create or replace function public.irembo_requests_apply_service()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  svc public.irembo_services;
begin
  if new.service_code is null then
    new.service_code := 'theory_test_registration';
  end if;

  select * into svc from public.irembo_services where code = new.service_code;
  if not found then
    raise exception 'unknown irembo service' using errcode = '22023';
  end if;
  if svc.status <> 'active' then
    raise exception 'irembo service not active' using errcode = '22023';
  end if;
  if svc.service_fee_rwf is null then
    raise exception 'irembo service fee not configured' using errcode = '22023';
  end if;

  new.official_fee_rwf := svc.official_fee_rwf;
  new.amount := svc.service_fee_rwf;
  new.adapter_mode := svc.adapter_mode;
  new.status := 'pending';
  new.reviewed_at := null;
  new.reviewed_by := null;
  new.admin_note := null;
  new.integration_ref := null;
  new.integration_payload := null;
  new.last_synced_at := null;

  if svc.adapter_mode in ('automation', 'api') then
    if new.national_id is null or new.national_id !~ '^[0-9]{16}$' then
      raise exception 'national id required' using errcode = '23514';
    end if;
  else
    new.national_id := null;
  end if;
  return new;
end $$;

revoke all on function public.irembo_requests_apply_service() from public;
revoke all on function public.irembo_requests_apply_service() from anon;
revoke all on function public.irembo_requests_apply_service() from authenticated;
drop trigger if exists irembo_requests_apply_service_trg on public.irembo_requests;
create trigger irembo_requests_apply_service_trg
  before insert on public.irembo_requests
  for each row execute function public.irembo_requests_apply_service();

drop policy if exists irembo_requests_insert_own on public.irembo_requests;
create policy irembo_requests_insert_own on public.irembo_requests
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending'
    and reviewed_at is null
    and reviewed_by is null
    and admin_note is null
    and integration_ref is null
    and integration_payload is null
    and last_synced_at is null
    and amount = (
      select s.service_fee_rwf from public.irembo_services s
      where s.code = service_code and s.status = 'active'
    )
    and official_fee_rwf = (
      select s.official_fee_rwf from public.irembo_services s
      where s.code = service_code and s.status = 'active'
    )
    and adapter_mode = (
      select s.adapter_mode from public.irembo_services s
      where s.code = service_code and s.status = 'active'
    )
    and (
      (adapter_mode = 'handoff' and national_id is null)
      or (adapter_mode in ('automation', 'api') and national_id ~ '^[0-9]{16}$')
    )
  );

-- ------------------------------------------------------------------- jobs
create table if not exists public.irembo_jobs (
  id                   uuid primary key default gen_random_uuid(),
  request_id           uuid not null unique references public.irembo_requests(id) on delete cascade,
  service_code         text not null references public.irembo_services(code),
  adapter_mode         text not null check (adapter_mode in ('automation', 'api', 'handoff')),
  profile              text,
  status               text not null default 'queued'
                       check (status in ('queued', 'claimed', 'running', 'awaiting_payment',
                                         'awaiting_learner', 'completed', 'failed', 'cancelled')),
  attempts             integer not null default 0 check (attempts between 0 and 20),
  claimed_by           text,
  claimed_at           timestamptz,
  lease_expires_at     timestamptz,
  billing_ref          text check (billing_ref is null or char_length(billing_ref) <= 160),
  payment_instructions text check (payment_instructions is null or char_length(payment_instructions) <= 1000),
  result               jsonb not null default '{}'::jsonb,
  error_code           text check (error_code is null or char_length(error_code) <= 80),
  error_message        text check (error_message is null or char_length(error_message) <= 500),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index if not exists irembo_jobs_queue_idx
  on public.irembo_jobs (status, created_at);

alter table public.irembo_jobs enable row level security;
revoke all on table public.irembo_jobs from public;
revoke all on table public.irembo_jobs from anon;
revoke all on table public.irembo_jobs from authenticated;
grant select on table public.irembo_jobs to authenticated;

drop policy if exists irembo_jobs_select_own on public.irembo_jobs;
create policy irembo_jobs_select_own on public.irembo_jobs
  for select to authenticated
  using (
    exists (
      select 1 from public.irembo_requests r
      where r.id = irembo_jobs.request_id
        and (r.user_id = auth.uid() or public.is_admin())
    )
  );

-- ------------------------------------------------- admin request decisions
create or replace function public.admin_decide_irembo_request(
  p_id uuid,
  p_status text,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.irembo_requests;
  note text := nullif(trim(coalesce(p_note, '')), '');
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  if p_status not in ('in_progress', 'completed', 'rejected') then
    raise exception 'invalid status' using errcode = '22023';
  end if;

  select * into req from public.irembo_requests where id = p_id for update;
  if not found then
    raise exception 'request not found' using errcode = 'P0002';
  end if;
  if req.status in ('completed', 'rejected') then
    raise exception 'request already closed' using errcode = '22023';
  end if;
  if p_status = 'in_progress' and req.status <> 'pending' then
    raise exception 'invalid transition' using errcode = '22023';
  end if;
  if p_status = 'completed' and req.status <> 'in_progress' then
    raise exception 'confirm payment first' using errcode = '22023';
  end if;
  if p_status = 'rejected' and note is null then
    raise exception 'note required for rejection' using errcode = '22023';
  end if;

  update public.irembo_requests
     set status = p_status,
         admin_note = coalesce(note, admin_note),
         national_id = case when p_status in ('completed', 'rejected') then null else national_id end,
         reviewed_at = now(),
         reviewed_by = auth.uid(),
         updated_at = now()
   where id = p_id;

  if p_status = 'in_progress' then
    if req.adapter_mode in ('automation', 'api') then
      insert into public.irembo_jobs (request_id, service_code, adapter_mode, profile)
      select req.id, req.service_code, req.adapter_mode, s.automation_profile
      from public.irembo_services s
      where s.code = req.service_code
      on conflict (request_id) do nothing;
    end if;
  elsif p_status = 'completed' then
    update public.irembo_jobs
       set status = 'completed',
           lease_expires_at = null,
           error_code = null,
           error_message = null,
           updated_at = now()
     where request_id = p_id and status <> 'cancelled';
  else
    update public.irembo_jobs
       set status = 'cancelled',
           lease_expires_at = null,
           updated_at = now()
     where request_id = p_id
       and status in ('queued', 'claimed', 'running', 'awaiting_payment', 'awaiting_learner', 'failed');
  end if;
end $$;

revoke all on function public.admin_decide_irembo_request(uuid, text, text) from public;
revoke all on function public.admin_decide_irembo_request(uuid, text, text) from anon;
grant execute on function public.admin_decide_irembo_request(uuid, text, text) to authenticated;

-- ------------------------------------------------------- admin job retry
create or replace function public.admin_requeue_irembo_job(p_request_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  req public.irembo_requests;
  j public.irembo_jobs;
begin
  if not public.is_admin() then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  select * into req from public.irembo_requests where id = p_request_id for update;
  if not found then
    raise exception 'request not found' using errcode = 'P0002';
  end if;
  if req.status <> 'in_progress' then
    raise exception 'request not in progress' using errcode = '22023';
  end if;
  if req.adapter_mode = 'handoff' then
    raise exception 'handoff requests have no automation job' using errcode = '22023';
  end if;

  select * into j from public.irembo_jobs where request_id = p_request_id for update;
  if not found then
    insert into public.irembo_jobs (request_id, service_code, adapter_mode, profile)
    select req.id, req.service_code, req.adapter_mode, s.automation_profile
    from public.irembo_services s where s.code = req.service_code;
    return;
  end if;

  if j.status not in ('failed', 'awaiting_learner') then
    raise exception 'job cannot be retried' using errcode = '22023';
  end if;

  update public.irembo_jobs
     set status = 'queued',
         attempts = 0,
         claimed_by = null,
         claimed_at = null,
         lease_expires_at = null,
         billing_ref = null,
         payment_instructions = null,
         result = '{}'::jsonb,
         error_code = null,
         error_message = null,
         updated_at = now()
   where id = j.id;
end $$;

revoke all on function public.admin_requeue_irembo_job(uuid) from public;
revoke all on function public.admin_requeue_irembo_job(uuid) from anon;
grant execute on function public.admin_requeue_irembo_job(uuid) to authenticated;

-- ------------------------------------------------ worker queue RPCs
-- Execute is granted only to service_role; the worker holds that key server-side.
create or replace function public.worker_claim_irembo_job(p_worker_id text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  j public.irembo_jobs;
  r public.irembo_requests;
  jid uuid;
begin
  if coalesce(trim(p_worker_id), '') = '' then
    raise exception 'worker id required' using errcode = '22023';
  end if;

  update public.irembo_jobs
     set status = 'failed',
         error_code = 'max_attempts',
         error_message = 'Automation stopped after repeated timeouts.',
         lease_expires_at = null,
         updated_at = now()
   where status in ('claimed', 'running')
     and lease_expires_at < now()
     and attempts >= 5;

  update public.irembo_jobs
     set status = 'queued',
         claimed_by = null,
         claimed_at = null,
         lease_expires_at = null,
         updated_at = now()
   where status in ('claimed', 'running')
     and lease_expires_at < now()
     and attempts < 5;

  select id into jid
    from public.irembo_jobs
   where status = 'queued'
     and adapter_mode in ('automation', 'api')
   order by created_at asc
   for update skip locked
   limit 1;

  if jid is null then
    return null;
  end if;

  update public.irembo_jobs
     set status = 'claimed',
         claimed_by = p_worker_id,
         claimed_at = now(),
         lease_expires_at = now() + interval '3 minutes',
         attempts = attempts + 1,
         error_code = null,
         error_message = null,
         updated_at = now()
   where id = jid
   returning * into j;

  select * into r from public.irembo_requests where id = j.request_id;
  if not found or r.status <> 'in_progress' then
    update public.irembo_jobs
       set status = 'cancelled', lease_expires_at = null, updated_at = now()
     where id = j.id;
    return null;
  end if;

  return jsonb_build_object(
    'job_id', j.id,
    'request_id', j.request_id,
    'service_code', j.service_code,
    'adapter_mode', j.adapter_mode,
    'profile', j.profile,
    'attempts', j.attempts,
    'lease_expires_at', j.lease_expires_at,
    'request', jsonb_build_object(
      'ref', r.ref,
      'user_id', r.user_id,
      'national_id', r.national_id,
      'exam_language', r.exam_language,
      'test_mode', r.test_mode,
      'district', r.district,
      'test_center', r.test_center,
      'preferred_date', r.preferred_date,
      'preferred_time', r.preferred_time,
      'alt_date', r.alt_date,
      'contact_phone', r.contact_phone,
      'contact_email', r.contact_email,
      'notes', r.notes
    )
  );
end $$;

revoke all on function public.worker_claim_irembo_job(text) from public;
revoke all on function public.worker_claim_irembo_job(text) from anon;
revoke all on function public.worker_claim_irembo_job(text) from authenticated;
grant execute on function public.worker_claim_irembo_job(text) to service_role;

create or replace function public.worker_update_irembo_job(
  p_job_id uuid,
  p_worker_id text,
  p_status text,
  p_billing_ref text default null,
  p_payment_instructions text default null,
  p_result jsonb default null,
  p_error_code text default null,
  p_error_message text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  j public.irembo_jobs;
begin
  if p_status not in ('running', 'awaiting_payment', 'awaiting_learner', 'completed', 'failed') then
    raise exception 'invalid job status' using errcode = '22023';
  end if;

  select * into j from public.irembo_jobs where id = p_job_id for update;
  if not found then
    raise exception 'job not found' using errcode = 'P0002';
  end if;
  if j.status not in ('claimed', 'running') then
    raise exception 'job not active' using errcode = '22023';
  end if;
  if j.claimed_by is distinct from p_worker_id then
    raise exception 'not your job' using errcode = '42501';
  end if;

  update public.irembo_jobs
     set status = p_status,
         lease_expires_at = case when p_status = 'running' then now() + interval '3 minutes' else null end,
         billing_ref = coalesce(nullif(trim(coalesce(p_billing_ref, '')), ''), billing_ref),
         payment_instructions = coalesce(nullif(trim(coalesce(p_payment_instructions, '')), ''), payment_instructions),
         result = coalesce(p_result, result),
         error_code = case when p_status in ('failed', 'awaiting_learner')
                           then nullif(trim(coalesce(p_error_code, '')), '') else null end,
         error_message = case when p_status in ('failed', 'awaiting_learner')
                              then nullif(left(trim(coalesce(p_error_message, '')), 500), '') else null end,
         updated_at = now()
   where id = p_job_id;

  if p_status = 'completed' then
    update public.irembo_requests
       set status = 'completed',
           national_id = null,
           reviewed_at = now(),
           updated_at = now()
     where id = j.request_id
       and status = 'in_progress';
  end if;
end $$;

revoke all on function public.worker_update_irembo_job(uuid, text, text, text, text, jsonb, text, text) from public;
revoke all on function public.worker_update_irembo_job(uuid, text, text, text, text, jsonb, text, text) from anon;
revoke all on function public.worker_update_irembo_job(uuid, text, text, text, text, jsonb, text, text) from authenticated;
grant execute on function public.worker_update_irembo_job(uuid, text, text, text, text, jsonb, text, text) to service_role;

-- ------------------------------------------------------------- FAQ copy
update public.faq_articles
set body_rw = $t$Inzira igufasha kwandika ubusabe bwawe kuri Irembo ukoresheje uburyo bwikora. Wishyura amafaranga yemewe ya Irembo kuri Irembo; Inzira ifata amafaranga y'ubufasha gusa. Uzuza amakuru yawe (harimo nimero y'indangamuntu) muri Inzira; uburyo bwikora bukoresha ayo makuru mu kwandika ubusabe kuri Irembo. Nimero y'indangamuntu isibwa byikora iyo ubusabe bwarangiye cyangwa bwanze. Ntukatubwire ijambo ry'ibanga cyangwa OTP ya Irembo, ifoto y'indangamuntu, cyangwa icyemezo cy'urukingo. Ntabwo ari Irembo cyangwa Polisi, kandi ntitwizera umwanya cyangwa gutsinda.$t$,
    body_en = $t$Inzira helps submit your application to Irembo using an automated worker. You pay the official Irembo fee on Irembo; Inzira charges only a service fee. Enter your details (including your National ID number) in Inzira; the automated worker uses them to fill your application on Irembo. Your National ID number is cleared automatically when the request is completed or rejected. Never send an Irembo password or OTP, an ID photo, or a vaccination certificate. Inzira is not Irembo or the Police and cannot guarantee a slot or pass.$t$,
    body_fr = $t$Inzira soumet votre demande sur Irembo grâce à un automate. Vous payez les frais officiels Irembo sur Irembo ; Inzira facture uniquement des frais de service. Saisissez vos informations (y compris votre numéro de carte d'identité) dans Inzira ; l'automate les utilise pour remplir votre demande sur Irembo. Votre numéro de carte d'identité est effacé automatiquement lorsque la demande est terminée ou refusée. N'envoyez jamais de mot de passe ou OTP Irembo, de photo de carte d'identité ni de certificat de vaccination. Inzira n'est ni Irembo ni la Police et ne garantit ni place ni réussite.$t$,
    updated_at = now()
where title_en = 'Does Inzira help me register for the test on Irembo?';

commit;

select code, official_fee_rwf, service_fee_rwf, adapter_mode, status
from public.irembo_services
order by sort_order;
