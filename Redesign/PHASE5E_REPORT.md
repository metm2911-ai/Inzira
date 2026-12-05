# Phase 5E — renewal management + pre-expiry notice (progress report)

Date: 2026-12-05 · SW `inzira-v56`
Scope: `INZIRA_SCREEN_SPECIFICATIONS.md` §19.
Status: **complete and applied to production.**

## 1. How it behaves (per owner requirement)
- Access is **locked automatically** when the paid period ends — `get_entitlement()`
  returns `full = false` once `plan_expires` passes (server is authoritative).
- **Before** locking, the learner is **notified in-app**: `renewal_notice()`
  creates one notification when the plan is within **3 days** of expiry, and a
  different one when it has **ended**. Idempotent per expiry date (partial unique
  index on the notification marker), so no duplicate spam.
- The **Home** screen shows a banner: "ends in N day(s) — Renew" within 3 days,
  or "has ended — Renew" after expiry, with a direct Renew action.
- **Renewal is manual** — no automatic renewal; the screen says so explicitly.

## 2. What was built
- **Server** (`2026-12-05-phase5e-renewal.sql`): `renewal_notice()` (ending /
  ended, once per expiry) using the Phase 5A notifications table; partial unique
  index `notifications_renewal_uniq`.
- **Learner UI**: **Subscription** screen (from Settings) showing status
  (Active / Expired / Free), latest plan, end date, days left, a **Renew** action,
  receipts shortcut, previous payments, and the manual-renewal note.
- Notification reminders surface in the existing notifications bell/centre.

## 3. Files / components affected
- `supabase/migrations/2026-12-05-phase5e-renewal.sql`
- `sync.js`: `renewalNotice`
- `app.js`: `renderRenewal`, `planExpiryMs`, `maybeRenewalNotice`, Home banner,
  `renewal` screen + Settings entry, i18n (RW/EN/FR)
- `tools/phase5e_renewal_tests.py`

## 4. Existing functionality preserved
Additive. Entitlement/lease, payments, receipts, notifications, FAQ, school
flows unchanged. Locking behaviour was already correct; this adds the warning
and a management screen.

## 5. Database / API changes
Additive: one function + one partial unique index. Reads `profiles` and writes
`notifications`.

## 6. Tests run and results
- `tools/phase5e_renewal_tests.py`: **7 passed, 0 failed** (ending notice created,
  idempotent, single notification, visible in list; ended notice; no notice when
  far from expiry; free user no notice).
- `--applied` on production **7 / 0**; notifications suite re-checked **11 / 0**.
- UI fixture: Settings shows Subscription + Receipts; the Subscription screen
  renders status, plan, end date, Renew and receipts actions and the manual note;
  no JS errors.

## 7. Honest limits / blockers
- Reminders are **in-app only** (push/SMS/email unavailable).
- Reminder window is 3 days; configurable later.
- No auto-renew / no recurring billing (manual by design).

## 8. Next
Phase 5B — support inbox (async conversations; admin queue + reply; no real-time).