# Role-based onboarding walkthrough

Date: 2026-12-23 · SW `inzira-v82` (local, not pushed/deployed)

## Design: coach-mark overlay (replaces the slide carousel)

The first version put the tour on its own `tour` screen. It was replaced with
the pattern used by the TryAIToday Flow Automator Chrome extension:

- The **real app screen stays visible**; the tour is a fixed overlay outside
  `#view` (`#tourOverlay`) with a **spotlight** (`#tourSpot`) cut out around the
  actual control being explained. A large `box-shadow` dims everything outside
  the spotlight.
- A compact **card** (`#tourCard`) sits above, below, or beside the spotlight
  (with viewport clamping and automatic fallback), like the extension's
  `#tourSpot` + `#tourCard` with `pos` and clamping.
- Steps can **open the real screen / tab** first (for example School →
  Requests, or Admin → Schools); the target is scrolled into view and the
  card is positioned against its live rectangle.
- Progress uses **dots** (active pill + done dots). Controls are **Skip**,
  **Back** (hidden on the first step) and a primary **Next** / **Show me
  around** / **Done** button. `Esc` skips, `←`/`→` move between steps, and Tab
  stays inside the card. The app shell is `inert` while the overlay is open.
- First and last steps are centered over a dimmed screen (welcome and “You're
  all set”), matching the extension's centered first/final steps.
- The overlay repositions on resize/scroll and uses the existing theme tokens
  so light/dark themes stay consistent.

There is no `current === "tour"` screen anymore.

## Decisions (confirmed)

- Show the walkthrough **once to existing accounts after release and once to
  each new account**. Completion is stored per account on the device
  (`localStorage` key `inzira.tour.v1.<account-id>`, role → version). The
  stored version is **2**, so a device that saw the earlier draft slide tour
  (version 1 under the same key) still gets the new coach-mark tour once.
  **No database field, no migration, no analytics tracking.**
- Choose the tour from existing permissions only; onboarding never changes
  roles or access:
  1. Inzira admin (`profiles.role='admin'` / `isAdmin()`) → **admin** tour.
  2. Otherwise active school staff membership from `school_me()`
     (`schoolContext`) → **owner** or **instructor** tour.
  3. Otherwise signed-in account / visitor → **learner** tour.
- Multiple roles: the admin or school workspace tour is primary; staff/admin
  get an optional **Show learner basics** link on the final step. Keep the
  existing one-school-per-account behaviour (no school switcher).
- Learner with an active or pending school seat gets the matching seat
  explanation step instead of the generic join step; an active seat whose
  school licence is inactive gets the visibility-paused step.
- Missing staff screen: the final step points to the existing
  **Settings → Help → Support** route and explains that an Inzira admin must
  link the account to the school. No new contact details are invented.
- RW / EN / FR language choice is available inside the first welcome slides and
  inside the tour card. Changing it re-renders the current step and keeps the
  overlay open.
- The tour is skippable on every step and replayable from **Help** and
  **Settings**. Closing restores the screen (and Admin/School tab) the user was
  on before the tour.

## Role detection (`detectTourRole`, `app.js`)

- `!authUser()` → learner (visitor replay).
- `isAdmin()` → admin (primary even if also school staff).
- Cloud non-admin waits until `refreshSchoolContext()` has checked `school_me()`
  (`schoolContextSynced`). Local-mode accounts are learners.
- `schoolContext.schoolId` with role `instructor` → instructor; otherwise owner.
- Anything else → learner.

`maybeAutoTour()` runs after `pullSync()` has loaded the profile and school
context (and after local-mode sign-in). It is skipped on welcome/exam/result/
recovery/exam-intro, marks the primary role as seen when opened, and returns to
Home on finish/skip. Replays from Help/Settings use the current screen as the
return target. Offline cloud accounts that cannot confirm a staff role get the
learner tour with an offline note.

## Steps and real targets

