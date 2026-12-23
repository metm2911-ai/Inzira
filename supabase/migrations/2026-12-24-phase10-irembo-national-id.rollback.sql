-- Rollback for Phase 10: removes national_id collection and restores the
-- Phase 9 RPC/policy and FAQ wording. Any stored National ID values are lost
-- by dropping the column (expected for a rollback).
begin;

alter table public.irembo_requests drop constraint if exists irembo_requests_national_id_fmt;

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
  );

alter table public.irembo_requests drop column if exists national_id;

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
     set status = p_status, admin_note = coalesce(note, admin_note), reviewed_at = now(), reviewed_by = auth.uid(), updated_at = now()
   where id = p_id;
end $$;
revoke all on function public.admin_decide_irembo_request(uuid, text, text) from public;
revoke all on function public.admin_decide_irembo_request(uuid, text, text) from anon;
grant execute on function public.admin_decide_irembo_request(uuid, text, text) to authenticated;

update public.faq_articles
set body_rw = $t$Inzira igufasha gutegura amakuru yawe yo kwiyandikisha ikizamini cya provisoire, ariko ntukatubwire nimero y'indangamuntu, ijambo ry'ibanga cyangwa OTP ya Irembo, cyangwa icyemezo cy'urukingo. Wishyura 5,000 Frw kuri Irembo; Inzira ifata 1,000 Frw y'ubufasha gusa. Ntabwo ari Irembo cyangwa Polisi, kandi ntitwizera umwanya cyangwa gutsinda.$t$,
    body_en = $t$Inzira helps you prepare your details for provisional driving test registration, but never send us your National ID, Irembo password or OTP, or vaccination certificate. You pay RWF 5,000 on Irembo; Inzira charges only a RWF 1,000 service fee. Inzira is not Irembo or the Police and cannot guarantee a slot or pass.$t$,
    body_fr = $t$Inzira vous aide à préparer vos informations pour l'inscription à l'examen théorique provisoire, mais ne nous envoyez jamais votre carte d'identité, mot de passe ou OTP Irembo, ni certificat de vaccination. Vous payez 5 000 RWF sur Irembo ; Inzira facture seulement 1 000 RWF de frais de service. Inzira n'est ni Irembo ni la Police et ne garantit ni place ni réussite.$t$,
    updated_at = now()
where title_en = 'Does Inzira help me register for the test on Irembo?';

commit;
