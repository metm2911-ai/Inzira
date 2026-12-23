# Phase 2 — school staff experience (school-level only)

> **Historical design record (superseded 2026-12-23):** the optional-consent
> model described below was replaced by Phase 7e - approved school-seat
> learners are automatically visible to their school while the seat is active,
> and there is no learner consent toggle. See
> [`33-school-seat-visibility.md`](33-school-seat-visibility.md). The consent
> wording in this document is kept only as Phase 2 history.

Date: 2026-12-04 · Content `0.27.0-pilot` · SW `v44`

**Status:** implemented locally and verified; **not applied to production and
not deployed**.

## 1. Scope

School owners and instructors can enter **Ishuri** from the sidebar (desktop)
or a Home card (mobile) and see school-level information only:

- school profile and licence status/dates
- seats allocated
- unverified attributed/active counts with small-count suppression
- owner: school payment history (read-only) and monthly review submission
- instructor: same overview and licence, no payments, no review

No learner names, no learner progress, no roster, no student detail, no learner
reports, no learner CSV. Those move to Phase 3 behind verified membership and
consent.

## 2. Data access

- `school_me()` returns the caller’s active owner/instructor membership.
- `school_overview()` returns only school-level fields and counts. It never
  returns a learner row, name, phone or per-learner progress.
- Counts are derived from `profiles.school_code` and `progress.updated_at`;
  they are labelled **unverified**.
- Small-count suppression: `0` → 0, `1–4` → `fewer_than_5`, `5+` → number.
  The `small_count()` helper is internal and not granted to clients.
- `school_payments_mine()` is owner-only and read-only.
- `school_submit_review()` is owner-only, one review per `YYYY-MM` month,
  status pending.
- Learner users receive `school_me() = null`; the Ishuri entry is hidden and
  the RPCs reject them.

## 3. Files

- Migration: `supabase/migrations/2026-12-04-phase2-school-experience.sql`
- Rollback: `2026-12-04-phase2-school-experience.rollback.sql`
- RPC wrappers: `sync.js` (`schoolMe`, `schoolOverview`,
  `schoolPaymentsMine`, `schoolSubmitReview`)
- UI: `app.js` (`renderSchool`, overview/payments/review), Home card,
  hidden sidebar `#schoolNav`, i18n RW/EN/FR
- Tests: `tools/phase2_school_tests.py`
- SW `v44`

## 4. Review period

Monthly `YYYY-MM` (e.g. `2026-12`), one per school per month. The Phase 1 admin
review form placeholder was updated to `2026-12` and the database now enforces
the format.

## 5. Readiness bands (Phase 3 preview)

All progress indicators are **unverified (learner-synced)**. Ordered bands:

| Band | Condition |
|---|---|
| No data | `mocks = 0` |
| At risk | `mocks ≥ 1` and `avg < 60%` |
| Insufficient evidence | `mocks = 1–2` and `avg ≥ 60%` |
| Borderline | `mocks ≥ 3` and (`60% ≤ avg < 70%`, or `avg ≥ 70%` with a weak topic below 50% where the topic has at least 5 answers) |
| Ready | `mocks ≥ 3`, `avg ≥ 70%`, no weak topic |

These are not shown in Phase 2.

## 6. Verification

`tools/phase2_school_tests.py` (Phase 1 + Phase 2 migrations run in a
rolled-back transaction):

```
17 passed, 0 failed
```

Covered: owner/instructor `school_me`; no learner rows in `school_overview`;
small-count suppression; unverified flag; owner payments; owner monthly review;
duplicate month rejected; instructor denied payments/review; non-staff denied;
invalid period rejected.

UI fixtures (local origin only; live origin untouched): owner/instructor/learner
entry visibility; owner tabs; instructor tabs; review submit; no learner data;
no console errors; no overflow at 390/1280 px.

## 7. Rollback

`2026-12-04-phase2-school-experience.rollback.sql` drops the Phase 2 functions
and the review-period constraint. It does not touch Phase 1 tables, profiles,
payments, entitlement or content.

## 8. Phase 3 gate

Before any learner name/progress is exposed, Phase 3 must add verified learner
membership (seat + `verified_at`), learner consent (`consent_at`,
`consent_version`), a “what the school sees” view, immediate removal on consent
revocation, and k-anonymity for aggregates.