Each step has `screen` / `tab` (the real screen to open), one or more CSS
selectors (`target`; the first visible match is used), and a preferred `pos`
(`auto` chooses top/bottom/left/right from the target's position).

- **Learner (8 steps):** centered welcome → **menu** (visible bottom `.tabbar`
  or desktop `.sidebar .side-nav`) → **Home** next-step button
  (`.home .focus .btn-accent`) → **Learn** next lesson row
  (`#hub-lessons .hub-lesson.next`) → **Mocks** next mock
  (`.mocks .mock-next`) → **Stats** readiness band or empty state → **School**
  (join `.school-join-sees`, pending `.admin-note`, active “What your school
  sees” heading, or licence-paused heading) → centered “You're all set”.
- **Owner (7 steps):** centered welcome → **School** tab bar
  (`.school-tabs`) → Overview KPI cards (`.admin-kpis`) → Requests tab
  (`[data-school-tab="requests"]`) → Learner roster tab → School payments tab
  → centered final step.
- **Instructor (5 steps):** centered welcome → School tab bar → Overview KPI
  cards → Learner roster tab → centered final step (owner-only tabs are never
  shown or targeted).
- **Admin (6 steps):** centered welcome → Admin tab bar (`.admin-tabs`) →
  Schools tab → Payments tab → Questions tab → centered final step.
- Final steps offer **Open Help** (closes the tour and opens Help) and, for
  non-learners, **Show learner basics** (switches the live overlay to the
  learner tour, preserving the return screen).

## Implementation files

- `app.js`: new tour engine (`tourStepsFor`, `tourLearnerSchoolStep`,
  `openTour`, `closeTour`, `tourPrepareStep`, `positionTour`,
  `scheduleTourReposition`, `updateTourCard`, `tourOverlayClick`,
  `tourKeyHandler`, `tourUseRole`, `detectTourRole`, `maybeAutoTour`),
  per-account seen storage, `data-tour` anchors on the learner school blocks,
  welcome language buttons, Help/Settings replay entries, 66 tour strings in
  RW/EN/FR.
- `theme-v3.css`: welcome language row + `#tourOverlay` / `#tourSpot` /
  `#tourCard` coach-mark styles (replacing the old `.tour` slide styles).
- `tools/test_onboarding.js`: static regression checks (spotlight overlay, role
  priority, per-account storage, no DB/analytics, role targets, languages,
  skip/replay, docs).
- No database migration, no analytics allow-list change, no sync/Auth changes.

## Verification (local, not pushed/deployed)

- `tools/test_onboarding.js`: 33 passed, 0 failed.
- `tools/test_school_ui.js`: 36 passed, 0 failed.
- `tools/test_mock_shuffle.js`: 4 passed, 0 failed.
- `tools/test_option_shuffle.js`: 201,623 checks passed.
- `node --check app.js`: passed.
- Browser end-to-end run (localhost, 613×592 viewport) with temporary accounts
  and two temporary schools, all deleted afterward (0 test users, profiles or
  schools remaining):
  - Auto tour opened on sign-in for learner with active seat (8 steps, step 7
    “Your school seat is active” spotlighted the “What your school sees”
    heading), pending learner (step 7 pending note), generic learner (step 7
    “What your school will see” panel), paused learner (step 7 licence-inactive
    heading), owner (7 steps; Requests/Roster/School payments tabs opened real
    content), instructor (5 steps; only Overview and Learner roster tabs
    visible) and admin (6 steps; Schools, Payments, Questions tabs switched).
  - Offline visitor replay showed “School needs internet” with the No
    connection card spotlit.
  - Language switch inside the overlay updated role/title/body (FR then EN)
    without closing the tour.
  - “Show learner basics” switched the owner overlay to the 8-step learner
    tour; Escape returned to the starting screen and restored saved tabs.
  - Help and Settings replay opened the role tour on the respective screen;
    Skip returned to that screen. Final “Open Help” closed the overlay and
    opened Help.
  - Version 2 upgrade check: an account whose local seen map held `1` got the
    new tour once (map updated to `2`), then a second sign-in did not re-open
    it.
  - Measured cards stayed within the viewport, no card horizontal overflow,
    and spotlight targets were found for every online step.
