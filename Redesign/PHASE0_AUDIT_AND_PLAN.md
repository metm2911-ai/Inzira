# Inzira — Phase 0 Audit & Implementation Plan

**Date:** 2026-12-05
**Scope:** Audit of the existing Inzira repository + live backend, mapped against
the three `Redesign/` specifications, plus the phase plan.
**Status:** Phase 0 deliverable. **No application code, database or content has
been changed for this report.**
**Method:** source inspection, live DB introspection (`zmvxpatscxkvwymthkgc`),
and the existing test suites.

--------------------------------------------------------------------------------

## 0. Executive summary

- Inzira is a **vanilla-JS offline-first PWA** with a **Supabase** backend
  (Postgres + GoTrue + PostgREST + pgsodium). There is **no framework, no
  bundler, no npm, no TypeScript and no Capacitor/Android project** in this
  repository. The specification's note about a "web-based/Capacitor frontend"
  from an APK inspection **does not match this repo** and needs a decision.
- The core product is real and working: accounts, offline content with a signed
  lease, encrypted premium content, lessons, practice, saved questions, road
  signs, mock exams, results, stats, manual MoMo payments, and a school layer
  (staff + verified learner membership + consent) plus first-party analytics.
- Most **"EXISTING — VERIFY AND PRESERVE"** items in the screen spec exist and
  must be preserved during redesign. Most **"NEW — IMPLEMENT"** items are
  **blocked by missing external providers** (SMS/OTP, push, email/SMTP, live
  chat) or by **product decisions**; a few (receipts, FAQ, in-app notifications,
  certificates) are buildable on the current stack.
- The baseline test suites largely pass; **6 assertions now fail only because
  the tests assume an empty database** and real data exists. These are test
  isolation defects, not product regressions (verified below).
- Two real production issues were found: **Supabase Site URL still points at
  localhost** (breaks confirmation/reset emails) and **phone-only cloud accounts
  cannot sign in** (GoTrue password grant is email-based).

--------------------------------------------------------------------------------

## 1. Stack and architecture

| Layer | Reality in this repo |
|---|---|
| Frontend | Hand-written ES5/ES6 in `app.js` (~5.4k lines) + `styles.css` + `index.html`. Single-page **internal view-state machine** (`current = "home" | …`), no router, no framework, no build step. |
| i18n | Inline dictionaries in `app.js` for **RW / EN / FR**; language toggle in the header. |
| PWA / offline | `manifest.webmanifest` + `sw.js` (cache-first, `CACHE = "inzira-v46"`). Premium decrypted content cached in **IndexedDB**. |
| Auth | `auth.js`: two backends behind one API — **local** (device-only) and **cloud** (Supabase GoTrue). Identity is **email or phone + password**; the cloud password grant is email-based. |
| Backend | **Supabase**: Postgres + GoTrue + PostgREST. Project ref `zmvxpatscxkvwymthkgc`. No Edge Functions. |
| Crypto | `pgsodium` extension: Ed25519 lease signing (`private.lease_keys`) + AES-256-GCM content key (`private.content_keys`). Public key in `data/lease.pub.js`; ciphertext `data/premium.enc`; SW never precaches it. |
| Content pipeline | Python `tools/*.py` build `data/bank.js`, `data/mocks.js`, `data/free.js`, `data/premium.enc`, precache lists. |
| Payments | Manual **MTN MoMo** transfer + admin "paste-the-SMS" verifier (`approve_payment` / `reject_payment`). School payments via admin RPCs. |
| Analytics | First-party `public.events` + `record_events()` + admin `admin_insights()` (Phase 4). |
| Hosting | **Vercel** static. Live: `https://menyamategeko.vercel.app` (old domains redirect via `vercel.json`). `.vercelignore` excludes `tools/`, `docs/`, sources, `assets/q/`. |
| Tests | Python DB/security suites in `tools/` (psycopg2, transaction-rollback). `node --check` for JS syntax. **No JS unit tests, no lint, no typecheck, no npm build.** |

### Architecture flow

```
Browser (PWA, offline-first)
  index.html → analytics.js → auth.js → sync.js → app.js
        |                    |          |
        |                    |          └─ PostgREST RPCs (profiles, progress,
        |                    |             payments, school_*, admin_*, events)
        |                    └─ GoTrue (signup / token / recover / user)
        └─ Service worker (cache) + IndexedDB (decrypted premium)
Supabase (Postgres + RLS + security-definer functions + pgsodium)
```

--------------------------------------------------------------------------------

