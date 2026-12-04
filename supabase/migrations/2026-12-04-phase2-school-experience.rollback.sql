-- Rollback for Phase 2 school experience.
--
-- Drops the Phase 2 RPCs and the monthly review-format constraint.
-- It does not touch Phase 1 tables, data, profiles, payments, entitlement or
-- content.

drop function if exists public.school_submit_review(int, text, boolean, text);
drop function if exists public.school_payments_mine();
drop function if exists public.school_overview();
drop function if exists public.school_me();
drop function if exists public.small_count(int);
drop function if exists public.is_school_owner(uuid);

alter table public.school_reviews drop constraint if exists school_reviews_period_format;