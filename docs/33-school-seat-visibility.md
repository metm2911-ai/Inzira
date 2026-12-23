# Phase 7e — mandatory school-seat visibility

Date: 2026-12-23 · SW `inzira-v77`

**Status:** Phase 7e implemented locally; follow-up review fixes + licence-pause migration 7f are in `34-school-review-fixes.md`.

## 1. Agreed model

- A school buys seats; a learner who joins through the school and is approved
  by the owner is using Inzira **under that school**.
- There is **no learner consent step and no “share my results” toggle**. Once
  the owner approves the request, the school owner and instructors automatically
  see the agreed learning information while the seat is active.
- Learners without an active approved school seat are not visible to any school.
- The join screen explains clearly what school staff will see; it is
  informational, not a permission checkbox.
- Owner approval is still required. Approval (`verified_at`) starts the
  visibility period.
- Leaving (`leave_school_seat`) or being removed (owner `school_revoke_learner`
  / `school_decline_request`) ends school access immediately, frees the seat and
  clears `last_seen_at`. Rejoining requires a new request + approval and starts a
  new visibility period.
- Existing owner + instructor read-only roster access model is retained (owner
  alone approves/declines/removes; both see the roster).

## 2. What the school sees

Only for active, approved school-seat learners, and only from the current
approval date onward:

- display name (from profile; falls back to `Umunyeshuri`),
- seat number,
- mock scores: number of mocks, best score, average score,
- weak topics (≥5 answers, <50% accuracy),
- readiness band,
- recent learning activity date via real `last_seen_at` tracking (updated by
  `touch_last_seen()` in the app); a clearly labelled **Last mock** date is used
  only when no real activity timestamp exists.

Never exposed to school staff:

- phone, email, password/auth data, payments or unrelated personal data,
- raw answers / per-question answer rows (`mock_attempt_answers` remains
  own-or-admin only under RLS; `mock_results` has only aggregate topics + score),
- activity from before the seat was approved (including personal use of Inzira),
- anything for learners who are pending, revoked, or not in a school seat.

## 3. Database changes

Migration: `supabase/migrations/2026-12-23-phase7e-school-seat-visibility.sql`
(rollback: `.rollback.sql`). Builds on 7a–7d:

- `can_school_view_user()` and the `mock_results` select policy use active +
  verified + same-school staff (no consent condition).
- Drops `set_consent()`, `consent_at`, `consent_version`, `consent_revoked_at`.
- Adds `leave_school_seat()` (learner leaves active seat; revoked, seat_no and
  last_seen_at cleared).
- `request_school_seat()` has no consent step; revival of a revoked/declined row
  clears verified/seat/last_seen and opens a fresh pending request.
- `school_approve_learner()` locks the school row, only approves pending, sets
  `verified_at = now()` (start of visibility), assigns seat_no, clears
  `last_seen_at`.
- `school_roster()` returns every active verified learner with stats/activity
  scoped to `verified_at`; `school_decline_request()` / `school_revoke_learner()`
  clear `seat_no` and `last_seen_at`.
- `touch_last_seen()` updates active verified learners (no consent condition);
  `my_school_data().schoolSees` always returns the same fields as the roster
  for an active verified seat and null for pending/unseated learners.
- `learner_stats_since(p_user, p_since)` and `learner_activity_summary(...)`
  scope mocks/topics and last-mock fallback to the visibility period.

## 4. Client changes

- Join screen (`Ishuri → join request`): visible “What your school will see”
  block (`schoolJoinSeesTitle` / `schoolJoinSeesBody`) in RW/EN/FR, no checkbox.
  `?school=CODE` links prefill this screen.
- Active seat screen: no consent buttons; always shows “What your school sees”
  (`schoolSeesTitle`) with name, mocks, best, average, readiness, weak topics and
  last activity/last-mock fallback, plus a note and a separate **Leave school
  seat** action with confirmation (`leave_school_seat`).
- Staff roster copy updated to the seat model; roster list/detail shows
  activity with a clearly labelled Last mock fallback. Owner-only remove and
  owner-only decline remain.
- `touchSchoolPresence()` is called after seat activation/refresh (forced when
  the learner becomes active), on sync and foreground/online (throttled 15m).
- Removed obsolete optional-consent/school-code strings and sync wrappers;
  `sync.js` exposes `schoolLeaveSeat()`.

## 5. Privacy wording (RW/EN/FR)

- Join screen: *“After the owner approves your request, your school’s owner and
  instructors will see your display name, seat number, mock scores, weak
  topics, readiness, and recent learning activity — only from the date your
  seat is approved. They will not see your phone, email, password, payments,
  raw answers, or activity from before you joined.”*
- Active seat: *“Only activity from after your seat was approved is shared.
  Leaving or being removed ends the school’s access and frees the seat.”*
- Leave confirmation: seat freed, school loses access, rejoining requires
  submitting a new request and receiving approval, personal free/paid plan stays.
- Staff notes: roster shows only verified school-seat learners; results cover
  activity from after seat approval; no phone numbers.

## 6. Tests

Scratch DB harness: `tools/school_test_harness.py` (isolated temporary DB from
`INZIRA_PG`, dropped after; production not written).

| Test | Result |
|---|---|
| `tools/phase7e_school_seat_visibility_tests.py` (7a–7e) | **40 passed, 0 failed** |
| `tools/phase7a_seat_lock_tests.py` | 9 passed, 0 failed |
| `tools/phase7b_revoke_decline_tests.py` | 26 passed, 0 failed |
| `tools/phase7c_retire_bridge_tests.py` | 16 passed, 0 failed |
| `tools/phase7d_activity_transparency_tests.py` (historical optional-consent step) | 20 passed, 0 failed |
| `tools/test_school_ui.js` | 25 passed, 0 failed |
| `tools/test_option_shuffle.js` | 201,623 checks passed |

7a–7d remain in the migration chain: 7e depends on their seat locking, revoke/
decline cleanup, legacy-code retirement and activity helpers, while replacing
7d’s optional-consent gating with the mandatory seat visibility window.

## 7. Deployment order (after approval)

1. Apply migrations in order: 7a → 7b → 7c → 7d → 7e → 7f (see `34-school-review-fixes.md`).
2. Deploy web app (cache `inzira-v77`).
3. Rebuild/sync Android `www` and APK separately if desired (not done here).

Production pre-check (read-only, 2026-12-23): 0 `profiles.school_code`, 0 active
verified school learners, 0 duplicate active seat numbers, no bridge dependencies.
No production migration has been applied and nothing has been pushed or deployed.
