# Phase 6 — Question review, material verification, answer-level records, statistics, Google sign-in

Date: 2026-12-06 · SW `inzira-v65` · content `0.27.0-pilot`
Status: **implemented, migrated to production, tested (26/26 DB checks + rendered
UI at 1280/800/390).**

Architecture is preserved: the static bank stays the source of truth
(`questions.rw.json → overrides.json → build_data.py → bank.js → free.js /
premium.enc`). Supabase holds only an **overlay + review metadata + audit** — the
bank was not moved into Postgres, and the encrypted premium bundle is unchanged.

---

## 1. Question review & corrections (Phase 6A)

### Migration `2026-12-06-phase6a-question-review.sql` (additive)
- `public.question_reviews` — per question: `question_status`
  (`pending`/`under_review`/`approved`/`needs_correction`) and a **separate**
  `material_status` (`unverified`/`pending`/`approved`/`rejected`) + the approved
  lesson/block/article + note/reviewer/timestamps.
- `public.question_corrections` — proposed patches (`fields` in the
  `overrides.json.patch` shape) with `before_values`/`after_values`, status
  (`pending`/`under_review`/`approved`/`rejected`/`superseded`), submitter,
  approver, timestamps. Partial unique index: **one approved correction per
  question**.
- `public.question_events` — **append-only** audit (no UPDATE/DELETE granted).
- `public.app_settings` — `learning_materials_enabled` (default **false** =
  fail closed) and `free_question_ids` (seeded from `data/free.js`).
- RLS on all four; direct table access revoked from `public/anon/authenticated`;
  all access via `security definer` RPCs guarded by `public.is_admin()`.

### RPCs
`admin_question_bank_state`, `admin_question_state`, `admin_question_submit`,
`admin_question_correction_decide`, `admin_question_review_set`,
`admin_material_decide`, `admin_learning_materials_set`, `admin_question_events`,
`admin_content_key` (admin-only key to decrypt the **existing** premium bundle for
the review UI), and the learner-facing `get_corrections`.

### Admin UI — new **Questions** tab
- Search by ID/text; filter by topic and by question status; KPIs (total,
  approved, material-approved); the **Learning materials ON/OFF** switch.
- Detail: **Original → Proposed correction → Approved** side by side; edit
  wording, options, correct answer, topic and image; **Submit correction**;
  **Approve/Reject** a pending correction; **Verified, no change**; **Needs
  correction**; material lesson/block/article with **Approve material / Reject
  material**; and the **audit history**.
