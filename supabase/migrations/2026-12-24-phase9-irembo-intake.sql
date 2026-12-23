-- Phase 9: manual Irembo provisional-driving-test intake (preparation only).
--
-- Scope: provisional test registration help only (Irembo service IR2.DLT).
-- Inzira does NOT collect a National ID, Irembo password/OTP, or vaccination
-- certificate. The learner pays the official RWF 5,000 fee directly on Irembo.
-- Inzira charges a separate RWF 1,000 manual service fee via MoMo (FT Id kept
-- here for admin verification). Admin confirms payment and sends the learner
-- the steps to complete the registration on Irembo.

begin;

create table if not exists public.irembo_requests (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users(id) on delete cascade,
  ref             text not null unique,
  exam_language   text not null check (exam_language in ('rw', 'en', 'fr')),
  test_mode       text not null check (test_mode in ('computer', 'paper')),
  district        text not null check (char_length(district) between 2 and 80),
  test_center     text check (test_center is null or char_length(test_center) <= 120),
  preferred_date  date not null,
  preferred_time  text check (preferred_time is null or preferred_time in ('any', 'morning', 'afternoon')),
  alt_date        date,
  contact_phone   text not null check (char_length(contact_phone) between 7 and 20),
  contact_email   text check (contact_email is null or char_length(contact_email) <= 160),
  notes           text check (notes is null or char_length(notes) <= 500),
  txn             text not null,
  pay_phone       text not null check (char_length(pay_phone) between 7 and 20),
  amount          integer not null default 1000 check (amount = 1000),
  status          text not null default 'pending' check (status in ('pending', 'in_progress', 'completed', 'rejected')),
  admin_note      text check (admin_note is null or char_length(admin_note) <= 500),
  created_at      timestamptz not null default now(),
  reviewed_at     timestamptz,
  reviewed_by     uuid,
  updated_at      timestamptz not null default now()
);

create index if not exists irembo_requests_status_idx
  on public.irembo_requests (status, created_at desc);
create index if not exists irembo_requests_user_idx
  on public.irembo_requests (user_id, created_at desc);

-- One MoMo FT Id may back only one open request; rejected attempts are exempt
-- so a learner who mistyped and was rejected can resubmit the correct id.
create unique index if not exists irembo_requests_txn_uniq
  on public.irembo_requests (txn)
  where txn is not null and status <> 'rejected';

alter table public.irembo_requests enable row level security;

revoke all on table public.irembo_requests from public;
revoke all on table public.irembo_requests from anon;
revoke all on table public.irembo_requests from authenticated;
grant select, insert on table public.irembo_requests to authenticated;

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

drop policy if exists irembo_requests_select_own on public.irembo_requests;
create policy irembo_requests_select_own on public.irembo_requests
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- Admin-only status transitions. No learner update/delete policy exists.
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
         reviewed_at = now(),
         reviewed_by = auth.uid(),
         updated_at = now()
   where id = p_id;
end $$;

revoke all on function public.admin_decide_irembo_request(uuid, text, text) from public;
revoke all on function public.admin_decide_irembo_request(uuid, text, text) from anon;
grant execute on function public.admin_decide_irembo_request(uuid, text, text) to authenticated;

-- Help article explaining the manual intake and its limits.
insert into public.faq_articles
  (category, title_rw, title_en, title_fr, body_rw, body_en, body_fr, status, sort)
select
  'exams',
  $t$Inzira igufasha nte kwiyandikisha ikizamini kuri Irembo?$t$,
  $t$Does Inzira help me register for the test on Irembo?$t$,
  $t$Inzira m'aide-t-elle à m'inscrire à l'examen sur Irembo ?$t$,
  $t$Inzira igufasha gutegura amakuru yawe yo kwiyandikisha ikizamini cya provisoire, ariko ntukatubwire nimero y'indangamuntu, ijambo ry'ibanga cyangwa OTP ya Irembo, cyangwa icyemezo cy'urukingo. Wishyura 5,000 Frw kuri Irembo; Inzira ifata 1,000 Frw y'ubufasha gusa. Ntabwo ari Irembo cyangwa Polisi, kandi ntitwizera umwanya cyangwa gutsinda.$t$,
  $t$Inzira helps you prepare your details for provisional driving test registration, but never send us your National ID, Irembo password or OTP, or vaccination certificate. You pay RWF 5,000 on Irembo; Inzira charges only a RWF 1,000 service fee. Inzira is not Irembo or the Police and cannot guarantee a slot or pass.$t$,
  $t$Inzira vous aide à préparer vos informations pour l'inscription à l'examen théorique provisoire, mais ne nous envoyez jamais votre carte d'identité, mot de passe ou OTP Irembo, ni certificat de vaccination. Vous payez 5 000 RWF sur Irembo ; Inzira facture seulement 1 000 RWF de frais de service. Inzira n'est ni Irembo ni la Police et ne garantit ni place ni réussite.$t$,
  'published', 55
where not exists (
  select 1 from public.faq_articles
  where title_en = 'Does Inzira help me register for the test on Irembo?'
);

commit;

select column_name, data_type
from information_schema.columns
where table_schema = 'public' and table_name = 'irembo_requests'
order by ordinal_position;
