-- Rollback for Phase 4 analytics.
-- Drops the events table and its functions. No other data is touched.

drop function if exists public.admin_insights(int);
drop function if exists public.record_events(jsonb);
drop function if exists public.metrics_sanitize(jsonb);
drop table if exists public.events;
