# Inzira — Wireframe → Screen Mapping (visual redesign)

Date: 2026-12-05
References: `Inzira-Android-App/Wireframe/wireframe (1..11).jpeg`
Specs: `INZIRA_DESIGN_SYSTEM.md`, `INZIRA_SCREEN_SPECIFICATIONS.md`,
`INZIRA_IMPLEMENTATION_ROADMAP.md`.

> Note: the brief referred to a `design-references/` directory. It does not
> exist in the repository; the supplied wireframes are the 11 images in
> `Inzira-Android-App/Wireframe`, which this mapping uses.

## Why the previous implementation still looked generic

Every screen ended in the same primitive: a 22px-radius white `.card` with the
same border, shadow and padding. Page headers were a single small
`.screen-head`; content was always `<div class="stack">` of `.card`, `.quick`,
`.topic`, `.mock-card`, `.sign-card`, `.lesson-item`, `.pick-row` or
`.admin-block` — all visually identical. Changing colour tokens could never fix
that, because the **composition** was the same everywhere: heading, then a stack
of rounded boxes.

## The new composition system (`theme-v3.css`)

| Primitive | Purpose | Replaces |
|---|---|---|
| `.band` / `.greet` | full-colour navy hero / greeting with progress + CTA | hero card / next-card |
| `.pg-head` | editorial page header: eyebrow, title, subtitle, rule | `.screen-head` |
| `.stat-strip` / `.stat-tile` | row of real numbers, icon + figure + label | `.kpi` / `.stat-list` cards |
| `.section` / `.section-head` | open titled region separated by rules | stack of cards |
| `.lrow` | scannable list rows (icon, title, sub, meta/bar, chevron) | `.pick-row`, `.lesson-item`, list cards |
| `.tile` / `.tile-grid` | compact quick destinations | `.quick` cards |
| `.panel` | flat grouping surface where a container is genuinely needed | `.card` |
| `.result-dark` / `.score-ring` | dark exam-result surface with score ring | `.card score-hero` |
| `.chart` / `.chart-bars` | real score history chart | none (new) |
| `.mock-card` | numbered exam grid with accent edge | identical rounded mock card |
| admin KPI strip / panels / tables | desktop operations workspace | generic card grid |

## Wireframe → app screen → component → change

| Wireframe | Screens covered | App screen / function | Existing component | Required layout change (done) |
|---|---|---|---|---|
| 1 | Exam intro, active exam, navigator, review, success, results, weakness, certificate, next steps | `renderExamIntro`, `renderExam`, `renderResult` | `.card`, `.stat-list`, `.option`, `.score-hero` | Navy exam bar; 3-up stat strip; question-first layout; dark result band with ring; sectioned topic bars; review list on rules, not cards |
| 2 | Profile, progress, exam history, subscription, checkout, payment, help, settings | `renderProfile`, `renderStats`, `renderPay`, `renderSettings`, `renderHelp` | `.card` stacks | Navy profile band + 4 stat tiles; grouped settings rows; plan tiles; payment steps in a flat panel |
| 3 | Admin dashboard, learners, payments, content, schools, analytics, system | `renderAdmin*` | `.admin-kpi`, `.admin-block`, `.admin-tabs` | Dark operations sidebar; identity/role chip; KPI strip with accent edges; dense tables; pill tabs |
| 4 | Splash, onboarding, home, lessons, road signs, practice questions, exam, results, progress, admin, school, settings | `renderWelcome`, `renderHome`, `renderLessons`, `renderSigns`, `renderPractice`, `renderExam`, `renderResult`, `renderStats` | `.card`, `.quick`, `.topic`, `.sign-card` | Home greet band + real progress; quick tiles; sign grid; numbered lesson rows; clean question/answer surface |
| 5 | Kinyarwanda variants of the same journey | all of the above | same | RW/EN/FR chrome labels now switch with the UI (`syncChrome`) |
| 6 | School dashboard, students, staff, memberships, payments, reviews, analytics, settings | `renderSchool*` | `.screen-head`, `.admin-block`, `.admin-table`, `.admin-tabs` | Uses the same dark shell, header, KPI/table system; role-aware tabs |
| 7 | Web/desktop dashboard variant | `renderHome` at ≥1024px | `.home-cols`, `.sidebar` | Real navy sidebar; two-column home with sticky rail; 4-up stat strip; 4-up quick tiles |
| 8 | Desktop admin/school management | `renderAdmin*` | `.admin-block` | KPI strip, panels, horizontal tables, filters |
| 9 | (duplicate of 4, English labels) | as above | as above | as above |
| 10 | (duplicate of 5, Kinyarwanda labels) | as above | as above | as above |
| 11 | Mobile menu, settings, admin, school | `renderSettings`, `renderAdmin`, `renderSchool` | `.card` stacks | Grouped rows, flat panels, dark shell |

## Screens explicitly redesigned in code (not just CSS)

- **Home** — navy greeting band with lesson progress and one primary CTA;
  4-item stat strip; 4 compact quick tiles; learning-path list rows; sticky rail
  with readiness ring + plan.
- **Progress** — 4-item stat strip; readiness ring; **real** last-6-exams bar
  chart (from `state.exams`); topic bars; weak-topic rows.
- **Mocks** — next-mock row + numbered exam grid with accent edge.
- **Exam intro / exam / result** — 3-up facts strip; navy exam bar; dark result
  surface with score ring, topic bars, next-step row and review list.
- **Practice picker / question / summary** — row list with progress bars;
  question-first layout; navy session bar; explained answer panel.
- **Lessons / lesson** — numbered rows with metadata; editorial lesson body
  (law / do / example / trap) with a key-points box.
- **Road signs / detail** — sign-first grid; large sign detail with clean
  explanation.
- **Profile / Settings** — navy profile band + stat tiles; grouped rows and flat
  panels instead of ten stacked cards.
- **Payment** — plan tiles, numbered MoMo steps, copy rows and a highlighted
  reference box.
- **Admin / School** — dark operations rail, identity/role, KPI strip, panels,
  dense tables and pill tabs.

## Functionality preserved

No route, question, answer, explanation, lesson, sign, exam rule, payment or
school rule was changed. Every `data-act` / `data-nav` / `data-topic` /
`data-lesson` / `data-sign` hook is unchanged, so all existing interactions keep
working. The Android `www/` copy is kept byte-identical.

## Responsive / QA notes

- Mobile 390×844: bottom nav fixed, 2-up stat grid, 2-up tiles, readable
  question and options.
- Tablet 800: fixed bottom nav (the legacy sticky rule that left it floating
  mid-page was overridden below 1024px).
- Desktop 1280: navy sidebar, 4-up stat strip, 4-up quick tiles, sticky rail.
- Fixed a CSSOM bug where `html.perf-low .icon-btn` outranked the active state
  (white-on-white icon) and where the exam-bar Back button became invisible on
  low-end mode.
- Dark mode and language switching verified.