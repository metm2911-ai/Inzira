# Phase 6 — Mandatory Visual Redesign (report)

Date: 2026-12-05 · SW `inzira-v59`
Scope: learner app (all screens), admin console, school console.
Status: **implemented in the running application, verified on rendered screens.**

## 1. Diagnosis

The previous layer (v2) refined tokens but not composition. Every screen was
`.screen-head` followed by a `<div class="stack">` of identical rounded
`.card`-family boxes (`.quick`, `.topic`, `.mock-card`, `.sign-card`,
`.lesson-item`, `.pick-row`, `.admin-block`). The layout pattern never changed,
so the product read as a generic dashboard. Colour, radius and shadow changes
could not fix it.

## 2. Strategy

Introduce an art-directed composition layer (`theme-v3.css`) modelled on the
supplied wireframes and **restructure the screen markup** to use it:

- full-colour navy bands/heroes for home, profile, exam bar and results;
- editorial page headers with a rule, not a box;
- stat strips that put real numbers first;
- open sections divided by rules instead of contained cards;
- list rows for scannable data (topic, lesson, settings, mock, next step);
- compact quick tiles;
- a dark result surface with a score ring;
- a real score-history bar chart from `state.exams`;
- a dark operations sidebar for admin and school.

Generic `.card` still exists but is flattened and is no longer the default
container on the redesigned screens.

## 3. Screens changed in code

`renderHome`, `renderStats`, `renderMocks`, `renderExamIntro`, `renderExam`
(bar), `renderResult`, `renderPracticePicker`, `renderLessons`, `renderLesson`,
`renderPracticeSummary`, `renderSaved`, `renderSigns`, `renderSignDetail`,
`renderProfile`, `renderSettings`, `renderAuth`, `renderRecovery`, `renderPay`,
`paywall`, plus shared helpers `pgHead`, `sectionHead`, `statTile`, `statStrip`,
`lrow`, and `syncChrome` for localised navigation. Admin/school screens inherit
the new shell, KPI strip, panels and tables.

## 4. Accessibility / correctness fixes found during QA

- `html.perf-low .icon-btn` outranked `.icon-btn.on`, making the active account
  button white-on-white. Scoped the active selector to `.topbar .icon-btn.on`.
- The exam-bar Back button was white-on-white under `perf-low`; changed to a
  higher-specificity translucent light-on-navy style.
- A CSSOM quirk dropped `background-color` when `background: var(--x)` and a
  later `background-image` shared a rule; active states now use explicit
  longhands.
- The `hidden` attribute was overridden by `.ui-state { display:flex }`,
  showing a false "No signs found" panel; added `[hidden]{display:none!important}`.
- The sign search field was unstyled; styled as a proper field.
- The legacy 720px sticky tab bar left navigation floating mid-page on short
  screens; it is now fixed below 1024px.
- Navigation labels were hard-coded Kinyarwanda; they now follow RW/EN/FR.

## 5. Verification (rendered, not mockups)

Reviewed at 1280px (desktop), 800px (tablet) and 390×844 (mobile):

- Home: band, 4 stat tiles, 4 tiles, list rows, rail; 0 content `.card`s.
- Progress: stat strip, readiness ring, real 6-bar score chart, topic bars.
- Mocks: next row + numbered grid.
- Exam intro: 3-up facts; active exam: navy bar + question + options.
- Result: dark band, red/green ring, topic bars, next row, review.
- Practice: picker rows + question + answer explanation.
- Lessons + lesson detail; road signs + detail.
- Profile, settings, payment (4 plans), help, receipts, renewal, certificates.
- Admin console: dark rail, identity/role, 11 tabs, 4 KPI tiles, panels.
- No application JS errors (only expected unauthenticated Supabase 401/400
  responses from the seeded fixture).

## 6. Honest limits

- No photography/illustration was added (none exists in the repo); the design
  relies on colour, type, geometry and real data, per the design system.
- The school console was verified structurally (shared shell/KPI/table system)
  rather than with a live school session.
- The admin/school KPI values in the QA fixture are real app data but the test
  session was unauthenticated, so cloud rows show empty states.

## 7. Next

Phase 6 integration & security QA (journeys, tenant isolation, offline,
accessibility) and Phase 7 release prep remain. This pass changed presentation
and layout only; no backend, content or business rule was altered.