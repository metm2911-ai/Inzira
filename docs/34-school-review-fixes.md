# Phase 7f — fixes from the production walkthrough review

Date: 2026-12-23 · SW `inzira-v79`

**Status:** implemented and verified; **migration 7f applied to production** and
web deployed (`inzira-v78`, then `inzira-v79` with the Android 1.3.7 landing/APK
update). Live production verification passed for all four fixes. Android 1.3.7
(versionCode 11) built and hosted at `/download/Inzira-1.3.7.apk`.

## 1. Oversized school icons (fixed)

- Added scoped sizing in `theme-v3.css`:
  - `.screen-head .eyebrow .ico { width: 16px; height: 16px; flex: 0 0 auto; }`
  - `.school-join-sees .ico { width: 18px; height: 18px; flex: 0 0 auto; vertical-align: -3px; }`
- Added class `school-join-sees` to the join disclosure panel in `app.js`.
- Verified in browser with a local CSS check: header icon 16×16, join-disclosure
  icon 18×18, no overflow.

## 2. Learner “What your school sees” freshness (fixed)

- `nav("school")` now refreshes server school context on entry (async re-render
  when still on the school screen), so a learner who just finished a mock sees
  current values without reloading.
- `finishExam()` clears `learnerSchoolData` after `recordMockAttempt` succeeds.
- `refreshSchoolContext()` touches `touch_last_seen()` for an active seat and
  re-reads `my_school_data()` when the touch lands, so `lastActive` is populated
  immediately rather than showing `—` until reload.
- Static UI checks updated for all three refresh hooks.

## 3. Admin school detail expiry header (fixed)

- Admin school detail/list expiry now reads `s.expiresAt || s.expires_at`,
  fixing “Expires: —” when the detail RPC returns raw `expires_at`.
- Static UI check added.

## 4. Suspended / expired school visibility (Option A implemented)

Migration: `supabase/migrations/2026-12-23-phase7f-school-licence-visibility.sql`
(+ `.rollback.sql`).

While a school is `suspended`, `expired`, or past `expires_at`, seat/membership
records are kept for audit/renewal but all learner visibility is paused:

- `can_school_view_user()` / `can_school_view_mock()` require the school to be
  `active`/`pilot` and unexpired — staff RLS cannot read learner `mock_results`.
- `school_roster()` and `school_requests()` return `[]`.
- `school_overview()` returns `licenceActive: false` and `verifiedLearners: null`.
- `my_school_data()` returns `licenceActive: false` and `schoolSees: null`
  (membership/seat still shown as preserved).
- `touch_last_seen()` stops updating while the licence is inactive.
- `get_entitlement()` / `get_corrections()` already returned free/no content for
  inactive/expired schools.
- Reactivating the school or extending `expires_at` automatically restores
  entitlement, roster, requests, transparency and RLS visibility.
- Learner UI shows a licence-inactive notice instead of “What your school sees”
  (leave-seat remains available); staff UI shows a licence-inactive banner.
- New RW/EN/FR copy: `schoolLicenceInactiveTitle`,
  `schoolLicenceInactiveLearner`, `schoolLicenceInactiveStaff`.

## 5. Tests

| Test | Result |
|---|---|
| `tools/phase7f_school_licence_visibility_tests.py` (7a–7f) | **27 passed, 0 failed** |
| `tools/phase7a_seat_lock_tests.py` | 9 passed, 0 failed |
| `tools/phase7b_revoke_decline_tests.py` | 26 passed, 0 failed |
| `tools/phase7c_retire_bridge_tests.py` | 16 passed, 0 failed |
| `tools/phase7d_activity_transparency_tests.py` | 20 passed, 0 failed |
| `tools/phase7e_school_seat_visibility_tests.py` | 41 passed, 0 failed |
| `tools/test_school_ui.js` | 36 passed, 0 failed |
| `tools/test_option_shuffle.js` | 201,623 checks passed |
| Icon CSS browser check | 16×16 header, 18×18 join panel |
| 7f rollback / full 7a–7f rollback chain | applied cleanly; licenceActive removed, bridge restored, newer helpers/seat index dropped |

Deployment order: 7a–7e already live → 7f applied to production → web v78
deployed and verified live → web v79 + Android 1.3.7 APK landed and verified
(APK SHA-256 `FDAF4772B1742E2B6ADD6267685E694E61FF52813E82843D4E72679863DEF10D`,
same signing cert `1aa185c5…46acb`).

## 6. Assumptions

- Option A chosen: suspended/expired school seats are paused, not revoked; renewal
  restores visibility automatically. Seats remain assigned while paused.
