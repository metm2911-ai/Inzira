# Roadmap and open decisions

Living document. Ordered by value, not by enthusiasm.

## Done in Phase 4 (measurement + account recovery) — live

- **First-party analytics**: `events` table, allow-listed `record_events`,
  admin-only `admin_insights`; an offline-first client queue (`analytics.js`)
  and an admin **Insights** tab (funnel, daily activity, top events). No PII.
- **Password reset + recovery screen** (`auth.js`, account UI).
- `tools/phase4_analytics_tests.py` (9/9), docs/28. Applied and deployed
  (SW `inzira-v46`).

## Done in Phase 3 (learner membership) — live

- Verified learner membership, versioned + revocable consent, seat enforcement
  at activation, transparency view ("what the school sees"), immediate removal
  from the school view on consent withdrawal.
- Server-recorded `mock_results` for verified indicators; roster + k-anonymous
  aggregates (≥5). Staff **Roster** tab, owner **Requests** tab.
- Entitlement reads memberships first, with the `school_code_info()` bridge as a
  fallback.
- Migration + rollback + `tools/phase3_school_tests.py` (24/24), UI fixtures.
  Design/implementation: `docs/26-phase3-learner-membership-design.md`.
- Applied to production and deployed (SW `inzira-v45`).

## Done in Phase 2 (school staff, school-level only) — live

- Owner/instructor **Ishuri** entry (sidebar desktop, Home card mobile).
- School profile/licence, seats, unverified attributed/active counts with
  fewer-than-5 suppression.
- Owner-only read-only school payments and monthly `YYYY-MM` review submission.
- No learner names/progress/roster; Phase 3 gate is verified membership +
  consent.
- Migration/rollback, `tools/phase2_school_tests.py` (17/17), docs/25.
- Applied to production and deployed (commit `7db764d`, SW `inzira-v44`).

## Done in Phase 1 (school data foundation)

- **School records, owner/instructor memberships, school payments and reviews**
  tables with admin-only security-definer RPCs.
- **Admin Schools tab**: list, detail, create/edit school, add/revoke staff,
  record/decide payments, create/moderate reviews, CSV exports.
- Payment approval updates seats/expiry/status as metadata only — no seat
  enforcement and no learner access change.
- Read-only RLS exposure; explicit revoke of default write grants; learners
  cannot read or write school data.
- Migration + rollback + `tools/phase1_school_tests.py` (26/26 in a rolled-back
  transaction). Implementation record: `docs/24-phase1-school-foundation.md`.
- Not in this phase: school login/dashboard, learner memberships, join/seat
  enforcement, school-owner review submission.

## Done in 0.27 (Phase 0.5 — content separation + signed lease)

- Anonymous visitors download only **20 questions, 2 lessons, 10 signs** and
  their images. The full library is AES-256-GCM ciphertext.
- The content key is released only by `get_entitlement()` for an active paid or
  school entitlement. The key never ships in public JS.
- Offline entitlement is an **Ed25519-signed lease** (pgsodium). Editing the
  cached lease fails verification; paid window 14 days, school 7 days.
- Premium content is cached in IndexedDB; the service worker never precaches
  `premium.enc`.
- Phase 1 school schema is design-only in `docs/23-phase1-school-design.md`.
- See `docs/22-phase05-content-lease.md` for the evidence and limits.

## Done in 0.26 (Phase 0 — security foundation)

- Profile privilege escalation closed: learners can no longer write `plan`,
  `plan_expires`, `role`, `school_code`, `id` or `created_at`; only `name` and
  `phone` are writable. See `docs/21-phase0-security-audit.md`.
- Server entitlement (`get_entitlement`) with a short offline lease; the client
  no longer trusts `localStorage` plan flags, `state.premium` or user metadata.
- School codes are server-validated through a temporary bridge; the browser no
  longer loads `data/schools.js`.
- Payment approval, progress sync and normal profile updates verified.
- Residual: the full question bank is still downloaded; content separation is
  Phase 0.5 (plan in the audit doc).

## Done in 0.25

- **Professional admin console** (Overview, Payments, Learners, Library,
  System). Payments keep the MoMo SMS verifier, now with status filters,
  in-place search and CSV export; the Learners directory adds plan/school/role
  columns, filters, search and CSV export; Library shows inventory and live
  question→lesson coverage; System shows version, cache, storage and a
  security note.
