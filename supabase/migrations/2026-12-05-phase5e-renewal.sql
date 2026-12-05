-- Phase 5E — renewal management.
--
-- Access already locks automatically server-side when the paid period ends
-- (get_entitlement returns full=false). This adds the *warning before* it locks:
-- renewal_notice() creates a single in-app notification when a paid plan is
-- within 3 days of expiry, and another when it has ended. Idempotent per expiry
-- date via a partial unique index on the notification marker.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-05-phase5e-renewal.sql

create unique index if not exists notifications_renewal_uniq
  on public.notifications (user_id, link)
  where link like 'renewal:%';

create or replace function public.renewal_notice()
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  dl int;
  marker text;
  notice text := null;
  v public.notifications;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into p from public.profiles where id = uid;
  if not found then return jsonb_build_object('ok', true, 'notice', null); end if;
  if p.plan is distinct from 'full' or p.plan_expires is null then
    return jsonb_build_object('ok', true, 'notice', null);
  end if;

  dl := ceil(extract(epoch from (p.plan_expires - now())) / 86400.0)::int;
  if p.plan_expires <= now() then
    notice := 'ended';
    marker := 'renewal:ended:' || to_char(p.plan_expires, 'YYYY-MM-DD');
  elsif dl <= 3 then
    notice := 'ending';
    marker := 'renewal:ending:' || to_char(p.plan_expires, 'YYYY-MM-DD');
  else
    return jsonb_build_object('ok', true, 'notice', null, 'daysLeft', dl);
  end if;

  if exists (select 1 from public.notifications n where n.user_id = uid and n.link = marker) then
    return jsonb_build_object('ok', true, 'notice', notice, 'daysLeft', dl, 'already', true);
  end if;

  insert into public.notifications
    (user_id, category, title_rw, title_en, title_fr, body_rw, body_en, body_fr, link)
  values
    (uid, 'payments',
     case when notice = 'ended' then $t$Uruhushya rwawe rwarangiye$t$ else $t$Uruhushya rurarenga vuba$t$ end,
     case when notice = 'ended' then $t$Your plan has ended$t$ else $t$Your plan is ending soon$t$ end,
     case when notice = 'ended' then $t$Votre formule a expiré$t$ else $t$Votre formule expire bientôt$t$ end,
     case when notice = 'ended' then $t$Ongera wishyure kugira ngo ukomeze gukoresha Inzira.$t$
          else $t$Ongera wishyure mbere y'uko uruhushya rurangira kugira ngo utakaza access.$t$ end,
     case when notice = 'ended' then $t$Renew to keep using Inzira.$t$
          else $t$Renew before it ends so you keep access.$t$ end,
     case when notice = 'ended' then $t$Renouvelez pour continuer à utiliser Inzira.$t$
          else $t$Renouvelez avant expiration pour garder l'accès.$t$ end,
     marker)
  on conflict do nothing
  returning * into v;

  return jsonb_build_object('ok', true, 'notice', notice, 'daysLeft', dl,
                            'created', v.id is not null, 'id', v.id);
end $$;
revoke all on function public.renewal_notice() from public;
grant execute on function public.renewal_notice() to authenticated;

-- ---------------------------------------------------------------- checks
select 'function' as object, proname as name from pg_proc
where pronamespace = 'public'::regnamespace and proname = 'renewal_notice'
union all
select 'index', indexname from pg_indexes
where schemaname = 'public' and indexname = 'notifications_renewal_uniq'
order by 1, 2;