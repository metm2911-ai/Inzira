-- Admin console: the administrator needs to read the learner directory.
--
-- Additive and admin-only. Learners keep profiles_select_own; this policy only
-- widens SELECT for a row whose caller has role = 'admin' (public.is_admin()).
--
-- Revert:
--   drop policy if exists profiles_select_admin on public.profiles;

drop policy if exists profiles_select_admin on public.profiles;
create policy profiles_select_admin on public.profiles
  for select
  using (public.is_admin());

-- The console sorts learners by signup date.
create index if not exists profiles_created_at_idx on public.profiles (created_at desc);