# Design system

Status: **draft**, written before the UI rebuild. The app does not implement all
of this yet; the gap is listed at the end.

## 1. What the interface has to do

A learner arrives knowing nothing about the app, often on a borrowed phone, in
Kinyarwanda, on a slow connection. Three questions must be answered without
effort:

1. **What is this?** A place to practise the driving-theory exam.
2. **What do I do now?** One obvious next action.
3. **Is it working?** Evidence that they are getting closer to passing.

Every screen is judged against those three. Decoration that does not serve them
is removed.

## 2. Principles

- **One primary action per screen.** If two buttons compete, one is wrong.
- **Show, don't explain.** A progress ring beats a paragraph about progress.
- **Kinyarwanda first.** The layout must survive the longer Kinyarwanda strings;
  never truncate a label to fit.
- **Truthful.** No fake urgency, no invented scores, no "you will pass".
- **Calm colours, strong type.** The subject is serious; the interface should be
  quiet.

## 3. Tokens

Existing variables in `styles.css` are the base. The rebuild keeps the names and
revises the values.

### Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#f4f6fa` | `#0b1520` | page |
| `--card` | `#ffffff` | `#13202e` | surfaces |
| `--ink` | `#0f2233` | `#eef4fa` | text |
| `--muted` | `#5d7085` | `#9fb2c6` | secondary text |
| `--line` | `#e2e8f0` | `#223347` | borders |
| `--brand` | `#0b4f8a` | `#4a9fe0` | primary action |
| `--accent` | `#f7c600` | `#f7c600` | attention, brand mark |
| `--ok` / `--bad` | `#17784a` / `#c8102e` | `#4ecf8f` / `#ff6b81` | feedback |

Only `--brand` and `--accent` are allowed to carry meaning. Everything else is
neutral. Feedback colours are reserved for right/wrong and payment states.

### Type

System stack only — no web fonts, because they cost a round trip on 3G.

| Role | Size | Weight | Line height |
|---|---|---|---|
| Screen title | 26 | 700 | 1.2 |
| Section title | 17 | 650 | 1.35 |
| Body | 15–16 | 400 | 1.5–1.65 |
| Meta | 12–13 | 500 | 1.4 |
| Number (score, price) | 22–40 | 800 | 1.05, tabular |

### Space and shape

- 4 px base; use 8, 12, 16, 18, 24, 32.
- Radius: `--r-sm` 10 (icon tiles, chips), `--r-md` 12 (inputs, options,
  segmented controls), `--radius` 18 (every card), 99 (pills).
- Tap target: 44 px minimum, 48 for the bottom bar.
- Shadow: two levels. `--shadow-sm` is the resting lift for every card;
  `--shadow` is reserved for floating things (top bar, exam bar, the hero CTA).

### One card recipe

Every content surface uses the same recipe so screens do not drift apart:

```css
background: var(--card);
border: 1px solid var(--line);
border-radius: var(--radius);
box-shadow: var(--shadow-sm);
```

This applies to `.card`, `.topic`, `.quick`, `.sign-card`, `.lesson-item`,
`.plan`, `.kpi` and `.stat-list`. Grid gaps are 12 px. Tile titles are 15 px /
650. Do not add a one-off radius, shadow or padding to a single screen; if a new
kind of surface is needed, it is a new shared class in this file, not an inline
style.

## 4. Icons

**Lucide**, vendored. Not a dependency loaded at runtime: a small JS map of only
the icons used, generated once and committed, with the ISC licence text.

```js
// data/icons.js
window.ICON = {
  home: '<path d="..."/>',
  book: '<path d="..."/>',
  // ~24 entries
};
// helper: icon("home", 20) -> inline <svg class="ico">
```

Rules:

- 24×24 viewBox, `stroke="currentColor"`, `stroke-width="2"`, round caps.
- Icons never carry information alone: always a label or an `aria-label`.
- No mixing: no hand-drawn SVG next to Lucide.

Replacement map: home, book-open, map (signs), bar-chart, user, settings, arrow-left,
arrow-right, check, x, clock, lock, unlock, credit-card, copy, refresh, chevron-right,
chevron-left, play, rotate-ccw, alert-triangle, info, shield, smartphone.

## 5. Themes

