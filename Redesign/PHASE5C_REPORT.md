# Phase 5C — FAQ / help centre (progress report)

Date: 2026-12-05 · SW `inzira-v53`
Scope: `INZIRA_SCREEN_SPECIFICATIONS.md` §22 (learner help) + §38 (admin FAQ).
Status: **complete and applied to production.**

## 1. What was built (end-to-end, real persistence)
- **Database** (`2026-12-05-phase5c-faq.sql`): `faq_articles` (category, RW/EN/FR
  title + body, draft/published, sort, audit `updated_by`/`updated_at`). RLS:
  learners read **published only**; admin reads all; **no client writes** — all
  writes go through admin-only security-definer RPCs.
- **RPCs**: `faq_list()` (learner, published, language-shaped),
  `admin_faq_list()`, `admin_faq_save(...)` (create/update/publish), `admin_faq_delete(...)`.
- **Seed**: 5 published product-mechanics articles (offline, payment steps,
  password reset, joining a school, what the practice mock is). No legal claims.
- **Learner UI**: **Help** screen (from Settings) with live search over titles and
  bodies, category labels, article detail, empty/no-results states (RW/EN/FR).
- **Admin UI**: new **Help (FAQ)** tab — list with status chips, create/edit
  form (category, three languages, sort, draft/published), save, delete, with a
  review note for payment/exam/legal answers.

## 2. Files / components affected
- `supabase/migrations/2026-12-05-phase5c-faq.sql`
- `sync.js`: `faqList`, `adminFaqList`, `adminFaqSave`, `adminFaqDelete`
- `app.js`: `renderHelp` + `loadFaq`, admin `renderAdminFaq`/editor/handlers,
  `help` screen + admin `help` tab, Settings entry, i18n (RW/EN/FR)
- `theme-v2.css`: `.faq-list/.faq-row`
- `tools/phase5c_faq_tests.py`

## 3. Existing functionality preserved
Nothing else changed. FAQ is additive; entitlement, payments, learner/admin/
school flows untouched.

## 4. Database / API changes
Additive: 1 table, 4 functions, 5 seeded rows. All admin writes are RPC-gated;
learners can only read published articles.

## 5. Tests run and results
- `tools/phase5c_faq_tests.py`: **13 passed, 0 failed** (seed, learner published
  list, language shape, RLS hides drafts, non-admin denied, admin create/publish/
  delete, draft hidden then visible).
- `--applied` against production: **13 / 0**.
- UI fixture: Help lists 2 articles, search filters, detail opens; admin Help tab
  lists articles, New → editor, Save calls `admin_faq_save` with the right row;
  no JS errors.
- Regression suites unchanged: 14/6/25/17/24/9 green.

## 6. Known issues / blockers
- Payment/exam/legal answers should be reviewed before publishing (noted in the
  admin UI). Seed content is product mechanics only.
- FAQ is read via RPC (needs a session), so it is not part of the offline bundle;
  that is acceptable for help content.

## 7. Next
Phase 5A — in-app notifications foundation (table, list/unread, mark-read,
admin send for a user or broadcast; in-app only — push/email/SMS remain blocked).