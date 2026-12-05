# Phase 5B — support inbox (progress report)

Date: 2026-12-05 · SW `inzira-v57`
Scope: `INZIRA_SCREEN_SPECIFICATIONS.md` §23 (learner) + §34 (admin).
Status: **complete and applied to production.**

## 1. What was built (end-to-end, real persistence)
- **Database** (`2026-12-05-phase5b-support.sql`):
  - `support_conversations` (user, category, subject, status open/resolved,
    assigned_to, timestamps).
  - `support_messages` (conversation, sender, sender_role learner/staff, body,
    created_at).
  - RLS: a learner reads only their own conversations/messages; admin reads all.
    Writes only through security-definer RPCs.
- **RPCs**: `support_create`, `support_list_mine`, `support_thread`,
  `support_reply` (learner); `admin_support_list`, `admin_support_reply`,
  `admin_support_resolve` (admin). Ownership and admin rights enforced server-side.
- **Learner UI**: Support screen (from Help) — start a conversation, see your
  conversations, open a thread, reply. Empty/sign-in states.
- **Admin UI**: new **Support** tab — queue (open first), open a thread, reply,
  resolve/reopen. Uses the same thread RPC (admin-allowed).

## 2. Honest framing
- This is an **asynchronous inbox**, not real-time chat — stated in the UI. No
  presence, typing indicators or instant delivery; replies are fetched on open.

## 3. Files / components affected
- `supabase/migrations/2026-12-05-phase5b-support.sql`
- `sync.js`: `supportCreate`, `supportListMine`, `supportThread`, `supportReply`,
  `adminSupportList`, `adminSupportReply`, `adminSupportResolve`
- `app.js`: learner Support screen + handlers, admin Support tab + thread +
  handlers, `support` screen + admin tab, Help entry, i18n (RW/EN/FR)
- `data/icons.js`: `message-circle`; `theme-v2.css`: `.support-thread/.support-msg`
- `tools/phase5b_support_tests.py`

## 4. Existing functionality preserved
Additive. Payments, entitlement, receipts, renewal, notifications, FAQ and
school flows untouched.

## 5. Database / API changes
Additive: 2 tables, 7 functions. Ownership/admin enforced in the database.

## 6. Tests run and results
- `tools/phase5b_support_tests.py`: **15 passed, 0 failed** (create, list, thread,
  reply, RLS own-only, non-admin denied list/staff-reply, other user cannot read,
  admin holds conversation, admin reply, resolve, staff reply visible).
- `--applied` on production **15 / 0**; renewal suite re-checked **7 / 0**.
- UI fixture: learner creates/lists/opens/replies; admin lists/opens/replies/
  resolves (verified via captured RPC calls); no JS errors.
- Fixed a real bug found during verification: the admin support **thread had no
  loader guard**, so it stuck on the loading card; added `adminSupportThreadLoading`
  and the render guard.

## 7. Known limits
- No attachments, no real-time transport, no email/push notification on reply
  (in-app only). Response expectations are stated as asynchronous.
- Admin assignment is recorded (`assigned_to`) but there is no assignment UI yet.

## 8. Phase 5 remaining
5G certificates (needs eligibility policy + wording), 5H role onboarding (needs
decision). 5D OTP stays blocked (no SMS provider).