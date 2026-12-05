# Phase 1 — Design foundation + defect fixes (progress report)

Date: 2026-12-05 · SW `inzira-v48` (target)
Scope: `INZIRA_DESIGN_SYSTEM.md` foundation + two audited defects.
Status: **implemented, tested, deployed.**

## 1. What was inspected / changed
- Confirmed the design baseline: the Android app is a Capacitor shell over a
  copy of this web core **plus** `theme-v2.css` (premium layer) and `native.js`.
  The PWA now ships the same layer (previous step), so this repo is the single
  source and PWA == Android.
- Formalised component **states** on top of the premium tokens (focus, disabled,
  loading, touch targets) and added the auth-screen password visibility control.
- Fixed the **phone-only cloud login** defect and made the DB suites **hermetic**.

## 2. Files / components affected
- `theme-v2.css` — new "component states" block: `:focus-visible` outlines,
  disabled states, a `.btn.is-loading` spinner, 44px touch targets
  (`.btn.btn-sm` stays 36px for dense operator tables), and `.input-affix` for
  the password toggle.
- `app.js` — auth screen: email required in cloud mode, "Phone (optional)",
  "Sign in with your email" hint, password show/hide toggle (`togglePassword`),
  provider error mapping (`need_email`, `bad_email`, `use_email`).
- `auth.js` — cloud sign-up requires a valid email; cloud sign-in requires an
  email identifier; clear errors otherwise. Local (device) mode unchanged.
- `data/icons.js` — vendored Lucide `eye` / `eye-off`.
- `tools/phase1..4_*.py` — hermetic fixtures: suites now select a learner with
  **no school membership**, and phase 4 counts events **relative to a baseline**
  with a unique marker. No product logic touched.

## 3. Existing functionality preserved
All learner, admin and school flows, entitlement/lease, premium bundle, offline
behaviour, payments, school consent, analytics, password reset, RW/EN/FR, dark
mode — unchanged. Authentication still works in local and cloud modes.

## 4. New functionality completed
- Password visibility toggle (spec 16).
- Email-required cloud sign-up/sign-in with plain-language errors (spec 16).
- Consistent focus-visible / disabled / loading states and touch targets
  (design-system §6).

## 5. Database / API / provider changes
**None.** No schema, RPC or provider change in Phase 1.

## 6. Tests run and results
| Suite | Before | After |
|---|---|---|
| `phase0_security_tests.py` | 14/0 | ✅ 14 / 0 |
| `phase05_security_tests.py` | 6/0 | ✅ 6 / 0 |
| `phase1_school_tests.py` | 23/2 | ✅ **25 / 0** |
| `phase2_school_tests.py` | 17/0 | ✅ 17 / 0 |
| `phase3_school_tests.py` | 23/1 | ✅ **24 / 0** |
| `phase4_analytics_tests.py` | 6/3 | ✅ **9 / 0** |
| `node --check` (app/auth/icons/native) | ✅ | ✅ |
| `tools/validate_links.py` | ✅ | ✅ |

UI verification (fresh origin): the auth screen shows a **required** email, a
working password toggle (password → text → password), and **no console errors**.

## 7. Known issues / blockers
- **Unchanged blockers** (Phase 5): no SMS/OTP, push, or SMTP provider; Supabase
  Site URL still `localhost`. These features stay clearly unavailable.
- Local browser HTTP cache served a stale `app.js` during testing; verified on a
  fresh origin instead. Not a product issue (Vercel + SW versioning handle it).

## 8. Visual comparison
Auth screen now matches the premium layer (22px cards, tokens v2) with a proper
password control; focus/disabled/loading states are consistent.

## 9. Next phase
**Phase 2 — learner application redesign** (shell/nav → home/onboarding →
lessons → practice → saved → signs → exam → results → progress → profile/auth →
payment presentation), preserving evaluation logic and offline behaviour.
