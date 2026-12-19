# Inzira — UI/UX design brief (paste-ready for ChatGPT)

> **How to use:** paste everything from “BEGIN BRIEF” to “END BRIEF” into ChatGPT.
> Optionally attach: `home.png` (the Stitch concept), and screenshots of the current app.
> The goal is UI/UX **ideas and direction**, grounded in what the code already has.

---

## BEGIN BRIEF

You are a senior product designer specialising in mobile-first, offline, low-bandwidth apps for emerging markets. Give me concrete UI/UX direction for the app below. Be opinionated and specific (layouts, hierarchy, components, micro-interactions) — not generic advice. I will feed your ideas into **Google Stitch** to generate screens, so favour ideas that translate to clean mobile screens.

### 1. The product (Inzira)
**Inzira** (“the path”) is a **Kinyarwanda-first driving-theory practice app for Rwanda**. Learners study the highway code, drill questions, sit timed mock exams, and check their readiness before the official national test (booked separately via Irembo). It is **offline-first** and works on cheap Android phones.

Content: **394 verified questions**, **16 lessons**, **69 road signs**, **19 mock exams** (20 questions / 20 minutes; pass = 12/20). First mock is free; the rest need a plan (200/700/1500/2500 RWF for 1/7/30/90 days), or a school code. There is also a practice certificate (issued after ≥3 mocks averaging ≥70%), an admin console and a school console.

### 2. Who uses it
- **Learners**: mostly young Rwandan adults preparing for the driving licence, often on a low-end Android phone, often partly offline, sometimes paying small amounts of mobile money.
- **School staff** (driving schools): owner/instructor who track learners (with consent).
- **Admin** (one operator): manages payments, learners, schools, content review.

### 3. Tech + hard constraints (do not propose changing these)
- Vanilla **HTML/CSS/JS**, **no framework, no build step**. Screens are string templates re-rendered from state. Mobile-first PWA wrapped as an Android app (Capacitor).
- **Offline-first**: works with no network; content is cached.
- **i18n**: Kinyarwanda (default), English, French. Copy shown by default is Kinyarwanda.
- **Low-end Android**: keep it light, avoid heavy animation/large images; respect `prefers-reduced-motion`.
- Accessibility: AA contrast, big touch targets (≥48px), bottom-tab navigation on mobile, sidebar on desktop.

### 4. Current design system (this is what the code already has)
**Colours (light theme):**
- Backgrounds: `--bg #eef1f6`, `--bg-2 #e7ecf4`, surfaces `--card #ffffff`
- Ink: `--ink #0c1f31`, muted `--muted #5a6d84`, lines `--line #e4e9f1`
- Brand navy: `--brand #0b4f8a`, `--brand-2 #093f70`, deep `--navy #0c2c50` / `#0a2340` / `#071a30`
- Accent (signal yellow): `--accent #f7c600`, `--accent-2 #e4b200`
- Status: ok `#12804d`, bad `#d01536`, warn soft `#fff6d6`
- Dark theme exists (bg `#060d17`, brand `#59aaf0`, etc.).
**Type:** system UI stack (Segoe UI / Roboto / system-ui); `.mono` uses a monospace stack. **No custom web font is loaded** (so a Stitch font choice is fine but must ship as a font file or fall back to system).
**Shape/motion:** radius 16 / 12 / 10, soft shadows (`0 10px 30px rgba(12,31,49,.10)`), easing `cubic-bezier(.2,.7,.3,1)`.
**Existing components (CSS classes):** page header (`.pg-head`), sections (`.section`, `.section-head`), stat strip/tiles (`.stat-strip`, `.stat-tile`), list rows (`.lrow`), tiles (`.tile-grid`), readiness ring (`.ring`), bar charts (`.chart`, `.bars`), panels (`.panel`), result surface (`.result-dark`, `.score-ring`), question text/options (`.qtext`, `.options`, `.option`), explanation (`.explain`), exam bar/timer (`.exam-bar`, `.timer`), mock cards (`.mock-grid`, `.mock-card`), sign cards (`.sign-grid`, `.sign-card`), lesson list/body (`.lesson-list`, `.lesson-body`), key box (`.keybox`).
**Navigation:** mobile = bottom tab bar (`Ahabanza, Kwiga, Ibizamini, Ibyapa, Amanota`) + hamburger drawer; desktop = left sidebar.