## 2. Screen / route inventory

There are **no URL routes**; screens are internal states. Deep links exist only
for `?school=CODE` (join) and GoTrue `#type=recovery`.

### Learner app
| State | Render fn | Notes |
|---|---|---|
| `welcome` | `renderWelcome` | 4-step first-run tour |
| `home` | `renderHome` | greeting, streak, next step, path, tiles, school card |
| `practice` (picker/active) | `renderPracticePicker` / `renderPractice` | 10-question drills + saved set |
| `saved` | `renderSaved` | bookmarked questions |
| `signs` | `renderSigns` | sign library (69) |
| `sign` | `renderSignDetail` | single sign |
| `mocks` | `renderMocks` | 19 fixed mocks (first free) |
| `exam-intro` | `renderExamIntro` | rules before start |
| `exam` | `renderExam` | timer, 20 questions |
| `result` | `renderResult` | score + review |
| `stats` | `renderStats` | readiness, per-topic, weak topics |
| `lesson` | `renderLesson` | 16 lessons with blocks |
| `pay` | `renderPay` | plans + manual MoMo |
| `paywall` | `paywall()` | locked-content prompt (note: state set but not in the `render()` switch) |
| `account` | `renderAuth` → `renderProfile` / `renderRecovery` | sign in/up, profile, password reset |
| `settings` | `renderSettings` | theme, language, reset, reviewer unlock |
| `school` | `renderSchool` → staff / learner | Ishuri |

### Admin Console (`current = "admin"`, `adminTab`)
`overview`, `insights`, `payments`, `learners`, `schools`, `content`, `system`.

### School Console (`current = "school"`)
- Staff tabs: `overview`, `roster`, `requests` (owner), `payments` (owner),
  `review` (owner).
- Learner view: join request, pending, consent grant/withdraw, "what your school
  sees".

--------------------------------------------------------------------------------

## 3. Existing feature inventory

**Accounts & sync** — local or cloud accounts, profile edit (name/phone only),
cross-device sync (`sync.js` merge/push/pull), password reset (Phase 4).
**Entitlement** — server `get_entitlement()` returns a signed lease + content
key; offline window 14 days paid / 7 days school; free bundle 20 questions / 2
lessons / 10 signs; premium AES-256-GCM.
**Learning** — 16 lessons (blocks + key points), 10-question drills, saved
questions, 69 signs (20 teaching + 49 catalogue), 19 mocks × 20 (first free),
timer, results, review, per-topic stats, readiness bands, streak.
**Payments** — 4 individual plans (200/700/1500/2500 RWF), MoMo + admin SMS
verifier; school payments (admin RPCs).
**School layer** — schools, owner/instructor staff, verified learner membership
with consent, roster/requests/reports, k-anonymity (`small_count`), entitlement
via membership with `school_code_info()` fallback.
**Analytics** — `events`, `record_events`, admin Insights (funnel/daily/top).
**Admin** — payment queue, learners directory, school management, content
inventory, system, insights.

--------------------------------------------------------------------------------

## 4. Role & permission matrix

Roles come from **`profiles.role`** (`learner`, `admin`) and
**`school_members.role`** (`owner`, `instructor`, `learner`). There is **no
"school administrator" or other role**; do not invent one.

| Capability | Anonymous | Learner | School instructor | School owner | Admin |
|---|---|---|---|---|---|
| Free bundle | ✅ | ✅ | ✅ | ✅ | ✅ |
| Own profile (name/phone) | — | ✅ | ✅ | ✅ | ✅ |
| Premium content | — | if entitled | if entitled | if entitled | ✅ |
| Own progress/mocks | — | ✅ | ✅ | ✅ | ✅ |
| Join school / consent | — | ✅ | — | — | — |
| School overview/roster | — | — | ✅ | ✅ | ✅ |
| Approve/revoke learner | — | — | — | ✅ | ✅ |
| School payments/review | — | — | — | ✅ | ✅ |
| Learner directory, all schools | — | — | — | — | ✅ |
| Entitlement/lease/content key | — | ✅ | ✅ | ✅ | ✅ |

Enforcement is **server-side**: RLS on 9 tables + `security definer` RPCs
guarded by `is_admin()`, `is_school_staff()`, `is_school_owner()`,
`can_school_view_user()` (consent-aware). Hiding UI is never the control.

--------------------------------------------------------------------------------

## 5. Data model summary

