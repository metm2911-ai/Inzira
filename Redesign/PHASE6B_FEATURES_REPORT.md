# Phase 6B — Navigator, Exam History, Mobile Drawer, Splash

Date: 2026-12-05 · SW `inzira-v60`
Scope: the four items identified as outstanding in `WIREFRAME_MAPPING.md`.
Status: **implemented, tested and verified on rendered screens at 1280px,
800px and 390×844.**

## 1. Exam question navigator

- Added a numbered grid to the active examination screen (`renderExam`):
  one button per question, directly under the session progress bar.
- States: **answered** (navy fill, white number), **current** (yellow focus
  ring), **unanswered** (outlined). State is recomputed from
  `exam.answers` on every render.
- Jumping calls `exam.idx = n; render()`; answers live in `exam.answers`, so
  selections are never lost. `selectOption` also marks the current navigator
  cell answered immediately (no full re-render needed).
- Responsive: 8–16 columns on desktop, 7 columns at ≤420px (44×42px targets).
- Accessible names (`Question N`) and `aria-current` on the current cell.

## 2. Exam history

- Added an **Exam history** section to Progress (`renderStats`), newest first.
  Each row shows the real stored date, score (`score/total`), mock number when
  present, a pass/fail chip, and a progress bar.
- Rows open a new **attempt detail** screen (`renderExamDetail`,
  `current = "exam-detail"`) with the stored score ring and the saved
  per-topic breakdown (`record.byTopic`).
- No attempt is fabricated. Only fields the record actually contains are shown.
- Empty state is the existing first-data state; the section only appears when
  attempts exist.

## 3. Mobile drawer menu

- Added a hamburger button in the top bar (`#menuBtn`), shown only below
  1024px; hidden on the desktop shell.
- The drawer clones the real sidebar at open time, so it always matches the
  current role (school/admin items included only when permitted) and the
  current language.
- Closes by the close button, the scrim (tap outside), selecting any
  navigation item, or `Escape`. Body scroll is locked while open; the bottom
  tab bar is untouched and is covered by the drawer (z-index) rather than
  removed.
- Navigation is now delegated on `document`, so the cloned drawer items share
  the exact same handler as the sidebar and bottom bar.

## 4. Splash screen

- Branded web overlay in `index.html`: Inzira mark, wordmark, tagline and a
  small indeterminate bar on the navy brand gradient.
- Critical colour/opacity rules are inline in `<head>` so it paints before the
  stylesheets finish; the rest lives in `theme-v3.css`.
- It is removed once the first screen has rendered (≈500ms minimum to avoid a
  flash) with a 2.8s JS fallback and a 3s inline fallback, so a startup error
  can never trap the user on it.
- It is a web startup overlay, not a fake native launch screen.

## Files changed

| File | Change |
|---|---|
| `index.html` | splash markup + critical CSS; hamburger; drawer + scrim; inline splash fallback |
| `app.js` | i18n keys (`navigator`, `examHistory`, `menu`, `closeMenu`); navigator render + handler; `selectOption` live state; exam-history section; `renderExamDetail`; `exam-detail` route; `data-q` / `data-exam` handlers; delegated navigation; drawer open/close; splash hide; `syncChrome` labels |
| `theme-v3.css` | splash, drawer, menu button, question navigator, exam-detail styles |
| `sw.js` | cache → `inzira-v60` |
| `data/CHANGELOG.md` | entry |
| Android `www/` | byte-identical copies of the four changed core files |

## Tests performed

Seeded fixture with **7 real stored attempts** (`state.exams` with `byTopic`),
tested in renderer at 1280 / 800 / 390:

**Question navigator**
- 20 cells rendered.
- Answer Q1 → 1 answered, current `1`, Next enabled.
- Jump to Q5 → current `5`, answered stays `1`, Next disabled (unanswered).
- Return to Q1 → option A still `.selected`, Next enabled, cell class
  `qnav-btn answered current`.
- Mobile 390: grid 7 columns, 44×42px cells; answered/current/unanswered all
  distinct.

**Exam history**
- Progress shows `Exam history` with **7 rows** (matches stored records).
- Newest attempt opens `exam-detail`: score ring, 6 stored topic bars, date
  title; back to Progress works.
- No console errors.

**Drawer**
- 390 and 800: menu button visible (`flex`), desktop 1280 hidden (`none`).
- Opens with active item marked and body scroll locked.
- Closes by scrim, close button, and by choosing `Signs` (screen changed,
  drawer closed, bottom bar intact).
- `Escape` handler present; no JS errors.

**Splash**
- Present at first paint with “Inzira / Menya amategeko. Tsinda ikizamini.”
- Gone after the first render (`late:false`); fallbacks in place.

**Screenshots** captured for: desktop navigator, desktop exam history,
desktop attempt detail, mobile drawer, 800px drawer, mobile navigator, splash.
Saved (not committed, to keep the repo text-only) at
`C:\Users\User\AppData\Local\Temp\opencode\phase6b-shots\`:

| File | Screen |
|---|---|
| `01-desktop-exam-navigator.jpeg` | exam navigator, 1280px |
| `02-desktop-progress-stats.jpeg` | Progress, 1280px |
| `03-desktop-attempt-detail.jpeg` | attempt detail, 1280px |
| `04-mobile-drawer.jpeg` | drawer open, 390px |
| `05-mobile-drawer-geometry.jpeg` | drawer geometry check, 390px |
| `06-splash-startup.jpeg` | splash at first paint |
| `07-desktop-exam-history.jpeg` | Exam history section, 1280px |
| `08-mobile-navigator.jpeg` | navigator, 390px |
| `09-tablet-800-drawer.jpeg` | drawer, 800px |
| `10-mobile-navigator-7col.jpeg` | navigator, 390px, 7 columns |

## Honest limitations

- **Exam history is local**: it comes from `state.exams` (capped at 50) and is
  not synced across devices. That is the existing data model; no server history
  table was added.
- **Past-attempt per-question review** is not possible: the stored record keeps
  the score and `byTopic`, not the individual answers. The detail screen shows
  the saved topic breakdown only — it does not reconstruct answers.
- **Splash** is a web overlay (not a native launch screen) and is intentionally
  brief.
- The drawer clones the sidebar at open time; if a role changes while it is
  open, it refreshes on the next open.
- Added three i18n strings; existing untranslated keys were not touched.