### 5. Screens that exist today (57)
**Entry:** Welcome/onboarding, Sign in / Register, Password recovery, Profile.
**Learn & drill:** Home, Learn (practice picker), Lessons list, Lesson, Practice question (with right/wrong states + explanation), Practice summary, Saved questions, Road-signs library + sign detail.
**Exams:** Mocks list, Exam intro, **Active exam** (question navigator grid, timer), **Result** (score ring, pass celebration, review), Exam-history detail.
**Progress:** Stats (attempts, average, pass rate, accuracy, readiness ring, per-topic bars, strongest/weakest, history).
**Account/commerce:** Pay (plans + MoMo), Receipts, Renewal, Certificates, Verify certificate, Notifications, Help/FAQ, Support + thread, Settings.
**Admin console:** Overview, Insights, Notifications, Payments, Learners, Schools (+detail/create), Library/Content, **Questions review** (+question detail), Certificates, FAQs (+editor), Support (+thread), System.
**School console:** Overview, Staff, Learner view, Roster (+detail), Requests, Payments, Reviews.

### 6. Current problems I want you to solve
- The UI has felt **generic and “card-soup”**; I redesigned it once but I am still not happy with the UX.
- **Home** does not clearly answer “what should I do right now?”.
- **Result screen** and **Stats** are information-dense; hierarchy is weak.
- **Active exam** must stay distraction-free and thumb-friendly (one question, 4 options, navigator, timer).
- Explanations after a wrong answer must feel **trustworthy and calm**, not cluttered.
- Admin/school consoles are desktop-heavy and should feel like a clean operations tool, not a form dump.

### 7. What I want from you (deliverables)
1. **Critique**: 5–8 specific UX problems with the flows above and why they hurt learners.
2. **Information architecture**: a better IA for the learner app (what belongs in each bottom tab; what should be one screen vs two).
3. **3 distinct design directions** (name each, describe mood, type, colour use, layout signature) — pick the one you recommend and say why, given cheap Android + offline + Kinyarwanda-first.
4. **Screen-by-screen layout** for: Home, Practice question + answer state, Active exam, Result, Stats, Signs, Profile. Describe hierarchy, what is above the fold, and the key components.
5. **Component system**: the 12–16 reusable components we should standardise (with states), and the tokens (type scale, spacing, colour roles) to back them.
6. **Micro-interactions** that are cheap to render and genuinely useful (e.g. answer feedback, streak, readiness), and which to avoid on low-end devices.
7. **Accessibility & low-end** checklist specific to this app.
8. **Kinyarwanda copy** suggestions for the key CTAs and empty states (keep it short and everyday).
9. **10 Stitch prompts**: one per key screen, phrased so Google Stitch produces a clean mobile screen in this style.

Keep answers practical and concrete. Assume the reader will implement in plain HTML/CSS/JS.

## END BRIEF

---

## Appendix A — facts to cite if asked
- 4 languages shipped: Kinyarwanda (default), English, French, plus a Swahili question set exists.
- Pass mark 12/20; exam 20 questions in 20 minutes; 19 mocks; first mock free.
- Plans: 200 RWF / 1 day, 700 / 7 days, 1500 / 30 days, 2500 / 90 days.
- Payment: MTN MoMo **0781147055** / `*182*8*1*857391#`, verified manually by the admin.
- Certificate: “Inzira Practice Certificate”, needs ≥3 server mocks averaging ≥70%, has a public verify code; not a government document.
- Auth: email + Google (Supabase). Roles assigned server-side only.
- Admin can review/correct questions, approve lesson links, and hide a question until verified.

## Appendix B — suggested attachments
1. `home.png` — the current Stitch concept I generated (navy readiness band + yellow CTA).
2. 3–4 screenshots of the live app (Home, Practice answer state, Result, Stats).
3. This brief.