**Public tables (9):** `profiles`, `progress`, `payments`, `schools`,
`school_members`, `school_payments`, `school_reviews`, `mock_results`, `events`.
**Private schema:** `lease_keys`, `content_keys`.
**Functions (44):** entitlement/lease, profile guard, payment approve/reject,
school helpers, Phase 1–3 school RPCs, Phase 3 learner RPCs, Phase 4 analytics.
**RLS policies (18):** own-row reads for profiles/progress/payments; admin reads;
school reads scoped to membership; analytics admin-only.

Key relationships: `profiles` 1:1 `auth.users`; `progress` 1:1 profile;
`payments` → profile; `schools` 1:N `school_members`; `mock_results` → user;
`events` → user (nullable) with `anon_id`.

Live data now: 3 profiles (2 learners, 1 admin), 2 schools, 1 active
**instructor** membership, 1 individual payment, 22 analytics events, 0
`mock_results`. (Real usage, including a renamed school "ISANGE Driving school".)

--------------------------------------------------------------------------------

## 6. External services / providers

| Provider | Status | Used for |
|---|---|---|
| Supabase | ✅ configured | Auth, DB, RPC |
| pgsodium | ✅ enabled | Lease signing, content keys |
| Vercel | ✅ configured | Hosting |
| MTN MoMo | ⚠️ manual only | Payment claim + admin verification (no API) |
| Email (SMTP) | ❌ not configured | GoTrue confirmation/reset mail (Site URL still localhost) |
| SMS / OTP | ❌ none | Phone OTP (spec 17) — **blocked** |
| Push (FCM/Web Push) | ❌ none | Notifications (spec 21) — **blocked for push** |
| Support chat transport | ❌ none | Support (spec 23) — async inbox buildable |
| Receipt/certificate generation | ❌ none | Buildable server-side (no provider needed) |

--------------------------------------------------------------------------------

## 7. Build, test and baseline results

**No build/lint/typecheck exists** (no npm). "Build" = the Python content
pipeline. **Do not run `tools/build_data.py` during the audit**: it rewrites
`data/bank.js`/`precache.full.js` and stamps today's date, i.e. it mutates
tracked content. Read-only validators were used instead.

### Baseline (2026-12-05)

| Check | Result |
|---|---|
| `node --check` on `app.js`, `auth.js`, `sync.js`, `analytics.js`, `sw.js`, `data/icons.js` | ✅ all exit 0 |
| `tools/validate_links.py` | ✅ valid; coverage **117 / 394 = 29.7%** (safety 0/146, signs 49/142, priority 34/43, lights 23/40, docs 2/10, speed 9/13) |
| `phase0_security_tests.py --applied` | ✅ 14 / 0 |
| `phase05_security_tests.py --applied` | ✅ 6 / 0 |
| `phase2_school_tests.py --applied` | ✅ 17 / 0 |
| `phase1_school_tests.py --applied` | ⚠️ 23 passed, **2 failed** |
| `phase3_school_tests.py --applied` | ⚠️ 23 passed, **1 failed** |
| `phase4_analytics_tests.py --applied` | ⚠️ 6 passed, **3 failed** |

### The 6 failing assertions are test-isolation defects, not regressions

- `phase1`: "learner sees no schools" / "no school_members". The learner profile
  the test picks (`08235d01…`) is now an **instructor** in a real school, so RLS
  correctly lets them see it. The test assumes no membership exists.
- `phase3`: "learner cannot read roster". Same learner is an instructor, so
  `school_roster()` correctly succeeds.
- `phase4`: "admin sees events" (expects 3, table now has 22 real rows),
  "props sanitised" and "funnel counts users" (picks a pre-existing `app_open`
  row / counts all real users).

These fail because the suites read **whatever data exists** rather than seeding
an isolated fixture. Product behaviour (RLS, consent, roster) is correct.
**Recommendation:** make the suites hermetic in Phase 1 (pick fixture users by a
tag, or create-and-rollback their own users) so they are a trustworthy baseline.

--------------------------------------------------------------------------------

## 8. Design-system baseline (existing tokens)

An **established palette exists and must be preserved**:

- Light: `--brand #0b4f8a`, `--brand-2 #083a66`, `--accent #f7c600`, `--bg
  #f4f6fa`, `--card #fff`, `--ink #0f2233`, `--muted #5d7085`, `--line #e2e8f0`,
  `--ok #17784a`, `--bad #c8102e`.
- Dark (`.dark` + `auto` via `prefers-color-scheme`): `--brand #4a9fe0`,
  `--bg #0b1520`, `--card #13202e`, etc.
