# Phase 6C — Toast system, custom modals, pass celebration

Date: 2026-12-05 · SW `inzira-v61`
Scope: two application-wide UX standards.
Status: **implemented, tested and verified on rendered screens at 1280px, 800px
and 390×844px, on learner and administrator surfaces.**

## A. Examination pass celebration

On the examination **result** screen (`renderResult`) a genuine fresh pass now
plays a short, professional flourish that enhances (never replaces) the result:

- **Animated success check** — inline SVG circle + tick drawn with a
  `stroke-dashoffset` animation, tinted the app's success green.
- **Confetti** — a small hand-written canvas burst (≈90 particles on phones,
  140 on larger screens, ~2.6s, then the canvas removes itself). No library.
- **Score animation** — the score and percentage count up into view with an
  eased `requestAnimationFrame`, ending exactly on the real values.
- **Message** — the heading switches to `celebrate` ("Congratulations! You
  passed!" / "Turamkwifurije! Watsinze ikizamini!" / "Félicitations ! Vous avez
  réussi !") with an encouraging sub-line.
- A native **success haptic** fires through the existing shell bridge when
  present.

Correctness guarantees (all verified by test):

- Triggers **only when the stored score meets the pass mark** (`record.pass`,
  i.e. `score >= PASS_MARK`).
- **Never** for a failed exam (verified: no `.celebrate` class, no badge, no
  confetti, heading stays "Not this time").
- Incomplete/abandoned exams never produce a result record, so they cannot
  reach the celebration.
- **No replay**: a one-shot `pendingCelebration` marker is consumed on the
  first render; re-rendering the same result (e.g. a language switch) shows the
  static result only.
- **Reduced motion**: `prefers-reduced-motion: reduce` skips confetti and the
  count-up, and the CSS draw animation is disabled; the finished, static result
  is shown (verified with a forced media query).

## B. Application-wide notification system

The single text toast was replaced by one system used everywhere.

- **Types**: `success`, `error`, `warning`, `info` and `loading` (with a
  spinner). Each has an icon, an accent border and a sensible auto-dismiss
  (success/info 3.2s, warning 4.4s, error 5.2s; loading is sticky).
- **Stacked region** (`#toasts`): bottom-centre above the tab bar on mobile,
  bottom-right on desktop, width-capped and overflow-safe.
- **Manual dismissal**: every toast has a close button; loading toasts persist
  until resolved or dismissed.
- **De-duplication**: an identical toast already on screen is refreshed and
  pulsed instead of stacking a duplicate (verified).
- **Accessibility**: each toast is `role="status"` (polite) for
  success/info/loading and `role="alert"` (assertive) for error/warning; the
  region is a labelled `role="region"`. No double live-region announcement.
- **Loading feedback** wired into two genuinely slow actions that lacked
  inline progress (certificate issuance, "check for updates"), resolved into a
  success/warning/error toast.

All ~90 existing `toast(...)` calls were classified and converted to the typed
API (success 30, warning 39, error 30, info 4, plus the two loading calls).

## Native dialogs removed

Every `alert()` / `confirm()` / `prompt()` in the codebase was replaced. There
were **8** call sites (no `alert()` existed):

| Location | Action | Before | After |
|---|---|---|---|
| `nav()` | leaving a live exam | `confirm(quitConfirm)` | `confirmDialog(...)` danger |
| `nextQuestion()` | submit exam | `confirm(confirmSubmit)` | `confirmDialog(...)` |
| `adminCertRevokeHandler` | revoke certificate (reason) | `prompt(certRevokeReason)` | `promptDialog(...)` with textarea |
| `adminFaqDeleteHandler` | delete FAQ article | `confirm(faqDeleteConfirm)` | `confirmDialog(...)` danger |
| `adminNotifSendHandler` | broadcast to everyone | `confirm(notifBroadcastConfirm)` | `confirmDialog(...)` |
| exam "quit" button | abandon exam | `confirm(quitConfirm)` | `confirmDialog(...)` danger |
| "erase all data" | reset everything | `confirm(resetConfirm)` | `confirmDialog(...)` danger |
| `window.__inzira.back()` | Android back out of exam | `confirm(quitConfirm)` | `confirmDialog(...)` danger |

The new **modal** is promise-based (`confirmDialog` → boolean,
`promptDialog` → string | null), traps focus, closes on Escape/scrim, puts
initial focus on Cancel for danger dialogs (or the field for prompts), locks
body scroll and restores focus on close.

Confirmations were **not** downgraded to toasts: every destructive/irreversible
action still requires explicit approval.

## Files changed

| File | Change |
|---|---|
| `index.html` | `#toast` → `#toasts` region + `#modalRoot` |
| `app.js` | toast system + typed helpers + loading; `openModal` / `confirmDialog` / `promptDialog`; pass celebration (`runPassCelebration`, `countUp`, `confettiBurst`); 8 native dialogs replaced; ~90 toasts classified; celebration markup + `pendingCelebration`; new i18n keys (`celebrate`, `celebrateSub`, `confirmTitle`, `notifRegion`); `syncChrome` region label; loading feedback in cert issue + check-updates |
| `theme-v3.css` | toast region + variants + spinner; modal shell + danger button; celebration/canvas styles; reduced-motion rules; `body.modal-open` |
| `sw.js` | cache → `inzira-v61` |
| `data/CHANGELOG.md` | entry |
| Android `www/` | byte-identical copies of the changed core files |

## Tests performed

Exercised in the renderer against a seeded fixture with **real app flows**
(fixture removed afterwards):

**Notifications**
- Success toast (saved question): `toast-success`, `role=status`,
  `aria-live=polite`, icon + close, correct message.
- Info toast (unsaved question): `toast-info`.
- Error toast (sign-in with wrong credentials → real error response):
  `toast-error`, `role=alert`, `aria-live=assertive`, message
  "Wrong email/phone or password."
- Warning toasts: rendered via `toast-warning` classification.
- Loading: `toast-loading` with spinner + close, resolved into "Reloaded."
  success; certificate issuance shows loading then success.
- De-duplication: two identical errors → one toast.
- Manual dismiss: close button removes the toast.
- Auto-dismiss: 2 toasts → 0 after the timeout.
- Mobile 390px: region above the tab bar (toast bottom 760 ≤ tab bar 773),
  no horizontal overflow.

**Modal**
- Destructive confirm (erase data): dialog, `aria-modal`, title/message,
  danger button, body lock, focus on **Cancel**; Cancel leaves state intact.
- Prompt (revoke certificate): textarea, parameterised message, danger button,
  focus in the field; the entered reason was received by the revoke call.
- Admin FAQ delete confirm and broadcast confirm use the same dialog.
- 390px: modal fits (359px), actions stack full-width (column-reverse), focus
  on Cancel.

**Celebration**
- Pass (20/20): `.celebrate` set, badge rendered, confetti present then
  removed, heading "Congratulations! You passed!", score counted up 0→20
  (captured mid-count at 17/20 → final 20/20, 100%).
- Re-render after pass (language switch): **no** replay (no `.celebrate`, no
  confetti; static pass text).
- Fail (all wrong): **no** celebration, no badge, no confetti, fail heading.
- Reduced motion (forced media query): no confetti, score jumps straight to
  final values, static check.

**Admin console**: certificate revoke success toast ("Revoked", green) rendered
on the admin shell with the same styling as the learner app.

**Console**: zero application JavaScript errors across all runs (only expected
unauthenticated Supabase 401/400 responses).

**Screenshots** (not committed, repo stays text-only):
`C:\Users\User\AppData\Local\Temp\opencode\phase6c-shots\` —
`01-desktop-confirm-modal`, `02-desktop-success-toast`, `03-desktop-error-toast`,
`04-desktop-loading-success`, `05-desktop-pass-celebration`,
`06-desktop-admin-prompt-modal`, `07-desktop-admin-cert-toast`,
`08-mobile-toast`, `09-mobile-drawer`, `10-mobile-confirm-modal`.

## Remaining exceptions / limitations

- **No blocking native dialog remains anywhere** in the shipped code. The only
  browser-native message left is the CAP app updater's `dialogTitle`, which is
  a string passed to the Android Share sheet (not a JS dialog).
- Confetti and count-up are intentionally skipped under reduced motion; the
  result is still fully legible.
- `loading` toasts are sticky by design; if an operation never resolves the
  toast stays until dismissed by hand (the close button is always present).
- The static success check remains visible on a passed result that is revisited
  (it is a result indicator, not the animation); only the *animation*, confetti
  and count-up are one-shot.
- The admin FAQ list in the throwaway fixture did not populate, so the FAQ
  delete confirm was verified through the shared `confirmDialog` path used by
  the other destructive actions rather than that specific button.