- **Data and access.** The directory reads through `profiles_select_admin`
  (migration `2026-12-03-admin-console.sql`); everything else is unchanged and
  protected by RLS. Signing out clears the admin flag and cached console data.
  Entry points (sidebar item and top-bar shield) are hidden for non-admins.
- No public learning flow changed. Version 0.25.0-pilot, SW `v40`.

## Done in 0.22

- **Imyitozo**: the practice tab is now labelled and shaped like a drill — one
  obvious start, 10 questions, a score at the end, and a retry on the same topic.
- **Saved questions**: bookmark any question during practice; **Ibibazo wabitse**
  lists them and can run them as a set.
- The wrong-answer path is unchanged: correct option → rule → article → the
  lesson block that explains it.

## Done in 0.21

- **Ibizamini**: 19 practice mocks of 20 questions, built from the verified bank
  by `tools/build_mocks.py` (balanced topics, 3–10 pictures each, deterministic).
  The first is free; the rest need a plan. Best score and attempts are kept per
  mock.
- **One obvious flow**: Home and Stats send the learner to the Ibizamini list;
  the result screen retries the same mock.
- **Richer content cards**: topic colour strip + soft tint on topic tiles and
  lesson cards, plus reading estimate, block count and articles on each lesson.

## Open — content pass owed before launch

Runbook: `docs/27-content-review-runbook.md`. Tools: `tools/review.html`
(answer keys + wording, now with autosave/keyboard/two passes),
`tools/sign-check.html` (the 18 redrawn signs), `tools/heldback-worklist.csv`
(the 10 held-back records).

- **Question → lesson link audit.** Precise layer `data/links.js`, reviewer
  `tools/link-review.html` (repo-only; excluded from the deployment), worksheet
  `tools/link-review.csv`, validator `tools/validate_links.py`. Precedence:
  `links.js` → `rules.js` (keyword) → `rulemap.js` (generated lesson).
- **Step 1 done (auto batches).** Scope 150 sign-picture + speed + documents +
  priority questions. **94 linked (85 exact, 9 auto-reviewed), 56 flagged.**
  Coverage after step 1: **117 / 394 = 29.7%**.
- Flagged for the instructor: **35** sign pictures with no sign catalogue entry,
  **16** needing a new lesson block (weight limits, horn range, convoy columns,
  edge reflectors, overload, special permits, trailer weight, speedometer,
  narrow-road courtesy), **5** that depend on the picture or a key conflict.
- **Missing lessons.** Still no lesson for **duties after an accident** (stop,
  secure, report, documents) and no block for **weight/load limits**.
- **Step 2 (instructor):** safety (146) and the flagged sign pictures, then
  write the new blocks. Coverage is not to be called launch-ready until
  `tools/validate_links.py` reports a validated, instructor-checked 100%.

## Done in 0.19

- **New responsive shell**: a 272 px sidebar with the four destinations plus
  Konti and Igenamiterere on desktop; the bottom bar disappears there. Mobile
  keeps the top bar and bottom bar, unchanged.
- **Home is a dashboard**, not a stack of cards: greeting + streak, the next
  action, then a two-column body — learning path and practice tiles on the left,
  readiness/plan/pilot note in a sticky 340 px rail.
- **Widths**: 900 px for reading screens, 1120 px for Home and signs; grids fill
  the space (topics, signs, plans, tiles) and the lesson list becomes two columns
  at 760 px.
- **No horizontal scroll** at 390, 800 or 1280 px (checked in an iframe at each
  width).

## Done in 0.17

- **UI foundation** — Lucide icons vendored, Auto/Light/Dark themes, a home that
  leads with one next action and the learning path.
- **Lessons rewritten** as short blocks (law → what you do → example), with
  anchors; a wrong answer opens the block that explains it when a rule matches,
  or the right lesson when it does not.
- **Free tier tightened** to 10 questions, 2 lessons, 10 sign cards, 1 mock.

## Done in 0.18

- **First-run tour** — three skippable screens explaining what the app is, how
  it works and what is free.
- **Plainer Kinyarwanda** across the UI, following
  [20-kinyarwanda-style.md](20-kinyarwanda-style.md): *Ibyapa* instead of
  *Ibimenyetso*, *Amanota* instead of *Imibare*, *Uko witeguye* instead of
  *Ubushobozi bwo gutsinda*, *Bona byose* instead of *Fungura byuzuye*.
