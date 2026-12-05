-- Phase 5C — FAQ / help centre.
--
-- Learner-facing help articles with category, three languages, draft/published
-- state. Read-only for learners (published only); all writes go through
-- admin-only security-definer RPCs. Seeded with product-mechanics answers only
-- (no legal claims); admins can edit or unpublish anything.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-05-phase5c-faq.sql

create table if not exists public.faq_articles (
  id          uuid primary key default gen_random_uuid(),
  category    text not null default 'general'
              check (category in ('general','learning','exams','payments','account','schools')),
  title_rw    text not null,
  title_en    text,
  title_fr    text,
  body_rw     text not null,
  body_en     text,
  body_fr     text,
  status      text not null default 'draft' check (status in ('draft','published')),
  sort        int  not null default 0,
  updated_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists faq_articles_status_idx on public.faq_articles (status, category, sort);

alter table public.faq_articles enable row level security;
revoke all on public.faq_articles from public;
revoke all on public.faq_articles from anon;
revoke all on public.faq_articles from authenticated;
grant select on public.faq_articles to authenticated;

drop policy if exists faq_select_published on public.faq_articles;
create policy faq_select_published on public.faq_articles
  for select to authenticated using (status = 'published');
drop policy if exists faq_select_admin on public.faq_articles;
create policy faq_select_admin on public.faq_articles
  for select to authenticated using (public.is_admin());

-- Learner list: published only, shaped for the three languages.
create or replace function public.faq_list()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', a.id, 'category', a.category, 'sort', a.sort,
    'title', jsonb_build_object('rw', a.title_rw,
      'en', coalesce(a.title_en, a.title_rw), 'fr', coalesce(a.title_fr, a.title_rw)),
    'body', jsonb_build_object('rw', a.body_rw,
      'en', coalesce(a.body_en, a.body_rw), 'fr', coalesce(a.body_fr, a.body_rw))
  ) order by a.sort, a.created_at), '[]'::jsonb)
  from public.faq_articles a
  where a.status = 'published';
$$;
revoke all on function public.faq_list() from public;
grant execute on function public.faq_list() to authenticated;

create or replace function public.admin_faq_list()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(to_jsonb(a) order by a.category, a.sort, a.created_at)
    from public.faq_articles a), '[]'::jsonb);
end $$;
revoke all on function public.admin_faq_list() from public;
grant execute on function public.admin_faq_list() to authenticated;

create or replace function public.admin_faq_save(
  p_id uuid default null,
  p_category text default 'general',
  p_title_rw text default null,
  p_title_en text default null,
  p_title_fr text default null,
  p_body_rw text default null,
  p_body_en text default null,
  p_body_fr text default null,
  p_status text default 'draft',
  p_sort int default 0
)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v public.faq_articles;
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  if p_category not in ('general','learning','exams','payments','account','schools') then
    raise exception 'invalid category' using errcode = '22023';
  end if;
  if p_status not in ('draft','published') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  if coalesce(trim(p_title_rw), '') = '' or coalesce(trim(p_body_rw), '') = '' then
    raise exception 'Rwandan title and body are required' using errcode = '22023';
  end if;

  if p_id is null then
    insert into public.faq_articles
      (category, title_rw, title_en, title_fr, body_rw, body_en, body_fr, status, sort, updated_by)
    values
      (p_category, trim(p_title_rw), p_title_en, p_title_fr, trim(p_body_rw), p_body_en, p_body_fr,
       p_status, coalesce(p_sort, 0), auth.uid())
    returning * into v;
  else
    update public.faq_articles set
      category = p_category, title_rw = trim(p_title_rw), title_en = p_title_en, title_fr = p_title_fr,
      body_rw = trim(p_body_rw), body_en = p_body_en, body_fr = p_body_fr,
      status = p_status, sort = coalesce(p_sort, 0), updated_by = auth.uid(), updated_at = now()
     where id = p_id returning * into v;
    if not found then raise exception 'article not found' using errcode = 'P0002'; end if;
  end if;
  return to_jsonb(v);
end $$;
revoke all on function public.admin_faq_save(uuid,text,text,text,text,text,text,text,text,int) from public;
grant execute on function public.admin_faq_save(uuid,text,text,text,text,text,text,text,text,int) to authenticated;

