# Phase 7 — school workflow fixes (local, not deployed)

> **Historical step (7a–7d) — superseded for consent by Phase 7e:** the optional
> consent wording below describes the 7a–7d change set only. The current local
> model (mandatory visibility for approved school seats, leave-seat action, no
> consent toggle) is in [`33-school-seat-visibility.md`](33-school-seat-visibility.md).

Date: 2026-12-23 · SW `inzira-v76`

**Status:** implemented in the working tree and verified in isolated scratch
databases. **Not committed/deployed to Vercel and not applied to the production
database** — production migrations await owner approval.

## 1. Migrations (apply in this order after approval)

| File | Purpose |
|---|---|
| `supabase/migrations/2026-12-23-phase7a-school-seat-lock.sql` | `school_approve_learner()` locks the school row (`FOR UPDATE`) before counting/assigning seats; only pending requests can be approved; re-checks school active/not expired; unique active-seat index `school_members_active_seat_uniq`. Rollback included. |
| `supabase/migrations/2026-12-23-phase7b-school-revoke-decline.sql` | `school_revoke_learner()` clears consent/seat_no; new `school_decline_request()` (owner/admin) declines pending requests; `request_school_seat()` revives a revoked/declined row cleanly on rejoin. Rollback included. |
| `supabase/migrations/2026-12-23-phase7c-retire-school-bridge.sql` | Removes the hardcoded `school_code_info()` / `redeem_school_code()` bridge from `get_entitlement()` and `get_corrections()`, drops the bridge functions, and removes legacy `profiles.school_code` attributed/active7 counts from `school_overview()`. Rollback included. |
| `supabase/migrations/2026-12-23-phase7d-school-activity-transparency.sql` | Adds `learner_stats_since()` (stats only from mocks at/after `consent_at`), `learner_activity_summary()` (`lastActive` + `lastActiveKind`), `touch_last_seen()` for active verified consented learners, resets `last_seen_at` on consent changes, and updates `school_roster()` / `my_school_data()` so transparency matches roster (including `lastActive`/`lastActiveKind`). Rollback included. |

Production pre-checks (read-only, 2026-12-23): `profiles.school_code` = 0 rows;
active verified learner rows = 0; duplicate active seat numbers = 0; no database
dependencies on the bridge functions other than the functions replaced in 7c.

## 2. Client changes (`app.js`, `sync.js`, `sw.js`)

- Legacy school-code UI removed: Settings “Kode y’ishuri → Fungura”, `redeemSchool()`,
  `redeemSchoolCode` wrapper/export. `?school=CODE` / `?s=CODE` now stores the
  code and opens **Ishuri → join request** with the code prefilled after sign-in.
- `?school=` links remain useful for QR/printed links but go through request + owner approval.
- Admin overview no longer renders legacy attributed/active7 counts; copy explains
  verified/consented roster scope.
- Owner roster detail now has **Kuraho / Remove** (owner only) with confirmation;
  owner Requests now has **Anga / Decline** with confirmation; both call the new
  RPCs and refresh the roster/queue.
- Last activity: `touchSchoolPresence()` calls `touch_last_seen` at most every
  15 minutes (on sync, foreground visibility, online, and immediately after consent
  grant). Roster list/detail and the learner’s “What your school sees” show the
  activity date; when no activity timestamp exists it shows a clearly labelled
  **Last mock / Ikizamini cya nyuma / Dernier examen** fallback.
- Copy updated in RW/EN/FR for roster notes, reporting period (since consent),
  join/consent privacy text, pilot note and admin join-code note.
- `sw.js` cache bumped to `inzira-v76`.

## 3. Tests

Isolated scratch-DB harness: `tools/school_test_harness.py` creates a temporary
database from `INZIRA_PG`, builds the minimal Supabase-like base + real Phase 1–3
migrations, applies the Phase 7 migrations under test, and drops it. Production
is not written.

| Test | Result |
|---|---|
| `tools/phase7a_seat_lock_tests.py` | 9 passed, 0 failed (real two-connection lock test: loser blocks, then gets `no free seat`; no over-allocation) |
| `tools/phase7b_revoke_decline_tests.py` | 26 passed, 0 failed |
| `tools/phase7c_retire_bridge_tests.py` | 16 passed, 0 failed |
| `tools/phase7d_activity_transparency_tests.py` | 20 passed, 0 failed |
| `tools/test_school_ui.js` | 19 passed, 0 failed (static client regression checks) |
| `tools/test_option_shuffle.js` | 201,623 checks passed |
| rollback check (7d→7c→7b→7a) | rollback files applied cleanly in reverse order |

Run DB tests with:

```powershell
$env:INZIRA_PG = "postgresql://.../postgres"
python -X utf8 tools/phase7a_seat_lock_tests.py
python -X utf8 tools/phase7b_revoke_decline_tests.py
python -X utf8 tools/phase7c_retire_bridge_tests.py
python -X utf8 tools/phase7d_activity_transparency_tests.py
node tools/test_school_ui.js
```

## 4. Follow-up: Phase 7e (mandatory seat visibility)

The owner then specified the school-seat model: no optional consent step;
approved school-seat learners are automatically visible to their school's owner
and instructors for learning results from the approval date onward, and a
learner can leave the seat with confirmation. That is implemented locally in
`2026-12-23-phase7e-school-seat-visibility.sql` (plus client updates) and tested
in `tools/phase7e_school_seat_visibility_tests.py` — see
[`33-school-seat-visibility.md`](33-school-seat-visibility.md).

Phase 7d remains in the migration chain for its activity helpers/transparency
shape, but 7e removes the optional-consent columns, `set_consent()` and the
consent-scoped stats window in favour of the seat approval window (`verified_at`).
Apply 7a → 7b → 7c → 7d → 7e in order after approval.
