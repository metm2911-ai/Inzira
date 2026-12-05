# Content changelog

## 2026-12-06 — Question review overlay, material verification, answer-level records, stats, Google (content stays 0.27.0-pilot)
- **Admin question review (Phase 6A, additive)**: new admin **Questions** tab —
  view/search/filter by ID, topic and status; inspect Original / Proposed /
  Approved; edit wording, options, correct answer, topic and image; submit a
  correction; approve/reject; set *needs correction*; approve/reject the
  learning-material association; audit history. Server tables
  `question_reviews`, `question_corrections`, `question_events`, `app_settings`,
  all gated by `public.is_admin()`. **The bank is not moved into Postgres.**
- **Check answer key**: questions whose key is a meta-option ("A na b ni
  ibisubizo by'ukuri" / "Nta gisubizo cy'ukuri kirimo") are auto-flagged,
  counted, listed first, and filterable, so an administrator verifies those keys
  before anything else.
- **Hide until verified**: an administrator can hide any question. Hidden
  questions are excluded from practice, mocks and future exams, and are revealed
  automatically once the question is verified (approved). Hidden ids ride the
  same tier-filtered overlay.
- **Corrections overlay**: `public.get_corrections()` returns only *approved*
  corrections + *approved* material associations, tier-filtered (free vs premium)
  so premium text cannot leak to free callers. `applyCorrections()` patches the
  in-memory bank; approved corrections reach practice, mocks and review without a
  rebuild. Original bank untouched.
- **Learning-material verification**: the global switch
  (`learning_materials_enabled`) is **OFF by default**; learner explanations show
  only when it is ON *and* that question's association is approved. The old
  heuristic links (`links.js`/`rules.js`/`rulemap.js`) are now admin-only
  suggestions — never shown to learners. Offline with no overlay fails closed.
- **Answer-level records (Phase 6B, additive)**: `mock_attempt_answers` +
  `record_mock_attempt()` store the chosen/correct answer, topic, a content hash
  and the correct answer *at the time*. A later correction never rewrites past
  answers or scores; `public.mock_results` is untouched.
- **Genuine statistics**: learner Progress adds pass rate, correct/incorrect and
  strongest/weakest; admin Insights adds real exam stats (learners, active,
  completed, pass/fail, average, topic performance, most-missed, trend) with
  question difficulty only when ≥10 answer records exist, and explicit empty
  states.
- **Google sign-in**: legitimate PKCE OAuth via Supabase GoTrue (no SDK, no
  secret in the client); server-assigned roles only; cancelled/denied handled.
  Requires the one-time Supabase/Google Cloud setup (see report).
- Migrations `2026-12-06-phase6a-question-review.sql`,
  `2026-12-06-phase6b-mock-answers.sql`, `2026-12-06-phase6c-hide-until-verified.sql`
  (+ rollbacks). SW `inzira-v65`.
  Report: `Redesign/PHASE6_REVIEW_REPORT.md`.

## 2026-12-05 — Toast system, custom modals, pass celebration (content stays 0.27.0-pilot)
- **Application-wide toast system**: stacked region with `success` / `error` /
  `warning` / `info` / `loading` types, icons, close button, auto-dismiss,
  de-duplication, screen-reader announcements (`role=status`/`alert`) and
  responsive placement (bottom-right desktop, above the tab bar on mobile).
  All ~90 call sites were classified by type.
- **Native dialogs removed**: 8 `confirm()`/`prompt()` calls replaced by a
  promise-based modal (`confirmDialog` / `promptDialog`) with focus trapping,
  Escape/scrim cancel and danger styling. Destructive actions (erase data, quit
  exam, delete FAQ, revoke certificate, broadcast) still require explicit
  approval.
- **Examination pass celebration** on the result screen: animated success
  check, count-up score, lightweight canvas confetti and a congratulatory
  message. Triggers only on a genuine fresh pass (score ≥ pass mark); never on
  failure, and never replayed when an existing result is re-rendered. Fully
  disabled under `prefers-reduced-motion`.
- Files: `index.html`, `app.js`, `theme-v3.css`, `sw.js`. SW `inzira-v61`.
  Report: `Redesign/PHASE6C_NOTIFICATIONS_REPORT.md`.

## 2026-12-05 — Exam navigator, exam history, mobile drawer, splash (content stays 0.27.0-pilot)
- **Exam question navigator** on the active examination screen: numbered grid,
  answered / current / unanswered states, jump-to-question with answers
  preserved (state read from `exam.answers`; `selectOption` marks the cell
  live). 7 columns at ≤420px.
- **Exam history** on Progress: real stored attempts newest-first (date, score,
  mock number, pass/fail, bar); rows open an attempt detail screen using the
  record's saved `byTopic` breakdown. No fabricated data; local `state.exams`
  model only.
- **Mobile drawer menu**: hamburger below 1024px, clones the live sidebar
  (role- and language-aware), closes by button, scrim, item selection or
  Escape; bottom tab bar untouched.
- **Splash screen**: branded web startup overlay (mark, wordmark, tagline,
  indeterminate bar) removed after first render with JS/inline fallbacks.
- Files: `index.html`, `app.js`, `theme-v3.css`, `sw.js`. SW `inzira-v60`.
  Report: `Redesign/PHASE6B_FEATURES_REPORT.md`.

## 2026-12-05 — Mandatory visual redesign (content stays 0.27.0-pilot)
- Replaced the repetitive rounded-card composition with an art-directed layout
  system across the learner app, admin console and school console
  (`theme-v3.css` + restructured screen markup). New primitives: colour bands,
  editorial page headers, stat strips, open sections, list rows, quick tiles, a
  dark result surface with a score ring, and a real exam-history chart.
- Home, Progress, Mocks, Exam intro/active/result, Practice picker/question/
  summary, Lessons/lesson, Road signs/detail, Profile, Settings, Auth, Payment,
  Help, Receipts, Renewal, Certificates and admin/school shells were rebuilt.
- Fixed: active top-bar icon white-on-white under low-end mode; invisible
  exam-bar Back button; false "No signs found" panel (`[hidden]` override);
  unstyled sign search; tab bar floating mid-page at 720–1023px; hard-coded
  Kinyarwanda navigation labels (now RW/EN/FR).
- Mapping: `Redesign/WIREFRAME_MAPPING.md`; report:
  `Redesign/PHASE6_VISUAL_REDESIGN_REPORT.md`. SW `inzira-v59`.

## 2026-12-04 — Phase 4 measurement + account recovery (content stays 0.27.0-pilot)
- **First-party analytics**: `public.events`, allow-listed `record_events`,
  admin-only `admin_insights`; offline-first client queue in `analytics.js`;
  admin **Insights** tab (activation funnel, daily activity, top events). No
  PII: allow-listed names, scalar props, no free text. Migration/rollback
  `2026-12-04-phase4-analytics.sql`; tests `tools/phase4_analytics_tests.py`
  (9/9). SW `v46`.
- **Password reset**: "Forgot your password?" on sign-in and a set-a-new-password
  recovery screen (`auth.js` + account UI). Needs the Supabase Site URL set to
  the production domain.

## 2026-12-04 — Phase 3 live; content review tooling (content stays 0.27.0-pilot)
- Phase 2 school staff experience **applied to production and deployed**:
  commit `7db764d`, SW `inzira-v44`. DB has `school_me`, `school_overview`,
  `school_payments_mine`, `school_submit_review`, `is_school_owner`,
  `small_count` and the monthly `YYYY-MM` constraint.
- Admin console render-loop fix (`48e3a31`) shipped with it: a slow admin
  request no longer freezes the page.
- Phase 3 (verified learner membership, consent, seat enforcement, roster +
  k-anonymous reports) **applied to production and deployed** (24/24 DB tests +
  UI fixtures): migration/rollback
  `2026-12-04-phase3-learner-membership.sql`, `tools/phase3_school_tests.py`,
  SW `v45`. Design/record: `docs/26-phase3-learner-membership-design.md`.
- Content review tooling and worklists prepared (no content shipped):
  `tools/review.html` now autosaves, supports two review passes and keyboard
  shortcuts, and never writes an empty patch; new `tools/sign-check.html` for
  the 18 redrawn SVGs; `tools/build_heldback_worklist.py` +
  `tools/heldback-worklist.csv` for the 10 held-back records; runbook
  `docs/27-content-review-runbook.md`.

## 2026-12-04 — Phase 2 school staff experience (content stays 0.27.0-pilot)
- Added owner/instructor **Ishuri** entry: sidebar on desktop, Home card on
  mobile, visible only to active school staff.
- School-level overview only: profile, licence dates, seats, attributed/active
  counts with **fewer-than-5 suppression**, and an unverified-data notice.
- Owner-only read-only school payment history and monthly (`YYYY-MM`) review
  submission; instructor sees the overview/licence only.
- No learner names, progress, roster, student detail, reports or learner CSV;
  those move to Phase 3 behind verified membership + consent.
- Migration and rollback:
  `supabase/migrations/2026-12-04-phase2-school-experience.sql` +
  `.rollback.sql`. Tests: `tools/phase2_school_tests.py` (17/17 in a rolled-back
  transaction). Docs: `docs/25-phase2-school-experience.md`.
- Content bundles unchanged; SW `v44`. Not applied to production and not
  deployed.

## 2026-12-03 — Phase 1 school data foundation (content stays 0.27.0-pilot)
- Added `schools`, `school_members` (owner/instructor only), `school_payments`
  and `school_reviews`, with admin-only security-definer RPCs and read-only RLS.
- Added the admin **Schools** tab: school list/detail, create/edit school,
  add/revoke staff, record/decide school payments, create/moderate reviews,
  CSV exports.
- Payment approval updates seats/expiry/status as metadata only; no seat
  enforcement and no learner access change.
- Migration and rollback:
  `supabase/migrations/2026-12-03-phase1-school-foundation.sql` +
  `.rollback.sql`. Tests: `tools/phase1_school_tests.py` (26/26 in a rolled-back
  transaction). Docs: `docs/24-phase1-school-foundation.md`.
- Content bundles unchanged; SW `v43` (app.js/sync.js only).
- Not applied to production and not deployed.

## 2026-12-03 — v0.27.0-pilot (Phase 0.5: free/premium bundles + signed leases)
- **Free bundle** (`data/free.js`): 20 questions, 2 lessons, 10 signs and 8
  images. This is the only content an anonymous visitor downloads.
- **Premium bundle** (`data/premium.enc`): full 394 questions, 16 lessons, 69
  signs and 148 images, encrypted with AES-256-GCM. The ciphertext is public;
  the key is returned only by `get_entitlement()` for an active entitlement.
- **Signed offline lease** (Ed25519, pgsodium): claims include user, plan,
  school, bundle/key id, issued/server time and offline expiry. Paid = 14 days,
  school = 7 days. The app verifies with a public key; editing the lease fails.
- **Client:** premium content is cached in IndexedDB, not the service worker;
  `premium.enc` is network-only. Clearing storage requires an online refresh.
- **Keys:** `private.lease_keys` and `private.content_keys`; setup script
  `tools/setup_content_keys.py`; build script
  `tools/build_phase05_bundles.py`. No secret is written to the frontend.
- **Not deployed:** `data/bank.js`, `data/lessons.js`, `data/signs*.js`,
  `assets/q/` are excluded from Vercel.
- Phase 1 school schema is design-only in
  `docs/23-phase1-school-design.md`.
- Version 0.27.0-pilot, SW `v42`.

## 2026-12-03 — v0.26.0-pilot (Phase 0: security foundation)
- **Profile privilege escalation fixed.** `authenticated` can no longer insert
  profiles or update `plan`, `plan_expires`, `role`, `school_code`, `id` or
  `created_at`. Only `name` and `phone` are writable; a `profiles_guard` trigger
  blocks the rest even if a grant is too broad.
- **Server entitlement.** New `get_entitlement()` returns plan, expiry, school,
  status and a 14-day offline window. The client no longer trusts
  `localStorage` plan flags, `state.premium` or `user_metadata.plan`.
- **School code is server-validated.** `redeem_school_code()` checks a
  temporary server-side allowlist; the browser no longer loads
  `data/schools.js`. Phase 1 replaces this bridge with the schools tables.
- **Old flags retired.** `inzira.plan.v1`, `inzira.plan.expires.v1`,
  `state.premium` and `state.school` are deleted on load and no longer unlock.
- **Payment approval and normal profile updates preserved.** `approve_payment`
  still extends the paid plan; name/phone now sync through a PATCH.
- Residual: the full question bank is still downloaded with the app. The
  content-separation/encryption plan is documented in
  `docs/21-phase0-security-audit.md` and is the next hardening step.
- Version 0.26.0-pilot, SW `v41`.

## 2026-12-03 — v0.25.0-pilot (professional admin console)
- **Admin console** with five tabs: Overview (KPIs, needs-attention, recent
  payments), Payments (MoMo SMS verifier + filter/search/export), Learners
  (directory, filter/search/export), Library (inventory and live link
  coverage), System (version, cache, storage, cloud, security note).
- **Live data only** where the console needs it: payments and the learner
  directory load through the existing Supabase client; the library and system
  tabs work offline. No public learning flow changed.
- **Admin access** is derived from the server `role` and enforced by RLS.
  `profiles_select_admin` (migration `2026-12-03-admin-console.sql`) lets an
  administrator read the directory; learners keep `profiles_select_own`.
  Signing out clears the admin flag and cached console data.
- **Exports** write CSV with a BOM and a formula-injection guard.
- Console entry points: a sidebar item and a top-bar shield, both hidden for
  non-administrators; the Settings card still links to it.
- Version 0.25.0-pilot, SW `v40`.

## 2026-12-03 — v0.24.0-pilot (step 1: sign-picture, speed, docs, priority links)
- **94 more questions linked** (85 exact, 9 auto-reviewed) in
  `data/links.js`: 49 sign pictures from the sign catalogue, 34 priority, 9
  speed, 2 documents. Coverage **117 / 394 = 29.7%**.
- **Nothing forced.** 56 questions were left for the instructor and listed in
  `tools/auto-report.md`: 35 sign pictures with no catalogue entry, 16 needing a
  new block (weight limits, horn range, convoy columns, edge reflectors,
  overload, special permits, trailer, speedometer, narrow-road courtesy), 5
  picture-dependent or key-conflict cases (RW-0042 taxi 75 vs gazette 70).
- **Validation**: `tools/validate_links.py` rejects duplicate ids, unknown
  questions/lessons/blocks and links without a lesson; `--strict` fails while
  any question is unmapped.
- **Reviewer is repo-only**: `.vercelignore` excludes `tools/`; the tool stays
  in the repository. The exported `links.js` refuses invalid rows and keeps
  “needs new block” flags out of the link file.
- Reconciliation: the earlier “371” was every question not yet in `links.js`;
  150 of them are step 1 (sign-picture 84 + speed 13 + docs 10 + priority 43),
  the rest are safety (146), lights (17), sign text (58) and the step-1
  uncertain set.
- Version 0.24.0-pilot, SW `v39`.

## 2026-12-03 — v0.23.0-pilot (exact links layer + first content batch)
- **Per-question links.** New `data/links.js` is now the first source of truth:
  a row there beats the keyword rules and the generated lesson map, so a single
  question can be fixed without touching a whole family. The app quotes the
  article and opens the exact block only from this layer (or a hand rule).
- **New lesson: Amatara y'ikinyabiziga** (vehicle lights), with five blocks —
  visibility, main/dipped beams, indicators, lamp layout and the brake light —
  citing Ingingo 42 and 76–79.
- **First batch done: lights.** All 23 lights questions that had no specific
  rule are linked to one of those blocks (23/394).
- **Review tool for the rest.** `tools/link-review.html` is a local, no-login
  page that shows each question, the correct answer, the current link and the
  top-3 candidate blocks, saves choices in the browser and exports a ready
  `links.js`. `tools/build_link_worksheet.py` also writes
  `docs/link-review.csv` for a paper/Excel review.
- Coverage is reported by the tool: 23 linked, **371 still to review**
  (safety 146, signs 142, priority 43, speed 13, lights 17, docs 10).
- Service-worker cache `inzira-v38`.

## 2026-12-03 — v0.22.1-pilot (the explanation now matches the question)
- **RW-0294** and the rest of the “someone wants to overtake you” class now
  open **Ingingo 21(4)**: move to the right and do not increase speed. They
  previously showed the generic *Umutekano* paragraph about pedestrians and
  ambulances, which had nothing to do with the question.
- Added the block **“Iyo undi ashaka kukunyura”** to the *Kunyuranaho* lesson,
  with the gazette sentence, what to do, an example and a key point.
- The answer panel no longer prints a topic paragraph under **“Icyatumye ukora
  ikosa”**. When a person has mapped the question it says **“Icyo itegeko
  rivuga”** and quotes the article; otherwise it says **“Isomo rikwiye”** and
  introduces the lesson (or **“Icyo wakwiye kumenya”** for the topic fallback).
- Added the hand rule for the being-overtaken class, so RW-0294, RW-0322 and
  RW-0343 all reach the same block.
- Known gap: 258 of 394 questions still rely on the generated lesson map, some
  of which point at the wrong lesson. Those need the content pass described in
  `docs/18-roadmap.md`; this release fixes the reported class and stops the
  false “this is why you erred” label.
- Service-worker cache `inzira-v37`.

## 2026-12-03 — v0.22.0-pilot (Imyitozo: bounded drill + saved questions)
- **Imyitozo is now its own label and screen** (the first tab under Kwiga),
  matching the flow learners expect: a clear **"Tangira imyitozo · 10"** action,
  topic tiles, and a **10-question session** instead of an endless loop.
- Each question has a **bookmark button**. Saved questions live in
  **Ibibazo wabitse**, reachable from the drill and from the session summary;
  they can be practised as a set or removed one by one.
- A session ends with **Imyitozo yarangiye** and the score, then **Subiramo**
  (same topic), **Hitamo ikindi**, or practise the saved set.
- Every answered question still leads to the correct answer, the rule, the
  article and the explaining lesson block; the wrong-answer path is unchanged.
- Fixed: opening the practice tab after finishing a drill no longer traps the
  learner on the old summary.
- Service-worker cache `inzira-v36`.

## 2026-12-03 — v0.21.0-pilot (Ibizamini: 19 practice mocks)
- **New Ibizamini screen and nav item** (sidebar and bottom bar), mirroring the
  obvious flow a learner expects: pick one of **19 mock exams**, the first free,
  the rest behind the plan.
- The 394 verified questions are split into **19 mocks × 20 questions** by
  `tools/build_mocks.py`. Every mock is balanced across the six topics and
  includes picture questions (3–10 each). 380 questions are used; 14 are held as
  a documented reserve. The result is deterministic: rebuilding gives the same
  mocks.
- Each mock is a real 20-question, 20-minute, 12/20 sit, using the existing exam
  engine. Best score and attempts are stored per mock and shown on the tile.
- Home and Stats now send "Tangira ikizamini" to the Ibizamini list, and the
  result screen offers Retry on the same mock.
- **Richer cards**: topic tiles and lesson cards carry a topic colour
  (`TOPIC_ACCENT`) as a strip and a soft tint, and lesson cards show a real
  reading estimate, block count and article numbers.
- `tools/build_data.py` rebuilds the mocks in the same step as the bank;
  service-worker cache `inzira-v35`.

## 2026-12-02 — v0.20.0-pilot (one card system)
- **Consistency pass.** Every content surface now uses the same recipe: same
  18 px radius, same 1 px border, same subtle resting shadow, same 14–16 px
  padding. This covers cards, topic tiles, home tiles, sign cards, lesson rows,
  plans, KPIs and the stats list, which previously mixed 14/16/18 px radii and
  had shadows on some surfaces but not others.
- Grid gaps unified to 12 px; tile titles are 15 px / 650 everywhere.
- **One segmented control.** The Questions/Lessons and sign tabs and the
  auth/language/theme switches used two different styles and two different
  active colours; they now share one, with the brand colour for the active item.
- Replaced the last emoji lock and text arrows in the sign tab and lesson pager
  with the vendored Lucide icons; added back-link and eyebrow helpers so headers
  and back buttons match.
- Tokens: added `--r-md` (12 px) and `--shadow-sm`; documented the single card
  recipe in `docs/19`.
- Service-worker cache `inzira-v34`.

## 2026-12-02 — v0.19.0-pilot (responsive shell, dashboard layout)
- **Desktop gets a real shell**: a 272 px sidebar (Ahabanza, Kwiga, Ibyapa,
  Amanota, Konti, Igenamiterere); the bottom tab bar is removed at ≥1024 px. The
  top bar keeps only account and language.
- **Home is a dashboard**: greeting + streak, one next action, then a two-column
  body — learning path and practice tiles on the left, a sticky 340 px rail with
  readiness, plan and the pilot note.
- **Widths and grids**: 900 px for reading screens, 1120 px for Home and signs;
  topics, signs, plans and tiles fill the width; the lesson list goes two-column
  at 760 px.
- Fixed the onboarding to also hide the sidebar, and the CSS order bug that kept
  the mobile bar visible on desktop.
- Service-worker cache `inzira-v32`.

## 2026-12-02 — v0.18.0-pilot (onboarding + plainer Kinyarwanda)
- **First-run tour**: three skippable screens (what Inzira is, how it works, what
  the free plan gives), shown once and stored in `state.onboarded`.
- **Kinyarwanda rewritten** to the plain register in
  `docs/20-kinyarwanda-style.md`: *Ibyapa* (not *Ibimenyetso*) for road signs,
  *Amanota* (not *Imibare*) for the stats tab, *Uko witeguye* for readiness,
  *Bona byose* for the paid unlock, *Kora iki ubu* for the next action,
  *Icyatumye ukora ikosa* instead of *Icyo wakoze nabi*, and the topic label for
  signs now matches the content.
- **Mock exam button** on home: a beginner's next action points at a lesson,
  which had left no obvious way to start an exam.
- **Result and exam-intro screens** rebuilt on the new tokens, with icons and a
  "what to do now" line that names the weakest topic and links to its lesson.
- Service-worker cache `inzira-v31`.

## 2026-12-02 — v0.17.0-pilot (learning loop + UI foundation)
- **Lessons rewritten** as 15 short paths of 3–4 blocks. Each block has three
  parts: *Icyo itegeko rivuga* (the rule), *Icyo ukora* (what you do), *Urugero*
  (an example). Blocks carry stable ids and anchors.
- **Wrong answers now teach.** The answer panel shows the correct option, the
  topic rule and the article, plus a button that opens the block explaining the
  mistake. Hand-written rules (`data/rules.js`) win; `data/rulemap.js`, generated
  by `tools/build_rulemap.py`, picks the lesson when no rule matches. A
  generated guess never claims to be the exact block.
- **Mock review** links every wrong item to its explanation.
- **Lucide icons** vendored in `data/icons.js` (37 icons, ISC), replacing the
  hand-drawn paths in the tab bar, top bar and home.
- **Themes**: Auto / Light / Dark in Settings, applied before first paint.
- **Home** now leads with one next action (first mock, weak topic, or next
  lesson), then readiness, the learning path, and the unlock card.
- **Free tier tightened**: 10 questions (6 with pictures), 2 lessons, 10 sign
  cards, 1 mock; the picture drill and the exam sign catalogue are paid.
- Service-worker cache `inzira-v30`.

## 2026-12-02 — v0.16.2-pilot (SMS verifier, deployment, docs)
- **Payments are live**: migration applied, `metm2992@gmail.com` promoted to
  `role = 'admin'`, QA account removed, 13/13 live checks passed (own-row insert,
  no self-approval, duplicate FT Id refused, admin approve, no double extension,
  reject frees the FT Id).
- **MoMo FT Id, not a generic transaction number.** The form explains that the
  FT Id (10–11 digits) is the one on both the learner's SMS and the merchant
  statement, and that `ET Id` (`CMZ…`) is not. A pasted `CMZ…` is still accepted
  so nobody is blocked.
- **Amount actually sent** is recorded (prefilled with the plan price), so an
  underpayment is visible to the admin instead of hidden.
- **Paste-the-SMS verifier** in the admin screen: extracts the FT Id and every
  amount, then shows green (approve), red (amount mismatch, reject only) or amber
  (unknown id, lists same-amount claims).
- School seats no longer show a fake expiry date.
- `docs/00`, `15`, `16`, `17`, `18`, `19` added; README and docs 01/02/04/05/08/13
  brought up to date; the old readiness review archived.
- Service-worker cache `inzira-v29`.

## 2026-12-02 — v0.16.0-pilot (consumer payments)
- `payments` table, `profiles.plan_expires` / `role`, `is_admin()`,
  `approve_payment`, `reject_payment`, RLS and grants
  (`supabase/migrations/2026-12-02-payments.sql`, mirrored in `schema.sql`).
- Pay screen: 200 / 700 / 1 500 / 2 500 RWF, MoMo 0781147055 and
  `*182*8*1*857391#`, generated `INZ-XXXXXX` reference, pending status, my
  payments.
- Admin screen with approve/reject.
- Access expiry is enforced offline; a lapsed plan falls back to free.
- Service-worker cache `inzira-v26`.

## 2026-12-02 — v0.15.0-pilot (lessons and exam signs)
- **15 lessons** in `data/lessons.js`, paraphrased from the Official Gazette and
  citing their `Ingingo`. List with read progress, detail with article chips, key
  points, practise-this-topic and prev/next.
- **49-card exam sign catalogue** generated by `tools/build_sign_catalogue.py`
  (`data/signs.bank.js`), with family filters; photos, road markings, mismatched
  keys and duplicate pictures excluded. The 20 teaching cards stay separate.
- **Answer panel** shows the correct option when wrong, the topic rule, the
  article numbers and a link to the lesson (and the sign card for picture
  questions). No invented per-question explanations.
- **Speed limits corrected** to Ingingo 28 (50/40 in town; 80/70/60/50/25
  outside). The old guide said 60/80 and was wrong.
- Language switching now updates `<html lang>` with the rest of the UI.
- Service-worker cache `inzira-v25`.

## 2026-11-25 — v0.14.1-pilot (school enforcement + verified report)
- **Revocation is now enforced on the device.** Every launch re-checks a stored
  school unlock against `data/schools.js`: an expired or `active:false` code
  loses access (falls back to free), and a code removed from the registry is
  dropped. Paid `full` accounts are never affected. Verified with expired,
  disabled, unknown and valid codes, plus a previously-unlocked device.
- **Cohort report verified against the live database**, end to end: a real
  signup through the app's own form wrote `school_code = KIGALI01` via
  PostgREST (RLS intact), the summary counted **1 seat used / 99 left**, and the
  fixture account was deleted afterwards (0 rows left).
- Report columns improved: summary gains `paid_seats`; roster now shows
  `access` (`paid` vs `school`) instead of the raw plan, which is `free` for
  school-seat learners by design.
- `supabase/migrations/2026-11-25-school-code.sql` applied to the live DB:
  `profiles.school_code` + `profiles_school_code_idx` confirmed.
- Service-worker cache bumped to `inzira-v24`.

## 2026-11-25 — v0.14.0-pilot (school program)
- **School registry** moved out of `app.js` into **`data/schools.js`** — one line
  per school (name, seats, expiry, active). Add or revoke a school with no code
  changes.
- **`?school=CODE` auto-unlock** — a school's link/QR
  (`https://menyamategeko.vercel.app/?school=KIGALI01`) unlocks the full app on
  the student's device, fully offline. A welcome toast names the school.
- **Codes expire / can be switched off**; unknown, expired or inactive codes are
  rejected instead of unlocking.
- **School attribution** — the learner's `school_code` is written to their
  Supabase profile (`sync.js: pushProfile`), so usage can be reported per school.
  `loadProfile` degrades gracefully if the column is not yet migrated.
- **`supabase/reports.sql`** — the per-school cohort report: seats used, mocks
  taken, average score, predicted-ready count, weak topics, roster and a seat
  quota check.
- `supabase/schema.sql` gained the `school_code` column + index.
- **Migration applied to the live database** (2026-11-25): `school_code` column +
  `profiles_school_code_idx` verified; all four report queries run and their
  maths was checked against a rolled-back fixture.
- `tools/apply_sql.py` can now apply a migration from a hidden prompt
  (`--prompt`, accepts a full URI or just the password) and reports the
  resulting columns/indexes; `--dry-run` shows the target without connecting.
- Service-worker cache bumped to `inzira-v23` (adds `data/schools.js`).
- New operator guide: `docs/09-school-onboarding.md`.

## 2026-11-25 — promo & canonical domain (no bank change)
- **Public link is now `https://menyamategeko.vercel.app`** (canonical). All older
  aliases (`menyaamategeko`, `inzira-rw`, `inziraapp`, `inzira-mu`) **308-redirect**
  to it, so every spelling and old link lands on the promoted address.
- Added a **link-preview card** (`assets/og.png`, 1200×630) plus Open Graph and
  Twitter `summary_large_image` meta in `index.html`, so pasting the link into
  WhatsApp/Facebook shows a branded card instead of a bare URL.
- No question-bank or app-logic change; app version stays `0.13.0-pilot`.
  Service-worker cache bumped `inzira-v21` → **`inzira-v22`** so installed users
  pick up the new page head.

## 2026-11-25 — v0.13.0-pilot
- **The 18 low-resolution sign images are now vector art.** These study images were
  lifted from tiny bitmaps inside the PDF (a 62 px traffic light, 80 px narrow-road
  signs, a 142 px warning triangle) and could never be sharp — tested at
  200/600/1200 dpi, the extra pixels are just invented. They are replaced by hand-drawn
  SVG in `assets/q/clean/` and wired in through `data/overrides.json`, so
  re-running `tools/parse_questions.py` never overwrites them. Affected questions:
  RW-0200, RW-0224, RW-0225, RW-0226, RW-0227, RW-0241, RW-0337, RW-0338, RW-0340,
  RW-0342, RW-0344, RW-0345, RW-0346, RW-0347, RW-0375, RW-0385, RW-0391, RW-0392.
  Vector art stays sharp at any display size or screen density.
- `tools/build_data.py` treats SVG as resolution-independent, so the image quality
  gate is now **clean** (no soft images reported).
- Service-worker cache bumped to `inzira-v21`.

## 2026-11-25 — v0.12.0-pilot
- **Sharper question images.** `tools/parse_questions.py` no longer renders every
  picture at a fixed 200 dpi — it now matches each image's own resolution
  (clamped to 200–600 dpi). 60 of 145 crops were previously *below* the PDF's
  resolution (up to −53 %, e.g. RW-0245 237 px → 500 px, RW-0358 500 → 635 px);
  total image size grew only 2.26 MB → 2.32 MB. Nothing was degraded.
- The parser now records each picture's native width (`image_native`), and
  `tools/build_data.py` prints a **quality gate** listing images whose source is
  under 160 px — these cannot be sharp and should be replaced (18 shipped
  questions, e.g. RW-0224/0225/0226 and the RW-0337…0347 set at 80 px).
- `tools/build_data.py` now also writes **`data/precache.js`** (the image list).
- **`sw.js` pre-caches all 124 question images** (and the maskable icon), so the
  whole bank works offline right after installation. Cache bumped to
  `inzira-v20`.
- Added **`vercel.json`** (service-worker cache header, manifest MIME type,
  `nosniff`) and **`.vercelignore`** (keeps `docs/`, build tools, raw JSON and
  drafts out of the public deployment) for the public launch.

## 2026-11-24 — v0.11.0-pilot
- **Live cloud backend.** The pilot Supabase project is wired up in
  `data/cloud.config.js`; accounts and progress now sync for real.
- Added `sync.js`: pulls progress on sign-in, merges it with local state
  (best-count per topic, union of seen/exams) and pushes changes (debounced).
- Added `supabase/schema.sql` (profiles, progress, RLS, signup trigger, and the
  role grants) and `tools/apply_sql.py` to apply SQL from the command line.
- Verified end to end against the real project: password sign-in, auto-created
  profile, progress push/pull round-trip, and RLS rejecting a cross-user write.
- Reminder for the pilot: **turn off "Confirm email"** in Auth settings so new
  sign-ups work without a mail server.

## 2026-11-23 — v0.10.0-pilot
- Added **accounts**: register / sign in / sign out / edit profile, with an
  account button in the top bar and a card in Settings. Identity is email **or**
  phone plus a password — no SMS, so no per-message cost.
- Two backends behind one API (`auth.js`): **local** (device-only, default, $0)
  and **cloud** (Supabase free tier), switched by `data/cloud.config.js`.
- Added a **free / full** plan: free = a 60-question spread that *includes 24
  picture questions* + the sign library + 1 mock exam; full = all 394 questions,
  full 124-question picture drill, unlimited mock exams. The school code remains
  the manual unlock.
- New **"Ibibazo bifite amafoto"** practice drill, and Settings now shows the
  content version, image count, and a **"Reba niba hari ibishya"** button that
  clears the offline cache — the cure for a device stuck on an old bundle.
- Fixed the practice picker showing full-bank counts to free users, and made the
  free sample carry pictures (the first 60 by number had none).
- Wrote `docs/08-accounts-and-sync.md` (Supabase setup + SQL).

## 2026-11-23 — v0.9.4-pilot
- Added an in-app entry point for the review page: **Settings → Umwarimu
  (reviewer)**, unlocked with a reviewer code (`UMWARIMU` / `REVIEW2026`), which
  then links to `tools/review.html`. Locked by default, so learners never see it.
- Fixed a JavaScript syntax error in the practice screen that a stale service
  worker cache had been hiding.
- Documented the in-app path and the reviewer codes in `docs/07`.

## 2026-11-23 — v0.9.3-pilot
- The review page can now **upload a sign picture** (max 3 MB) with a live
  preview. The image is embedded in `overrides.json` as a data URL.
- `tools/build_data.py` decodes embedded images and writes them to
  `assets/q/<id>.<ext>`, filling in the path automatically — so a reviewer
  never touches folders.
- Images can also be cleared from the review page.

## 2026-11-23 — v0.9.2-pilot
- Added an editing layer: `data/overrides.json` is applied after parsing, so
  human edits survive re-running the PDF parser.
- `tools/build_data.py` now supports patch / hide / add and per-question
  explanations (`e`), and can promote a previously unusable record once it is
  patched.
- Added `tools/review.html`, a point-and-click reviewer: pick a question, fix
  text/options/answer, hide it, or add new ones, then export `overrides.json`.
- Wrote `docs/07-content-editing.md`.
- Fixed the service worker so it only serves the app shell for the app's own
  navigations (it was swallowing `tools/review.html`).
- App now renders per-question explanations when present, else the topic guide.

## 2026-11-23 — v0.9.1-pilot
- Rewrote the PDF parser to read character font **and colour** through pdfplumber.
  The source marks the correct answer in red, in bold, and/or with parentheses;
  the earlier text-only pass saw only the parentheses and so missed most keys.
- Fixed page-break handling (questions are parsed as one continuous stream) and
  rebuilt spaces that pdfplumber drops between glyphs.
- Option letters in the source are unreliable (a repeated, b skipped). Options are
  now taken in document order and re-lettered a–d.
- Extracted 130 sign images from the PDF and attached them to their questions.
- Runtime bank now includes the image for picture questions and the app renders it.
- Result: **394 verified questions, 124 with sign images**, up from 257.
- Coverage: the PDF holds 397 numbered items, so 394/397 (99.2 %) are usable.

### Still open
- 5 questions (224, 235, 236, 249, 266): the answer choices are pictures, not text.
  They need an "image answer" feature to ship.
- 1 question (390): the source prints no answer key; needs an instructor decision.
- Instructor review of answer keys and Kinyarwanda wording not yet done.

## 2026-11-21 — v0.9.0-pilot
- Parsed `questions-1.pdf` (113 pages, 433 numbered items) into 407 records.
- Status: 257 verified, 74 needs image, 42 needs answer key, 29 bad options, 5 duplicates.
- Built the runtime bundle (`data/bank.js`) from verified records only.
- Wrote 20 original SVG teaching signs with RW/EN/FR text.
- Shipped exam simulator, topic practice, readiness score, school codes.

### Open items
- Items 324–386: no answer key in the source; needs manual keying.
- 74 picture questions: extract and match sign images.
- 29 records with merged options: retype from the PDF.
- Full instructor review not yet done.