create or replace function public.admin_faq_delete(p_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'; end if;
  delete from public.faq_articles where id = p_id;
  if not found then raise exception 'article not found' using errcode = 'P0002'; end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_faq_delete(uuid) from public;
grant execute on function public.admin_faq_delete(uuid) to authenticated;

-- Seed once, only if the table is empty. Product mechanics only.
insert into public.faq_articles
  (category, title_rw, title_en, title_fr, body_rw, body_en, body_fr, status, sort)
select * from (values
  ('learning',
   $t$Inzira ikora nta internet?$t$,
   $t$Does Inzira work without internet?$t$,
   $t$Inzira fonctionne-t-elle sans internet ?$t$,
   $t$Yego. Inzira ikora nta internet: amasomo, ibibazo n'ibyapa ubona kubitswe kuri telefone. Ibiri mu buntu bucyuye kwemezwa bikururwa rimwe, hanyuma bikore nta internet kugeza igihe birangiye.$t$,
   $t$Yes. The app is offline-first: the lessons, questions and signs you have access to are stored on the device. Premium content downloads once after your access is confirmed, then works offline until it expires.$t$,
   $t$Oui. L'application fonctionne hors ligne : les leçons, questions et panneaux auxquels vous avez accès sont stockés sur l'appareil. Le contenu premium se télécharge une fois après confirmation, puis fonctionne hors ligne jusqu'à expiration.$t$,
   'published', 10),
  ('payments',
   $t$Nishyura nte gahunda?$t$,
   $t$How do I pay for a plan?$t$,
   $t$Comment payer une formule ?$t$,
   $t$Hitamo gahunda, ohereza amafaranga ku nimero ya MTN MoMo igaragara ku rupapuro (0781147055, *182*8*1*857391#), hanyuma wandike nimero y'ubwishyu (FT Id). Umuyobozi agenzura ubwishyu akwugururira gahunda. Bika nimero y'iyemezo igaragara ku rupapuro.$t$,
   $t$Choose a plan, send the exact amount to the MTN MoMo number shown on the payment screen (0781147055, *182*8*1*857391#), then enter your FT transaction id. An administrator verifies the payment and unlocks your plan. Keep the reference shown on the screen.$t$,
   $t$Choisissez une formule, envoyez le montant exact au numéro MTN MoMo affiché (0781147055, *182*8*1*857391#), puis saisissez l'identifiant de transaction FT. Un administrateur vérifie le paiement et active votre formule. Conservez la référence affichée.$t$,
   'published', 20),
  ('account',
   $t$Nahindura nte ijambo ry'ibanga?$t$,
   $t$How do I reset my password?$t$,
   $t$Comment réinitialiser mon mot de passe ?$t$,
   $t$Ku rupapuro rwo kwinjira hitamo "Wibagiwe ijambo ry'ibanga?" wandike imeyili yawe. Uzahabwa umurongo wo guhindura; uwufungure ushyire ijambo ry'ibanga rishya. Konti zo kuri internet zikoresha imeyili.$t$,
   $t$On the sign-in screen choose "Forgot your password?" and enter your email. You will receive a reset link; open it and set a new password. Online accounts use email, so sign up with an email address.$t$,
   $t$Sur l'écran de connexion, choisissez « Mot de passe oublié ? » et saisissez votre e-mail. Vous recevrez un lien de réinitialisation ; ouvrez-le et définissez un nouveau mot de passe. Les comptes en ligne utilisent l'e-mail.$t$,
   'published', 30),
  ('schools',
   $t$Ninjira nte mu ishuri ryanjye?$t$,
   $t$How do I join my school?$t$,
   $t$Comment rejoindre mon école ?$t$,
   $t$Fungura Ishuri, wandike kode y'ishuri yawe, wohereze ubusabe. Nyir'ishuri arawemeza. Nyuma yo kwemezwa, wowe uhitamo niba ishuri ribona amanota yawe; ushobora gukuraho uburenganzira igihe icyo ari cyo.$t$,
   $t$Open Ishuri, enter the school code from your school, and send the request. A school owner approves it. After approval you choose whether the school can see your scores; you can withdraw that permission at any time.$t$,
   $t$Ouvrez Ishuri, saisissez le code de votre école et envoyez la demande. Le propriétaire l'approuve. Après approbation, vous choisissez si l'école peut voir vos scores ; vous pouvez retirer cette autorisation à tout moment.$t$,
   'published', 40),
  ('exams',
   $t$Ikizamini cy'igerageza ni iki?$t$,
   $t$What is the practice mock exam?$t$,
   $t$Qu'est-ce que l'examen blanc ?$t$,
   $t$Ibizamini by'igerageza ni imyitozo: ibibazo 20 mu minota 20, kandi 12 kuri 20 ni ipasi y'imyitozo. Ni imyitozo gusa, ntabwo ari ikizamini cyemewe n'igihugu. Ikizamini cyemewe gifungurwa ukoresheje Irembo.$t$,
   $t$The mocks are practice: 20 questions in 20 minutes, and 12 correct out of 20 is the pass mark used for practice feedback. They are rehearsal only and are not the official national exam. The official exam is booked separately through Irembo.$t$,
   $t$Les examens blancs sont un entraînement : 20 questions en 20 minutes, et 12 bonnes réponses sur 20 est la note de réussite d'entraînement. Ce n'est qu'un entraînement, pas l'examen national officiel. L'examen officiel se réserve séparément via Irembo.$t$,
   'published', 50)
) as v(category, title_rw, title_en, title_fr, body_rw, body_en, body_fr, status, sort)
where not exists (select 1 from public.faq_articles);

-- ---------------------------------------------------------------- checks
select 'table' as object, 'faq_articles' as name
union all
select 'function', proname from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in ('faq_list','admin_faq_list','admin_faq_save','admin_faq_delete')
order by 1, 2;