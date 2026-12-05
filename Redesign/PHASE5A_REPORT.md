# Phase 5A — in-app notifications (progress report)

Date: 2026-12-05 · SW `inzira-v54`
Scope: `INZIRA_SCREEN_SPECIFICATIONS.md` §21 (learner) + §33 (admin),
**in-app only**.
Status: **complete and applied to production.**

## 1. What was built (end-to-end, real persistence)
- **Database** (`2026-12-05-phase5a-notifications.sql`):
  - `notifications` — per-user (`user_id`) or **broadcast** (`user_id = null`),
    category, RW/EN/FR title + body, optional link, `created_by`, `created_at`.
  - `notification_reads` — per-user read state (`user_id`, `notification_id`,
    `read_at`).
  - RLS: a user can read only broadcasts + their own; admin sees all. Writes
    only through security-definer RPCs.
- **RPCs**: `notifications_list`, `notifications_unread_count`,
  `notification_mark_read`, `admin_notification_send` (broadcast or one user),
  `admin_notifications_list` (with read counts).
- **Learner UI**: bell in the top bar with an **unread badge**; a notifications
  centre (list, category + date, unread marker, tap to mark read, mark-all-read),
  empty and sign-in states.
- **Admin UI**: new **Notifications** tab — send to everyone or one user (tabs
  titles/bodies in RW/EN/FR), broadcast confirmation, and a "recently sent" list
  with read counts and `created_by` audit.

## 2. Files / components affected
- `supabase/migrations/2026-12-05-phase5a-notifications.sql`
- `sync.js`: `notificationsList`, `notificationsUnreadCount`,
  `notificationMarkRead`, `adminNotificationSend`, `adminNotificationsList`
- `app.js`: bell/badge, `renderNotifications`, `openNotification`,
  `markAllNotifications`, admin `renderAdminNotifications` + send handler,
  `notifications` screen + admin tab, i18n (RW/EN/FR)
- `index.html`: bell button; `data/icons.js`: `bell`/`bell-off`;
  `theme-v2.css`: `.notif-*`
- `tools/phase5a_notifications_tests.py`

## 3. Existing functionality preserved
Additive only. Entitlement, payments, learner/admin/school flows and the 5C FAQ
are untouched.

## 4. Database / API changes
Additive: 2 tables, 5 functions. Recipient RLS enforced in the database.

## 5. Tests run and results
- `tools/phase5a_notifications_tests.py`: **11 passed, 0 failed** (send
  broadcast/personal, learner sees own+broadcast only, unread count, mark-read,
  read flag, RLS isolation, non-admin denied send/list, admin sees sent).
- `--applied` against production: **11 / 0**; 5C re-checked **13 / 0**.
- UI fixture: bell badge `2`; centre lists 2 rows; tapping unread marks it read
  and the badge drops to `1`; admin send (broadcast) fires `admin_notification_send`
  with the entered title; no JS errors.

## 6. Honest limits / blockers
- **In-app only.** Push, email and SMS delivery are **not** implemented (no
  provider) and are not simulated.
- No scheduling or audience segmentation yet (broadcast or single user only).
- Notification preferences screen is not built; it can be added on top of the
  same tables.
- No seeded notifications (no fabricated messages); the admin sends real ones.

## 7. Next (Phase 5, remaining)
5F receipts, 5B support inbox, 5E renewal management, 5G certificates (needs
policy), 5H role onboarding (needs decision). OTP stays blocked.