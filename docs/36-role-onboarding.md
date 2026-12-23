# Role-based onboarding walkthrough

Date: 2026-12-23 · SW `inzira-v81`

## Decisions (confirmed)

- Show the walkthrough **once to existing accounts after release and once to
  each new account**. Store completion per account on the device
  (`localStorage` key `inzira.tour.v1.<account-id>`, role → version). No
  database field, no migration, no analytics tracking.
- Choose the tour from existing permissions only; onboarding never changes
  access:
  1. Inzira admin (`profiles.role='admin'` / `isAdmin()`) → **admin** tour.
  2. Otherwise active school staff membership from `school_me()`
     (`schoolContext`) → **owner** or **instructor** tour.
  3. Otherwise signed-in account / visitor → **learner** tour.
- Multiple roles: admin or school workspace tour is primary; staff/admin get an
  optional **Show learner basics** link on the last step. Keep the current
  one-school-per-account behaviour (no school switcher).
- Learner with an active or pending school seat gets the matching seat
  explanation step instead of the generic join step.
- Missing staff screen: point to the existing **Help → Support** route and explain
  that an Inzira admin must link the account to the school; no new contact
  details/phone numbers invented.
- RW / EN / FR language choice is available inside the first welcome slides and
  inside the tour.
- Tour is skippable on every step and replayable from **Help** and **Settings**.

## Role detection (`detectTourRole`, `app.js`)

- `!authUser()` → learner (visitor replay).
- `isAdmin()` → admin (primary even if also school staff).
- Cloud non-admin waits until `refreshSchoolContext()` has successfully checked
  `school_me()` (`schoolContextSynced`), so staff are not mistakenly shown the
  learner tour. Local-mode accounts are learners.
- `schoolContext.schoolId` with role `instructor` → instructor; otherwise owner.
- Anything else → learner.

`maybeAutoTour()` is called after `pullSync()` has loaded the profile + school
context (and after local-mode sign-in). It does nothing on welcome/exam/recovery
screens, marks the primary role as seen when opened, and returns to Home on
finish/skip. Replays from Help/Settings use the current screen as the return
target. Offline cloud accounts that cannot confirm a staff role get the learner
tour with an offline note when replayed manually.

## Steps

- **Learner:** welcome/free-vs-paid-or-seat → lessons (Kwiga) → practice
  questions → mock exams (20 q / 20 min / 12/20, shuffled question/option
  order) → results/weak topics + Signs/Stats → school join with code (dynamic
  generic, pending, or active seat explanation) → Help/Support + replay note.
- **Owner:** open My school → Overview → Join requests (approve/decline) →
  Learner roster (scores, weak topics, readiness, recent activity; no contact
  details) → Payments (read-only) & Reviews → missing-screen Help/Support
  guidance + admin-console clarification.
- **Instructor:** open My school → Overview & Learner roster → supporting
  students with learning info → owner-only actions not available → missing
  My school Help/Support guidance.
- **Admin:** admin console entry → Schools → Payments & Learners → Questions &
  Library/Content → other admin tools → missing-console Help/Support guidance.

## Implementation files

- `app.js`: `TOUR_VERSION`, `TOUR_STEPS`, `detectTourRole`, `tourStepsFor`,
  `renderTour`, `openTour`, `finishTour`, `maybeAutoTour`, per-account seen
  storage, welcome language buttons, Help/Settings replay entries, handlers
  (`tour-next`, `tour-prev`, `tour-skip`, `tour-go`, `tour-optional-learner`,
  `open-tour`), RW/EN/FR tour strings, `schoolContextSynced` flag.
- `theme-v3.css`: welcome language row + guided tour layout/responsive styles.
- `tools/test_onboarding.js`: static regression checks (role priority, per-account
  storage, no DB/analytics, role steps, languages, skip/replay, docs).
- No database migration, no analytics allow-list change, no sync/Auth changes.

## Verification (local, not deployed)

- `tools/test_onboarding.js`: 26 passed, 0 failed.
- `tools/test_school_ui.js`: 36 passed, 0 failed.
- `tools/test_mock_shuffle.js`: 4 passed, 0 failed.
- `tools/test_option_shuffle.js`: 201,623 checks passed.
- `node --check app.js`: passed.
- Local browser smoke check: welcome RW/EN/FR buttons switch text; Settings → Guided tour opens learner tour (1/7), Back/Next work, tour language switch updates title, Skip returns to Settings; no console errors.
- Language row layout fix: welcome language buttons are full-width equal thirds (114px at 600px viewport) and tour language buttons size to their label (94/60/66px); measured `scrollWidth <= clientWidth` for all six buttons, so “Kinyarwanda” is no longer clipped.
- Live demo against the current backend (temporary school + learner/owner/instructor/admin accounts, deleted afterward): learner with an active seat got the active-seat step (6/7); owner got the owner tour with “Show learner basics”; instructor got the instructor tour; admin got the admin tour; Help → Guided tour replayed the admin tour and returned to Help on Skip. No test school, profiles or auth users remain.
- `docs/34`, `docs/35` unchanged; tour completion uses no database/analytics.
