-- Rollback for Phase 11: restores the Phase 10 admin-manual request model.
-- Drops the service catalog, automation jobs, worker RPCs and extra request
-- columns. Existing requests would lose service/automation fields; take a
-- backup before using this rollback in an emergency.

begin;

drop function if exists public.worker_update_irembo_job(uuid, text, text, text, text, jsonb, text, text);
drop function if exists public.worker_claim_irembo_job(text);
drop function if exists public.admin_requeue_irembo_job(uuid);

drop table if exists public.irembo_jobs;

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
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  if p_status not in ('in_progress', 'completed', 'rejected') then raise exception 'invalid status' using errcode = '22023'; end if;
  select * into req from public.irembo_requests where id = p_id for update;
  if not found then raise exception 'request not found' using errcode = 'P0002'; end if;
  if req.status in ('completed', 'rejected') then raise exception 'request already closed' using errcode = '22023'; end if;
  if p_status = 'in_progress' and req.status <> 'pending' then raise exception 'invalid transition' using errcode = '22023'; end if;
  if p_status = 'completed' and req.status <> 'in_progress' then raise exception 'confirm payment first' using errcode = '22023'; end if;
  if p_status = 'rejected' and note is null then raise exception 'note required for rejection' using errcode = '22023'; end if;
  update public.irembo_requests
     set status = p_status,
         admin_note = coalesce(note, admin_note),
         national_id = case when p_status in ('completed', 'rejected') then null else national_id end,
         reviewed_at = now(),
         reviewed_by = auth.uid(),
         updated_at = now()
   where id = p_id;
end $$;

revoke all on function public.admin_decide_irembo_request(uuid, text, text) from public;
revoke all on function public.admin_decide_irembo_request(uuid, text, text) from anon;
grant execute on function public.admin_decide_irembo_request(uuid, text, text) to authenticated;

drop trigger if exists irembo_requests_apply_service_trg on public.irembo_requests;
drop function if exists public.irembo_requests_apply_service();

drop policy if exists irembo_requests_insert_own on public.irembo_requests;

alter table public.irembo_requests drop constraint if exists irembo_requests_service_fk;
alter table public.irembo_requests drop column if exists service_code;
alter table public.irembo_requests drop column if exists official_fee_rwf;
alter table public.irembo_requests drop column if exists adapter_mode;
alter table public.irembo_requests drop column if exists integration_ref;
alter table public.irembo_requests drop column if exists integration_payload;
alter table public.irembo_requests drop column if exists last_synced_at;

alter table public.irembo_requests drop constraint if exists irembo_requests_amount_positive;
alter table public.irembo_requests drop constraint if exists irembo_requests_amount_check;
update public.irembo_requests set amount = 1000 where amount <> 1000;
alter table public.irembo_requests
  add constraint irembo_requests_amount_check check (amount = 1000);

alter table public.irembo_requests drop constraint if exists irembo_requests_national_id_fmt;
alter table public.irembo_requests
  add constraint irembo_requests_national_id_fmt
  check (national_id is null or national_id ~ '^[0-9]{10,20}$');

drop policy if exists irembo_requests_insert_own on public.irembo_requests;
create policy irembo_requests_insert_own on public.irembo_requests
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending'
    and reviewed_at is null
    and reviewed_by is null
    and admin_note is null
    and amount = 1000
    and national_id is not null
    and national_id ~ '^[0-9]{10,20}$'
  );

drop policy if exists irembo_services_select_all on public.irembo_services;
drop table if exists public.irembo_services;

update public.faq_articles
set body_rw = $t$Inzira igufasha gutegura no kohereza ubusabe bwo kwiyandikisha ikizamini cya provisoire; admin wa Inzira akoresha amakuru wanditse (harimo nimero y'indangamuntu) kukwandikisha kuri Irembo. Irembo izohereza ubutumwa bwo kwishyura 5,000 Frw kuri telefone yawe. Inzira ifata 1,000 Frw y'ubufasha gusa; ntabwo ari Irembo cyangwa Polisi, kandi ntitwizera umwanya cyangwa gutsinda. Ntukatubwire ijambo ry'ibanga cyangwa OTP ya Irembo, ifoto y'indangamuntu, cyangwa icyemezo cy'urukingo; nimero y'indangamuntu isibwa nyuma yo kurangiza cyangwa kwanga ubusabe.$t$,
    body_en = $t$Inzira helps prepare and submit your provisional driving test registration request; an Inzira admin uses the details you enter (including your National ID number) to register you on Irembo. Irembo then sends a payment prompt for RWF 5,000 to your phone. Inzira charges only a RWF 1,000 service fee; it is not Irembo or the Police and cannot guarantee a slot or pass. Never send your Irembo password or OTP, an ID photo, or a vaccination certificate; the National ID number is cleared when the request is completed or rejected.$t$,
    body_fr = $t$Inzira vous aide à préparer et envoyer votre demande d'inscription à l'examen théorique provisoire ; un admin Inzira utilise les informations saisies (y compris votre numéro de carte d'identité) pour vous inscrire sur Irembo. Irembo envoie ensuite une invite de paiement de 5 000 RWF sur votre téléphone. Inzira facture seulement 1 000 RWF de frais de service ; elle n'est ni Irembo ni la Police et ne garantit ni place ni réussite. N'envoyez jamais votre mot de passe ou OTP Irembo, une photo de carte d'identité ou un certificat de vaccination ; le numéro de carte d'identité est effacé lorsque la demande est terminée ou refusée.$t$,
    updated_at = now()
where title_en = 'Does Inzira help me register for the test on Irembo?';

commit;