- `--radius 18px` / `--r-md 12px` / `--r-sm 10px`; two shadows; safe-area var.
- Logo: yellow rounded square + blue road chevron (`assets/icon.svg`).
- There **is** a partial dark theme already → spec says support it only if it
  exists; it does (keep and complete, don't rebuild).
- Breakpoints in use: 560 / 720 / 760 / 860 / 900 / 1024 / 1200 px.
- Reduced-motion already handled (`@media (prefers-reduced-motion: reduce)`).

Gap vs spec: tokens are named `--bg/--card/--ink` not the semantic
`surface.canvas`/`text.primary` set; there is no consolidated component library;
spacing is ad-hoc rather than a 4px scale. **Phase 1 formalises, it does not
replace the brand.**

--------------------------------------------------------------------------------

## 9. Specification → repository mapping

Legend: **E** existing (verify/preserve) · **N** new (build) · **C**
conditional · **B** blocked (external dependency/decision).

### Part A — Learner
| Spec | Item | Status | Note |
|---|---|---|---|
| 3 | Learner home | E | exists; redesign presentation |
| 4 | Welcome/onboarding + role selection | E / C | tour exists; role step conditional on role model |
| 5 | Lessons + detail | E | 16 lessons |
| 6 | Practice selection | E | picker exists |
| 7 | Active practice | E | must not alter answer logic |
| 8 | Saved questions | E | bookmarks exist |
| 9 | Road signs library | E | 69 signs |
| 10 | Sign detail | E | exists |
| 11 | Mock intro | E | rules shown |
| 12 | Active exam | E | timer + 20 q |
| 13 | Results | E | score/review |
| 14 | Performance/progress | E | stats + readiness |
| 15 | Profile/account | E | name/phone edit only |
| 16 | Auth + password recovery | E | reset added Phase 4 |
| 17 | Phone OTP | B | no SMS/OTP provider; also phone-only cloud login broken |
| 18 | Payments/upgrade | E | manual MoMo |
| 19 | Renewal management | N (partial) | manual renewal exists; no management screen |
| 20 | Downloadable receipts | N | buildable from `payments` |
| 21 | Notification centre + prefs | N / B | in-app buildable; push/email blocked |
| 22 | FAQ/help centre | N | buildable |
| 23 | Live support | N | async inbox buildable; no realtime |
| 24 | Certificates/achievements | N / C | buildable; needs eligibility policy + non-official wording |

### Part B — Admin
| Spec | Item | Status | Note |
|---|---|---|---|
| 25 | Admin IA + shell | E | 7 tabs incl. insights |
| 26 | Overview | E | real KPIs |
| 27 | Insights/analytics | E | Phase 4 |
| 28 | Payment management | E | approve/reject + audit (`reviewed_by/at`) |
| 29 | Learner management | E | search/filter/CSV |
| 30 | School management | E | CRUD + members |
| 31 | Content management | E (read-only) | inventory + coverage |
| 32 | System | E | version/cache/storage |
| 33 | Notification management | N / B | needs notifications backend |
| 34 | Support management | N | buildable with 23 |
| 35 | OTP monitoring | B | depends on 17 |
| 36 | Subscription/receipt admin | N | buildable |
| 37 | Certificate admin | N / C | buildable with 24 |
| 38 | FAQ/content admin | N | buildable with 22 |

### Part C — School
| Spec | Item | Status | Note |
|---|---|---|---|
| 39 | Shell + role nav | E | owner/instructor |
| 40 | Overview | E | |
| 41 | Roster | E | verified + consented |
| 42 | Requests | E | owner approve/revoke |
| 43 | Learner detail/performance | E (partial) | inline stats; no separate detail view |
| 44 | Payments | E | owner read-only |
| 45 | Staff/membership mgmt | C | admin-side only; no school self-service |
| 46 | Reviews | E (partial) | owner submit; admin moderates |
| 47 | Join + consent | E | Phase 3 |
| 48 | School notifications/certificates | N / B | depends on consent policy + notifications |

### Part D — Shared
| Spec | Item | Status | Note |
|---|---|---|---|
| 49 | Global loading/empty/error/offline/denied | E (partial) | present but not systematic |
| 50 | Critical journeys | E | all learner school/admin journeys exist except new features |
| 51 | Content/data integrity | E | 394 q / 69 signs preserved |

--------------------------------------------------------------------------------

## 10. Blockers, missing credentials and decisions needed

**Hard blockers (cannot fake):**
1. **SMS/OTP provider** for spec 17/35 — none configured; also choose Rwanda
   coverage/cost. Until then: unavailable, not simulated.
2. **Push/email/SMS delivery** for spec 21 — no provider; in-app notifications
   are possible now, external channels are not.
3. **Supabase Site URL / SMTP** — still `localhost`; confirmation + reset emails
   do not deliver.

**Real defects found (recommend fixing in Phase 1):**
4. **Phone-only cloud accounts cannot sign in** — GoTrue password grant is
   email-based (`auth.js`); signup collects phone but login requires email.
5. **Test suites are not hermetic** (see §7).

**Decisions needing the owner:**
6. **Android/Capacitor**: the spec assumes an APK/Capacitor app; this repo is a
   PWA. Build an Android wrapper, or keep web-only? (Affects "Android-first".)
7. **Renewal policy**: manual (today) vs automatic — spec forbids implying
   automatic unless configured.
8. **Certificates**: eligibility rules + wording ("not a government licence").
9. **Notifications/support/FAQ scope**: which categories/channels to ship.
10. **Role model**: confirm whether any role beyond learner/admin/owner/
    instructor/learner-member is intended (spec 5H).
11. **Security housekeeping**: DB password and Vercel token still un-rotated.

--------------------------------------------------------------------------------

## 11. Implementation plan

Ordering follows the roadmap; dependencies and blockers noted. Each phase:
build → test → apply/deploy with backup, as established.

- **Phase 0 (this report):** ✅ **done.** Audit + baseline + mapping.
- **Phase 1 — Design foundation:** formalise tokens (map existing palette to the
  spec's semantic names), type scale + tabular numerals, spacing/radius scale,
  reusable components (buttons, inputs, badges, tabs, tables, dialogs, sheets,
  progress, empty/loading/error), focus/disabled/loading states, responsive +
  reduced-motion. **Also:** make DB test suites hermetic; fix phone-only login.
  *Deps:* none. *Acceptance:* tokens centralised, components consistent,
  baseline tests green, no behaviour change.
- **Phase 2 — Learner redesign:** shell/nav → home/onboarding → lessons →
  practice → saved → signs → exam → results → progress → profile/auth → payment
  presentation. Preserve evaluation logic, offline, deep links. *Deps:* Phase 1.
- **Phase 3 — Admin redesign:** the 7 verified areas; add new admin areas only
  when their backends exist. *Deps:* Phase 1 + role audit.
- **Phase 4 — School redesign:** overview/roster/requests/payments/reviews/
  consent; enforce consent + cross-school isolation. *Deps:* Phase 1 + consent
  audit.
- **Phase 5 — New features (dependency order):**
  - *5A Notifications (in-app first)* — `notifications` table + prefs; push/email
    **blocked**.
  - *5B Support (async inbox)* — conversations/messages + admin queue. **No
    realtime.**
  - *5C FAQ/help* — articles + admin editing.
  - *5D OTP* — **blocked** (provider).
  - *5E Renewal management* — manual policy; server state.
  - *5F Receipts* — from verified transactions.
  - *5G Certificates* — pending eligibility/wording policy.
  - *5H Role onboarding* — pending role-model confirmation.
- **Phase 6 — Integration & E2E QA:** learner/admin/school journeys, security
  (cross-user, cross-school, privilege escalation, direct API), visual/a11y.
- **Phase 7 — Release prep:** build, migrations + rollback + backup, secrets,
  privacy wording, Android config (if any), rollback plan.

**Recommended first move:** Phase 1 (no external dependencies), including the two
defect fixes, so every later phase builds on a stable, hermetic, tokenised base.

--------------------------------------------------------------------------------

## 12. Risks

- Redesign touching a **hand-written 5.4k-line `app.js`** with no tests is the
  main regression risk → introduce lightweight JS smoke tests in Phase 1.
- Offline/lease/payment logic is security-sensitive; visual changes must not
  touch it.
- New features risk "fake" scope; the spec forbids mock integrations — anything
  without a provider is reported unavailable.
- Content integrity (394 questions / 69 signs) must be preserved; no silent ID
  or answer changes.

## 13. Explicitly preserved (not to be removed)

Local accounts, cloud sync, entitlement/lease, premium bundle, free tier,
lessons, drills, saved questions, signs, mocks/results, stats/readiness, manual
payments, school codes, the whole school layer + consent, analytics, password
reset, offline/PWA behaviour, i18n RW/EN/FR, dark mode, and every existing
security-definer RPC and RLS policy.
