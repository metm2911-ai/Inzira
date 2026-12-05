# Phase 4 — School Console redesign (progress report)

Date: 2026-12-05 · SW `inzira-v52`
Scope: `INZIRA_SCREEN_SPECIFICATIONS.md` Part C (school), presentation only.
Status: **complete.**

## 1. What was inspected / changed
- Read the whole school surface (shell, overview, roster, requests, payments,
  reviews, join/consent, learner view) against Part C.
- Closed the two real gaps in §41/§43:
  - **Roster search** — filter verified+consented learners by name, with a
    no-results state.
  - **Learner detail** — tapping a roster row opens a detail view with the
    consented indicators plus an explicit **reporting-period note** ("all time;
    unverified / self-reported") and a **supportive** note ("support the learner,
    not rank them"). No ranking or shaming.

## 2. Files / components affected
- `app.js`: `renderSchoolRoster` split into list + detail; roster rows are now
  buttons (`data-act="school-roster-open/back"`); search wired in
  `renderSchoolStaff`; `schoolLearnerId`/`schoolRosterQuery` state; reset on tab
  switch; i18n (`schoolSearchLearners`, `schoolNoMatch`, `schoolLearnerPeriod`,
  `schoolLearnerSupport`).
- `theme-v2.css`: `.roster-row` (accessible button row + focus ring).

## 3. Existing functionality preserved
All school RPCs and the consent model are untouched. Roster still shows only
**verified + consented** learners; withdrawing consent removes a learner
immediately (server-enforced). Payments/reviews remain owner-only; requests
approve/revoke unchanged.

## 4. Verified already-compliant (Part C)
- **§39 shell/roles**: owner/instructor nav; role chip. No invented roles.
- **§40 Overview**: real counts (seats, attributed/active, verified), pending
  payment surfaced for owners, unverified-data notice.
- **§42 Requests**: pending list + approve/revoke (owner), consequence notes.
- **§44 Payments**: read-only owner view with statuses.
- **§46 Reviews**: owner submit; admin moderates.
- **§47 Join/consent**: explicit consent, "what your school sees" transparency.
- **Cross-school isolation and consent** enforced in the database (Phase 3 RLS +
  `can_school_view_user`), not just the UI.

## 5. Database / API / provider changes
None.

## 6. Tests run and results
- `node --check` clean; i18n completeness clean.
- School fixture (fresh origin): roster shows 2 rows + search; `bob` → 1 visible;
  nonsense → 0 + empty state; opening a row shows "Alice U." with the period and
  support notes and a back control; all 5 staff tabs present; **no JS errors**.
- DB suites unaffected; last run all green (14/6/25/17/24/9), including
  cross-school isolation and consent tests.

## 7. Known issues / blockers
- **§45 school staff self-service** (invite/remove/change roles by the school
  itself) is **admin-only today**; building it needs new authorisation and audit
  and is a product decision.
- **§48 school notifications & certificates** are **Phase 5** (need the
  notification/certificate backends).

## 8. Next phase
Phase 5 — new features (dependency order): notifications (in-app), support
inbox, FAQ/help, receipts, renewal management, certificates. OTP and
push/email/SMS stay **blocked** (no provider).