`state.theme`: `auto` | `light` | `dark`, default `auto`, persisted.

- `auto` follows `prefers-color-scheme`.
- The choice is applied as `data-theme` on `<html>`, and the CSS variables switch
  on that attribute rather than only on the media query.
- A three-way control lives in Settings, not in the top bar.
- Changing the theme must not reload the app.

## 6. Layout

The shell is responsive, not a phone layout stretched onto every screen.

| Width | Shell |
|---|---|
| **< 1024 px** (phone, small tablet) | Top bar with brand and actions, single column, fixed bottom bar: **Ahabanza · Kwiga · Ibizamini · Ibyapa · Amanota** |
| **≥ 1024 px** (desktop) | Fixed left **sidebar** (272 px) with the same five destinations plus Konti and Igenamiterere; top bar keeps only account and language; bottom bar is removed |

Content rules:

- `#view` is capped at **900 px** for reading screens and **1120 px** for Home and
  the sign library, centred in the remaining width.
- **Home** is a dashboard: full-width greeting, then two columns — the next action
  and learning path on the left (up to 1fr), and a 340 px rail on the right with
  readiness, plan and the pilot note. The rail becomes sticky on desktop and
  falls below the main column on mobile.
- Grids fill the available width: topics and signs use
  `repeat(auto-fill, minmax(...))`, the four home tiles become one row on tablet
  and up, and the lesson list becomes two columns at 760 px.
- Nothing may scroll horizontally at any width.
- Content scrolls under the bars; 112 px bottom padding on mobile so nothing hides
  behind the tab bar.
- Cards are for grouped content, not for wrapping every element.

## 7. Components

| Component | Rules |
|---|---|
| `btn` | One primary per view; `btn-soft` for secondary; `btn-ghost` for tertiary |
| `seg` | Two to three options maximum; used for Questions/Lessons and sign groups |
| `chip` | Filters only; never for navigation |
| `option` | Full-width; letter badge; correct/wrong states after answering |
| `explain` | Correct answer first, then the rule, then the article, then links |
| `pay-cta` | Brand background, price on the right, one line of promise |
| `mock-card` | Number, free/locked chip, question count, best score; 2 cols mobile, 3 at 760 px, 4 at 1200 px |
| `topic` | Topic colour strip and tinted icon; progress bar in brand blue |
| `lesson-item` | Topic colour band on the left; title, lede, then minutes · blocks · articles |
| `practice` | One question at a time, 10 per session; bookmark in the bar; answer panel below |
| `saved-item` | Question text + topic, trash button; the whole list can be practised |
| `vcard` | Admin only; green/red/amber with a word, not just a colour |

## 8. Onboarding

First run only, three screens, skippable:

1. **Iki ni iki?** Practice for the driving-theory exam. Not the exam itself.
2. **Ubu buryo bukora gute?** Mock → see your weak topic → read the lesson →
   repeat.
3. **Tangira** — one button: take the first mock, or start free practice.

The onboarding is a screen in `app.js`, not a separate file, so it works offline.

## 9. Accessibility

- Contrast ≥ 4.5:1 for body text in both themes.
- Never colour alone: right/wrong also use a tick/cross and a word.
- Focus ring visible on every interactive element.
- `aria-label` on icon-only buttons; `role="tab"`/`aria-selected` on tabs.
- Text can be zoomed to 200% without clipping.
- Respect `prefers-reduced-motion` for transitions.

## 10. Gap between this document and the app

| Area | Before | Now |
|---|---|---|
| Icons | hand-drawn inline SVG | **vendored Lucide set** (37 icons) |
| Themes | followed the OS only | **Auto / Light / Dark** in Settings |
| Bottom bar | 4 items, Settings on Home | same, Settings via the home tile |
| Onboarding | none | **3 skippable screens on first run** |
| Home | hero + ring + 4 tiles | **one next action, exam button**, ring, path, tiles |
| Lessons | one long scroll | **blocks: law / you do / example, anchored** |
| Wrong answer | topic rule + lesson link | **topic rule + exact block when a rule matches** |
| Free tier | 60 questions, all lessons | 10 questions, 2 lessons, 10 signs |

Still to do: a five-question check that unlocks the next lesson, the spaced-review
queue, and a pass over the remaining screens (settings, pay, stats) with the new
tokens.