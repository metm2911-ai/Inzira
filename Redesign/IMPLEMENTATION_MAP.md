# Inzira redesign — implementation map

Purpose: map each **approved Stitch screen** (visual source of truth) onto the
**existing vanilla HTML/CSS/JS** architecture, so the port is additive and does
not change learning/payment logic. Read together with
`PRODUCT_UIUX_REDESIGN_SPEC.md` and the screens in `stitch/`.

## 1. Existing architecture (what we must preserve)

- **App shell** `index.html`: desktop sidebar + topbar + **mobile tab bar** +
  hamburger drawer + toast region + modal root. Screens render into `#view`.
- **Bottom tabs already match the spec:** `home` (Ahabanza), `practice` (Kwiga),
  `mocks` (Ibizamini), `signs` (Ibyapa), `stats` (Amanota). Profile/account
  (`account`) and `settings` already live in the drawer, not the tab bar. ✅
- **Router:** `render()` in `app.js` (~line 2395) dispatches on `current`.
- **Styling:** `styles.css` (base) → `theme-v2.css` → `theme-v3.css` (current
  theme; holds `:root` tokens for light + dark and is organised into labelled
  sections: PAGE HEADER, NAVY BLOCKS, STAT STRIP, SECTIONS, LIST ROWS, RING,
  CHARTS, PANEL, RESULT DARK, QUESTION, MOCKS, SIGNS, LESSONS, HOME, SEGMENTS,
  CHIPS, BANNER, FORMS, BUTTONS, CARD, STATS, PAY, WELCOME, SCORES, SIDEBAR,
  TOPBAR, TAB BAR, TOAST, ADMIN, DRAWER, EXAM NAVIGATOR, EXAM HISTORY, MODAL,
  CELEBRATION, ADMIN QUESTION REVIEW).
- **Tokens already exist** and match the spec palette: `--brand #0b4f8a`,
  `--navy #0c2c50`, `--accent #f7c600`, `--ink #0c1f31`, `--muted #5a6d84`,
  `--line #e4e9f1`, `--bg #eef1f6`, `--ok #12804d`, `--bad #d01536`,
  radii 16/12/10, shadows, easing.
