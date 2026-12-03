-- Rollback for Phase 1 school foundation.
--
-- This removes the four school tables and every Phase 1 function/policy.
-- It does not touch profiles, payments, progress, entitlement or content.
-- Export school data first if it must be kept.

-- Admin RPCs first: they depend on the tables.
drop function if exists public.admin_decide_school_review(uuid, text);
drop function if exists public.admin_create_school_review(uuid, uuid, int, text, boolean, text, text);
drop function if exists public.admin_decide_school_payment(uuid, boolean, text);
drop function if exists public.admin_create_school_payment(uuid, int, int, text, text, text, timestamptz, timestamptz, text);
drop function if exists public.admin_revoke_school_member(uuid);
drop function if exists public.admin_upsert_school_member(uuid, uuid, text, text, int);
drop function if exists public.admin_update_school(uuid, text, text, text, text, int, timestamptz, timestamptz, text);
drop function if exists public.admin_create_school(text, text, uuid, text, text, text, int, timestamptz, timestamptz, text);
drop function if exists public.admin_school_detail(uuid);
drop function if exists public.admin_schools();

-- Policies depend on the helper functions.
drop policy if exists school_reviews_select_school on public.school_reviews;
drop policy if exists school_reviews_select_public on public.school_reviews;
drop policy if exists school_payments_select on public.school_payments;
drop policy if exists school_members_select on public.school_members;
drop policy if exists schools_select_member on public.schools;

drop function if exists public.is_school_staff(uuid);
drop function if exists public.is_school_member(uuid);

drop trigger if exists schools_set_updated_at on public.schools;
drop function if exists public.schools_touch_updated_at();

drop table if exists public.school_reviews;
drop table if exists public.school_payments;
drop table if exists public.school_members;
drop table if exists public.schools;

select 'remaining school tables' as check, count(*)::text as value
from pg_tables where schemaname = 'public'
  and tablename in ('schools','school_members','school_payments','school_reviews');