- **A permanent exam button** on home (a beginner's next action points at a
  lesson, which had hidden the mock).
- **Result and exam-intro screens** rebuilt with the new tokens and icons: a
  "what to do now" line that names the weakest topic and links to its lesson.

## Planned — gamification (learner + school layers)

Design: `docs/29-gamification-design.md`.
- **Learner layer**: points/XP, badges, opt-in weekly leaderboards, streaks,
  levels and challenges. Deliberately: no hearts, no leagues, no shaming.
- **School layer (separate)**: consent- and k-anonymity-gated **cohort**
  insights for instructors; no default learner-vs-learner ranking.
- Depends on the guided path (item 1 below) for levels/unlock.

## In progress

### 1. Progressive path (Duolingo-style)

Duolingo works because of five things, and only some of them fit a driving exam:

| Duolingo | Transfers? | What it looks like in Inzira |
|---|---|---|
| One skill at a time | **Yes** | One lesson block at a time, then questions on just that block |
| Immediate corrective feedback | **Yes** | Wrong answer → correct option + the rule + the exact block |
| Spaced repetition | **Yes** | Missed questions return after 1, 3, 7 days |
| A visible path with a next step | **Yes** | 15 units, locked until the previous check is passed |
| Short sessions | **Yes** | 5-question check, 2 minutes |
| Hearts / energy | **No** | It punishes the learner who most needs practice |
| Leaderboards | **No** | No cohort, and it rewards speed over care |
| Cartoon streak pressure | **Partly** | Keep the streak, never shame the learner |

Plan, in order:

1. **Unit check.** Each lesson ends with 5 questions from its topic. 4/5 marks it
   complete and unlocks the next lesson; each miss links to the block that
   explains it. (The data is already there: `data/rules.js`, `data/rulemap.js`.)
2. **Review queue.** Store missed question ids with a due date; a short daily
   review of 5 items, oldest first.
3. **Exam simulation only unlocks at 12/20 twice**, so the mock stays the goal,
   not the first thing a beginner meets.

Not doing: hearts, gems, leagues, lives, timed pressure.

## Next

### 2. Sign-in quality

- Google sign-in.
- Password reset by email.
- Confirm the phone/email format at sign-up.

### 3. Server-side gating (only if worth it)

The client-side gate ships the full bank to everyone. Real gating means serving
questions per entitlement: a small function that returns the bank for a paid
token, and a free bundle for everyone else. This breaks offline-first unless the
paid bundle is cached after first fetch — which is what should happen.

Do this only when revenue justifies the complexity. It is not a small change.

## Later

### 7. Payment automation

Already decided, in this order:

1. ~~Manual SMS verifier~~ — shipped in `0.16.2`.
2. **SMS forwarder** — a spare Android phone forwards MoMo messages to an
   endpoint that approves matching claims. Cheap, real automation.
3. **Merchant API** — the merchant account is ours, so Collections API +
   webhook is available on request. This is the end state.

### 8. Instructor review at scale

- A review queue with two passes: answer key, then Kinyarwanda wording.
- Per-question `article` + `lesson block` fields, so explanations stop being
  topic-level.
- A diff view between the PDF, the bank and the gazette.

### 9. Product depth (only after a pilot proves retention)

- Exam-date countdown and a study plan.
- Printable progress report for the school.
- A "why this answer" text authored per question.

## Open decisions

| # | Decision | Needed by | Owner |
|---|---|---|---|
| 1 | Free tier size (see §4) | before the public push | owner |
| 2 | Lesson tone: formal legal Kinyarwanda or everyday speech | now | owner + instructor |
| 3 | Whether to translate questions to EN/FR | after pilot | owner |
| 4 | Whether to add an in-app help/tour screen | with the UI work | owner |
| 5 | Price of the 90-day plan once the 30-day converts | after 4 weeks of data | owner |

## Explicitly not doing

- A social feed or leaderboard. It costs moderation and adds nothing to passing.
- Ads. They would undercut the "we are not selling your attention" promise.
- Native apps. The PWA installs and works offline; a second codebase is a tax.
- A WhatsApp community run by us. A link and a QR, yes; a group to moderate, no.