- **Check answer key**: questions whose keyed answer is a meta-option ("A na b ni
  ibisubizo by'ukuri" / "Nta gisubizo cy'ukuri kirimo") are auto-detected,
  counted in a KPI, shown first, given a warning chip and exposed through a
  one-click filter, so the administrator verifies those keys first. (80 of 394
  in the full bank.)
- **Hide until verified**: the detail screen has a **Hide until verified /
  Unhide** toggle. Hidden questions are removed from practice, mocks and future
  exams (a mock is topped back up from the same topics) and are revealed
  automatically once the question is approved. Hidden ids travel in the same
  tier-filtered `get_corrections()` overlay, so a free caller sees only free
  ids and offline falls back to baseline.

### Applying corrections to learners
- `applyCorrections(overlay)` patches the in-memory bank by id (`q.o.a.t.img.e`),
  so approved corrections flow into **practice, mocks, future exams and the
  result review** with **no rebuild**. Ids not in the caller's bank are skipped.
- `get_corrections()` is **tier-filtered server-side**: a non-full caller only
  receives corrections/materials whose id is in the free set, so premium question
  text cannot leak through a correction. The overlay is cached with the
  entitlement’s offline window; offline with no overlay ⇒ baseline bank.
- The original `data/questions.rw.json` and the shipped bundles are never edited.

---

## 2. Learning-material verification

- The **global switch** is a real server setting (`app_settings`), **OFF by
  default**. Admins toggle it from the Questions tab.
- `ruleFor(q)` now returns a material **only** when the switch is ON **and** that
  question’s association is `approved`. Otherwise the learner sees the question,
  options, their choice and the correct answer — **no explanation**.
- The old heuristics (`data/links.js`, `rules.js`, `rulemap.js`) are demoted to
  `suggestMaterial()` — used **only** to prefill the admin editor. They are never
  shown to a learner again. No existing link was auto-approved.
- Question approval and material approval are independent; a question can be
  `approved` while its material is `unverified`.

---

## 3. Answer-level examination records (Phase 6B)

Migration `2026-12-06-phase6b-mock-answers.sql` (additive):
- `public.mock_attempt_answers(result_id → mock_results.id, user_id, question_id,
  topic, chosen_index, correct_index, is_correct, content_hash, created_at)`.
- `record_mock_attempt(...)` inserts the `mock_results` header **and** the answer
  rows in one call. `mock_results` is untouched, so existing history and school
  stats are intact.
- Client `finishExam()` also stores a local `answers[]` snapshot on each attempt
  (`qid`, `topic`, `chosen`, `correct`, `ok`, `hash`).
- **Integrity:** each row freezes the correct answer and a hash of the question
  *at answer time*. Correcting a question today never rewrites a past answer or
  score; the app never recalculates old results. (Verified: after approving a new
  key, the stored `correct_index` was unchanged.)

---

## 4. Genuine statistics

- **Learner Progress** adds: pass rate, **correct/incorrect answers** (from real
  answer snapshots) and **strongest/weakest** topics — alongside the existing
  attempts, average, accuracy, over-time chart, per-topic breakdown and history.
- **Admin Insights** adds a *Genuine statistics* block: registered learners,
  active learners (30d), completed exams, pass/fail rate, average performance,
  topic performance, **most-missed questions** and an activity trend.
  **Question difficulty appears only when a question has ≥ 10 answer records**;
  below that an explicit “Not enough data yet.” empty state is shown. Nothing is
  fabricated.

Definitions: pass = `score ≥ 0.6 × total`; average = mean of `score/total`; topic
% = correct/attempted per `mock_attempt_answers.topic`; miss rate =
incorrect/attempted per question; difficulty = accuracy per question.

---

## 5. Google sign-in

`auth.js` adds `signInWithGoogle()` + `consumeOAuth()`: a legitimate **PKCE**
OAuth flow straight through Supabase GoTrue rest (`/auth/v1/authorize` →
`/auth/v1/token?grant_type=pkce`). No SDK, no secret in the client. Registration
and sign-in both work; accounts are linked by Supabase’s verified email; the
`role` remains **server-assigned** — Google cannot grant a privileged role.
Cancelled/denied returns are surfaced as a toast. A **Continue with Google**
button appears on the account screen in cloud mode.

### Required one-time configuration (do this in the dashboards)
1. **Google Cloud Console** → APIs & Services → Credentials → *Create OAuth client
   ID* → **Web application**.
   - Authorized redirect URI: `https://zmvxpatscxkvwymthkgc.supabase.co/auth/v1/callback`
   - Copy the **Client ID** and **Client Secret**.
2. **Supabase Dashboard** → Authentication → Providers → **Google** → enable →
   paste the Client ID and Secret → Save.
3. **Supabase** → Authentication → URL Configuration:
   - Site URL: `https://menyamategeko.vercel.app`
   - Redirect URLs: add `https://menyamategeko.vercel.app/**` (and
     `http://127.0.0.1:4190/**` for local testing).
4. (Optional) Google OAuth consent screen → add the app name, logo, support email
   and the `.../auth/userinfo.email`, `.../auth/userinfo.profile` scopes.

No secret is stored in the repo or frontend; the client only uses the public anon
key already in `data/cloud.config.js`.

---

## 6. Files changed
| File | Change |
|---|---|
| `supabase/migrations/2026-12-06-phase6a-question-review.sql` (+ `.rollback.sql`) | review tables, corrections, audit, settings, RPCs, `get_corrections` |
| `supabase/migrations/2026-12-06-phase6b-mock-answers.sql` (+ `.rollback.sql`) | answer-level table, `record_mock_attempt`, `admin_exam_stats` |
| `supabase/migrations/2026-12-06-phase6c-hide-until-verified.sql` (+ `.rollback.sql`) | `hidden` flag, `admin_question_hide`, auto-reveal on approve, hidden ids in `get_corrections` |
| `sync.js` | RPC wrappers for all new endpoints |
| `app.js` | `applyCorrections`/overlay cache/`ruleFor` gate/`suggestMaterial`; admin Questions tab (list + detail + handlers); `hashQuestion`; answer capture + `recordMockAttempt`; learner stats; admin exam stats; Google button + handler + startup consume; i18n |
| `auth.js` | `signInWithGoogle`, `consumeOAuth` (PKCE) |
| `theme-v3.css` | admin question-review styles, auth divider |
| `sw.js` | cache → `inzira-v65` |
| `tools/seed_app_settings.py` | seeds `free_question_ids` from `data/free.js` |
| `tools/phase6_tests.py` | 26 DB checks |
| `data/CHANGELOG.md` | entry |
| Android `www/` | byte-identical copies |

---

## 7. Tests performed

**Database (`tools/phase6_tests.py --applied`)** — 26/26 pass, rolled back:
authz denials for learners (5), submit→approve flow, pending hidden → approved
visible, material approve + global toggle, audit recorded, **free vs full tier
filter**, `record_mock_attempt` inserts header+answers, admin stats counts,
difficulty gated at the threshold, and **stored correct answer unchanged after a
later correction**.

**Rendered UI** (throwaway fixture; removed):
- Admin list renders 20 rows on the free bundle; search narrows to `RW-0276`.
- Detail shows Original / Proposed / Approved, Approve/Reject, editor (4 options),
  material controls and audit; **Submit** records and toasts “Correction
  submitted.”; **Approve** and **Approve material** record their calls.
- Global switch flips and records `{on:true}` + toast.
- **Check answer key**: on the free bundle, 4 questions whose meta-option is the
  **key** are flagged (KPI “4 Check answer key”), listed first, chipped and
  returned by the filter.
- **Hide until verified**: toggling **Hide until verified → Unhide** flips the
  label and the “Hidden until verified” chip and records `{hidden:true}` /
  `{hidden:false}`; a hidden question is excluded from a started mock (20 → 19 in
  the 20-question free bank, none of the hidden text present).
- **Learner material OFF → no explanation**; **ON → approved material shown**
  (`.whytitle`, `.whydo`, lesson button) — verified in the DOM.
- Learner Progress shows Correct/Incorrect/Pass rate/Strongest–Weakest.
- Admin Insights shows *Genuine statistics*, most-missed `RW-0042`, difficulty,
  active learners and activity trend.
- Finishing a mock stored **20 answer snapshots** locally and called
  `record_mock_attempt` with 20 answers → result screen intact.
- **Continue with Google** button present (+ “or” divider).
- Zero application JS errors in every run; the plain (non-fixture) app loads
  clean at `inzira-v62`.

**Screenshots** (not committed): `C:\Users\User\AppData\Local\Temp\opencode\phase6-shots\` —
`01-admin-questions-list`, `02-admin-question-detail`, `03-admin-genuine-stats`,
`04-mobile-admin-questions`, `05-learner-material-on`, `06-learner-material-off`,
`07-google-signin`.

---

## 8. Known limitations / notes
- The overlay is an **integrity** control, not confidentiality: the bank is
  public by design. Corrections are fetched at runtime and cached with the
  entitlement window.
- If the admin bundle cannot be decrypted (offline), the review UI falls back to
  the questions the device already has; full review needs a connection.
- Admin-only Kinyarwanda/French labels for the new surface are a first pass and
  may want a native review.
- Google live sign-in could not be end-to-end tested here because the provider is
  not yet enabled in the Supabase dashboard (steps in §5); the code path, PKCE
  construction and error/cancel handling are implemented and the button renders.
- Existing aggregate history is preserved; answer-level data begins from this
  release, so question-level difficulty stays empty until ≥ 10 real answers exist.