- **Existing helpers (reuse, don't duplicate):** `pgHead`, `sectionHead`,
  `lrow`, `statStrip`/`statTile`, `uiState`, `ico`, `esc`, `money`, `t` (i18n).
- **Data/logic to keep untouched:** `BANK` (394), `LESSONS` (16), signs (69),
  `INZIRA_MOCKS` (19 × 20), `buildExamQuestions`, `mockUnlocked`, exam timing,
  `readiness()`, `weakTopics()`, `lessonRead`/`lessonLocked`, `isFull`,
  `planExpiryMs`, `recordMockAttempt`, `applyCorrections`, auth, RPCs.

## 2. Screen-by-screen map

| # | Approved screen (Stitch) | Existing renderer | Reuse | Change (additive) |
|---|---|---|---|---|
| 01 | Home | `renderHome()` ~2480 | greeting, `readiness()`, `weakTopics()`, next-action logic, `statStrip` | Lead with one **LearningFocus** band (navy) = current next lesson/progress + single yellow CTA; add compact **MetricStrip** (lessons/questions/avg mock); add **recommendation** row ("Ubutaha wakora iki?"); add **recent activity** list; demote tiles/rail. Keep ring but smaller/optional. |
| 02 | Learning hub | `renderPracticePicker()` ~3166 + `renderLessons()` ~3219 | lesson list, topics, saved | Add a top **continue-learning** band, turn lesson list into numbered **ListRows** with completion ticks, topic-practice rows, saved-questions row. |
| 03/04 | Practice Q + explanation | `renderPractice()` ~3380 | question/options/answer state, rule link, `applyCorrections` | Restyle header (topic + n/N + bookmark), thin progress bar, 48px option rows with letter markers, selected/correct/incorrect states, calm explanation block ("Igisubizo nyacyo"/"Impamvu"/"Ingingo"), primary "Komeza". Split into two interaction states (unanswered vs revealed) as today. |
| 05 | Active exam | `renderExam()` ~2796 | timer, navigator, question build | Exam top bar (title · n/N · mono timer) + thin progress; keep 4 options; keep bottom Inyuma/Komeza + "Soza ikizamini"; make navigator a **bottom sheet**; confirm on unanswered submit. No learning chrome. |
| 06 | Result | `renderResult()` ~2968 | score, pass mark, `recordMockAttempt` data | Outcome header (score/20, "WATSINZE"/"ONGERA UGERAGEZE", pass mark), correct/incorrect counts, one interpretation line, weak-topic action, **expandable review**, "Subiramo ibisubizo" + "Garuka ku bizamini", and the "practice only, not the national exam" line. |
| 07 | Stats | `renderStats()` ~4346 | readiness, attempts, accuracy, per-topic | Readiness band 72% + "estimate" note; group mock metrics; practice accuracy separate; topic bars w/ labels+%; "Ahantu wakongera imbaraga" weak-topic action; history list lower. |
| 08/09 | Signs + detail | `renderSigns()` ~3600 / `renderSignDetail()` ~3674 | sign data, SVG assets, search/filter | Search first; horizontal family chips; two-column **SignTile** grid (our real SVG assets, not placeholders); detail = big sign + meaning + "Icyo umushoferi agomba gukora". |
| 10 | Profile | `renderProfile()` / `renderAuth()` ~4630/… | identity, plan, docs, language, toggles | Grouped **ListRows** with dividers: identity + plan status; documents; language selector RW/EN/FR; notifications; settings; help; sign out. No learning tiles. |
| — | Exams list / intro | `renderMocks()` ~2668, `renderExamIntro()` ~2728 | — | Light restyle to match (next-mock row, free-mock indicator). |
| — | Admin / school | `renderAdmin*`, `renderSchool*` | — | **Work-queue-first** pass (pending actions first) — lower priority, later. |

## 3. New components to add (CSS in `theme-v3.css`, markup via helpers)

`LearningFocus` · `MetricStrip` · `SectionHeading` (exists) · `ListRow`
(exists) · `QuestionOption` (states) · `AnswerFeedback` · `ExamTimer` ·
`QuestionNavigator` (bottom sheet) · `ScoreSummary` · `TopicPerformance` ·
`SignTile` · `StatusChip` · `EmptyState` (exists as `uiState`) ·
`PrimaryAction` (exists as `.btn-primary`) · `BottomNavigation` (exists).

Rule: extend existing classes/tokens; add new classes only where a genuinely
new pattern is needed. No 20px+ radius everywhere; use dividers over cards.

## 4. Notes / gaps found

- **Nav label:** Stitch concepts render a 4-tab bar (and label Learn "Amasomo").
  The real app already has the correct **5 tabs** (Kwiga). No change needed.
- **Sign imagery:** Stitch could not embed our signs, so concepts show broken
  image placeholders. In-app we keep the existing local SVG sign assets.
- **i18n:** every new string must go through `t()` with rw/en/fr keys; no
  hardcoded text.
- **Numbers:** Home metric "3/12 lessons" in the concept is illustrative; wire to
  real `LESSONS.length` (16) and real state.

## 5. Implementation order (incremental, test each)

1. **Home** (biggest clarity win) → visual QA on `_visual.html`.
2. **Practice question + explanation states.**
3. **Active exam** (navigator bottom sheet, timer) + **Result**.
4. **Stats.**
5. **Signs + sign detail.**
6. **Profile** (move account UI into grouped rows).
7. **Exams list/intro** polish, then **Admin/school** work-queue pass.

After each: run the visual fixture, check rw/en/fr and dark theme, confirm no
change to exam/scoring/payment/offline behaviour, then move on.

## 6. What cannot be preserved (to report as encountered)

To be filled during implementation — e.g. any screen whose current DOM structure
is depended on by tests or by event delegation in `app.js`. Report before changing.

## 7. Status (2026-12-19)

All ten approved screens are ported, plus the two remaining map items:

- **01 Home, onboarding/sign-in, 03/04 Practice, 05 Exam, 06 Result, 07 Stats,
  08/09 Signs + detail, 10 Profile** — ported and reviewed (see each
  `stitch/*-redesign.html`).
- **02 Learning hub** — ported; `renderPracticePicker()` is one hub (continue
  band, numbered lessons with ticks/locks, weak-topic row, topic practice,
  image drill, all topics, saved row). `renderLessons()` is a thin alias;
  the separate `Imyitozo/Amasomo` segmented tabs were folded into the hub per
  the approved screen. Review: `stitch/learn-redesign.html`.
- **Exams list + exam intro** — light restyle; navy next-mock row with access
  chip, mock 01 always Free/Ubuntu and all other mocks only Locked/Unlocked,
  sorted/all-mocks section, 3-cell exam facts strip and i18n timer note.
  Review: `stitch/exams-redesign.html`.
- **Admin / school** — work-queue-first pass: Overview starts with a Work queue
  (pending learner payments with direct approve/reject, school pending
  payments, open support, pending question corrections, content coverage,
  directory warning); tabs are work-first with pending badges; schools list
  sorts pending payments first; school detail shows payments before members;
  school staff overview starts with its Work queue (join requests, pending
  school payments, monthly review) and loads request counts for badges.
- **Option shuffling** — `options.js` re-letters combination answers after
  shuffling; `tools/test_option_shuffle.js` (201,623 checks). `options.js` is
  in `sw.js` CORE and the cache version was bumped to `inzira-v67`.
