# Phase 1 — school data foundation

Date: 2026-12-03 · App release Phase 1 · Content `0.27.0-pilot` · SW `v43`

**Status:** implemented locally, verified, **not applied to production and not
deployed**. The migration runs in a rolled-back transaction in the test suite.

## 1. Scope

- School records, owner/instructor memberships, school payments, reviews.
- Admin-only writes through security-definer RPCs.
- Admin **Schools** tab: list, detail, create/edit school, add/revoke staff,
  record/decide payments, create/moderate reviews.
- Payment approval updates `schools.seats`/`expires_at`/`status` as
  administrative metadata only. No seat enforcement.
- No learner memberships, no school login, no dashboard, no join flow.

## 2. Database

Migration: `supabase/migrations/2026-12-03-phase1-school-foundation.sql`
Rollback: `supabase/migrations/2026-12-03-phase1-school-foundation.rollback.sql`

Tables: `schools`, `school_members`, `school_payments`, `school_reviews`.
Seed: `INZIRA2026`, `KIGALI01` (idempotent; does not change
`redeem_school_code()` or `get_entitlement()`).

Membership role check is `('owner','instructor')` in Phase 1; Phase 3 adds
`learner` together with join/seat enforcement.

## 3. Access control

- Read-only exposure to `authenticated`; explicit `revoke all` from `public`,
  `anon` and `authenticated` before `grant select`. This is required because
  the schema's default privileges grant writes on new tables.
- RLS select policies:
  - `schools_select_member` — admin or active school member
  - `school_members_select` — admin, own row, or own-school staff
  - `school_payments_select` — admin or own-school staff
  - `school_reviews_select_public` / `school_reviews_select_school`
- No insert/update/delete policies for `authenticated`.
- Helper functions `is_school_member(uuid)` / `is_school_staff(uuid)` are
  security definer to avoid RLS recursion.
- All writes are admin RPCs that check `public.is_admin()`.

## 4. Admin RPCs

`admin_schools()`, `admin_school_detail(uuid)`, `admin_create_school(...)`,
`admin_update_school(...)`, `admin_upsert_school_member(...)`,
`admin_revoke_school_member(uuid)`, `admin_create_school_payment(...)`,
`admin_decide_school_payment(...)`, `admin_create_school_review(...)`,
`admin_decide_school_review(...)`.

The last-active-owner guard prevents demoting or revoking the only owner.

## 5. Admin UI

- New **Amashuri / Schools / Écoles** tab with a pending-school-payment badge.
- List with KPIs, search, create form, CSV export.
- Detail with:
  - School profile: name, contacts, status, seats, expiry, notes; code is shown
    read-only with a bridge note (changing the code does not change access in
    Phase 1).
  - Staff: list, add owner/instructor, revoke.
  - School payments: list, record, approve/reject, CSV.
  - Reviews: list, create, publish/hide, CSV.
- `sync.js` wrappers for all admin school RPCs.

## 6. Verification (transaction rolled back)

`tools/phase1_school_tests.py`:

```
26 passed, 0 failed
```

Covers seeded rows; learner cannot read or write any school table (42501);
admin reads and runs all RPCs; payment approval metadata; school detail;
staff cross-school isolation; `get_entitlement()` and `redeem_school_code()`
unchanged; individual payment approval unchanged; **production unchanged after
rollback**; rollback file applies cleanly.

Regression: `phase0` 14/14, `phase0.5` 6/6.

UI: fixture-rendered Schools tab (list/detail/forms/actions), no console
errors, no horizontal overflow at 390/800/1280 px.

## 7. Rollback

Run `2026-12-03-phase1-school-foundation.rollback.sql` (drops policies, helpers,
RPCs, trigger and the four tables). Export school data first if it must be kept.
Nothing in `profiles`, `payments`, `progress`, entitlement or content is
affected.

## 8. Not in this phase

School login/dashboard, `join_school`, seat enforcement, learner memberships,
school-owner review submission (Phase 2), licence renewal automation.
