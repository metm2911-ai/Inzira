-- Phase 5F — downloadable receipts.
--
-- Receipts are generated only from real `payments` rows, scoped to the caller.
-- A receipt carries a stable, non-guessable number derived from the payment id;
-- pending/rejected payments are returned too but clearly marked, and are never
-- presented as paid. No new table is needed.
--
-- Apply with:
--   $env:INZIRA_PG = "postgresql://..."
--   python tools/apply_sql.py supabase/migrations/2026-12-05-phase5f-receipts.sql

create or replace function public.my_receipts()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', p.id,
      'receiptNo', 'INZ-' || upper(substr(replace(p.id::text, '-', ''), 1, 12)),
      'amount', p.amount,
      'currency', 'RWF',
      'plan', p.plan,
      'method', 'momo',
      'ref', p.ref,
      'txn', p.txn,
      'status', p.status,
      'createdAt', p.created_at,
      'reviewedAt', p.reviewed_at
    ) order by p.created_at desc)
    from public.payments p
    where p.user_id = uid
  ), '[]'::jsonb);
end $$;
revoke all on function public.my_receipts() from public;
grant execute on function public.my_receipts() to authenticated;

-- ---------------------------------------------------------------- checks
select 'function' as object, proname as name from pg_proc
where pronamespace = 'public'::regnamespace and proname = 'my_receipts';