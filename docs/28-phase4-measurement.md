# Phase 4 — measurement (first-party analytics) + account recovery

Date: 2026-12-04 · SW `v46`

Status: **implemented, applied to production and deployed.**

## Why

The pilot's whole purpose is to measure the study → mock → pass funnel, and the
business case rests on a pass-rate result. Before this there was **no
instrumentation at all** — no events, no funnel, no cohort. This adds a small,
privacy-respecting first-party measurement layer, plus the missing password
reset.

## 1. Analytics

### Server (`supabase/migrations/2026-12-04-phase4-analytics.sql`)

- `public.events` — `user_id`, `anon_id`, `name`, `props jsonb`, `platform`,
  `app_version`, `at`. Admin-readable only.
- `record_events(p_events jsonb)` (security definer): accepts ≤ 50 events per
  call, **allow-lists** the event names, and sanitises props (scalars only, ≤ 8
  keys, strings ≤ 80 chars). Unknown names are dropped.
- `admin_insights(p_days int)` — admin-only aggregate: totals, distinct users,
  paid count, the activation funnel (`signup → lesson → mock → pass → pay`),
  daily activity, and top events.

Allow-listed events: `app_open, signup, login, lesson_open, lesson_complete,
mock_start, mock_finish, drill_start, drill_finish, pay_submit, school_join,
school_consent, school_leave`.

### Client (`analytics.js`)

Offline-first queue in `localStorage` (`inzira.events.v1`, cap 400). Events are
flushed in batches of ≤ 50 on load, on `online`, on a 60 s timer, and 6 s after
the last event. A persistent anonymous id lets us count pre-signup activity.
Every call is best-effort and never blocks the app.

Call sites in `app.js`: app open, sign up / sign in, lesson open, mock start /
finish, drill start, payment start, school join / consent.

### Admin UI

A new **Ibipimo (Insights)** tab in the admin console: four KPIs, the activation
funnel as bars, daily activity, and top events.

### Privacy

No PII. Names are allow-listed, properties are scalar and capped, there is no
free text, phone number or email in the events. A note in the tab states this.

## 2. Account recovery (password reset)

`auth.js` adds `requestPasswordReset(email)` and `updatePassword(password)`, and
consumes a `#type=recovery` link into a session. `app.js` shows a **"Forgot your
password?"** link on the sign-in form and a **set-a-new-password** screen when a
recovery link is opened.

Requires the Supabase **Site URL** to be `https://menyamategeko.vercel.app` (it
is still `localhost`), or reset emails link to a dead host. The client sends
`redirect_to` = the current origin.

## 3. Files

- `supabase/migrations/2026-12-04-phase4-analytics.sql` (+ `.rollback.sql`)
- `analytics.js`; `sync.js` (`recordEvents`, `adminInsights`)
- `app.js` (metric call sites, Insights tab, recovery screen), `auth.js`
- `index.html`, `sw.js` (`v46`), `styles.css`
- `tools/phase4_analytics_tests.py`

## 4. Tests

`tools/phase4_analytics_tests.py` — **9/9** in a rolled-back transaction:
allow-list, prop sanitisation, RLS (non-admin sees nothing), funnel counts,
non-admin denied insights, oversized batch rejected, unauthenticated rejected.

UI fixtures: the Insights tab renders KPIs/funnel/daily/top-events; the recovery
screen appears and saves a new password; the analytics queue drains in order.

## 5. Rollback

`2026-12-04-phase4-analytics.rollback.sql` drops the table and functions. No
other data is touched.
