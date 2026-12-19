# INZIRA — PRODUCT UI/UX REDESIGN SPECIFICATION

Status: **AUTHORITATIVE** direction (adopted 2026-12-08). Supersedes the earlier
"Roadbook" note in `UIUX_DIRECTION_CHATGPT.md`.
Direction name: **Civic Learning**.

Design objective: Create a distinctive, premium, Kinyarwanda-first driving
education application that feels purpose-built rather than AI-generated.

Platform: Mobile-first Android PWA / Capacitor
Primary users: Rwandan driving-theory learners
Design priority: Clarity → Learning effectiveness → Accessibility → Visual quality → Performance

---

## 1. UX CRITIQUE — THE PROBLEMS TO SOLVE

These are the eight UX problems I would prioritize.

1. **Home does not provide a clear next action.**
   A dashboard with statistics, shortcuts, cards and announcements forces learners to decide what matters.
   Why it hurts: A learner who opens the app to study should not have to navigate through several sections before finding something useful.
   Solution: Introduce a prominent "Continue learning" area with one primary action based on the learner's activity.
   Examples:
   - An unfinished lesson → Continue lesson.
   - A weak topic → Practice that topic.
   - No previous activity → Start learning.
   - Good progress → Try a mock exam.
   The home screen should recommend one primary action, not present six equally important buttons.

2. **Too many elements compete for attention.**
   Statistics, progress indicators, learning shortcuts and subscription information can all become equally prominent.
   Why it hurts: Learners struggle to identify the most important information.
   Solution: Use three levels of visual hierarchy:
   1. Primary: What should I do now?
   2. Secondary: How am I progressing?
   3. Tertiary: Other learning resources.
   Not every piece of information deserves a container.

3. **Result screens communicate scores without enough guidance.**
   Showing 15/20 and a pass badge is not sufficient.
   Why it hurts: Learners need to understand what they got wrong and what to do next.
   Solution: Present the score first, followed by:
   - Pass/fail status.
   - Questions answered correctly.
   - Questions requiring improvement.
   - Weakest topic.
   - A clear review action.
   - Recommended next practice.
   The result screen should transition naturally into the next learning activity.

4. **Stats screens overwhelm learners.**
   A dashboard containing average scores, accuracy, attempts, pass rate, readiness rings, charts and history can become difficult to interpret.
   Why it hurts: Learners see numbers without understanding what those numbers mean.
   Solution: Organize progress into three questions:
   - Am I improving?
   - What am I good at?
   - What should I improve?
   Move detailed history and topic breakdowns below the main summary.

5. **Practice explanations do not establish enough trust.**
   A wrong answer is a learning opportunity, not a failure.
   Why it hurts: Visually aggressive red feedback, multiple boxes and excessive information can discourage learners.
   Solution: Separate the answer result from the explanation.
   Use:
   - A clear correct/incorrect status.
   - The correct answer.
   - A short explanation.
   - A relevant road rule or reference when available.
   - A next-question action.
   Keep the explanation calm, readable and factual.

6. **Active exams risk unnecessary distractions.**
   The examination interface has a very different purpose from the learning interface.
   Why it hurts: Navigation, promotional elements, progress statistics and decorative components compete with concentration.
   Solution: Use a dedicated examination layout.
   Only show:
   - Exam progress.
   - Countdown timer.
   - Question.
   - Four answer options.
   - Question navigator.
   - Finish action.
   No marketing, unrelated navigation or learning recommendations during the exam.

7. **Cards are being used as the default layout solution.**
   Cards are useful for grouping related content, but they should not be the structural foundation of every screen.
   Why it hurts: Repetitive containers make different types of information look equally important.
   Solution: Introduce multiple layout patterns:
   - Editorial sections.
   - Horizontal progress indicators.
   - Full-width action areas.
   - Compact list rows.
   - Segmented controls.
   - Inline status labels.
   - Minimal charts.
   - Image-led road-sign grids.
   Use cards only when grouping information genuinely improves comprehension.

8. **Admin and school interfaces are designed around forms instead of operations.**
   An operations tool should help administrators understand what needs attention.
   Why it hurts: A collection of forms, tables and buttons makes important operational tasks difficult to prioritize.
   Solution: Build task-oriented consoles with:
   - Pending actions.
   - Payment exceptions.
   - Content awaiting review.
   - Learner activity.
   - School performance.
   - Search and filtering.
   On mobile, use stacked operational lists instead of shrinking desktop tables.

---

## 2. INFORMATION ARCHITECTURE

Keep the existing five bottom navigation destinations, but give each one a clear purpose.

### Bottom navigation

**01 — Ahabanza (Home)** — Personal learning dashboard.
Contains: Greeting and learner identity; Recommended next action; Learning progress; Daily learning encouragement; Recent activity; Quick access to important learning resources.
This should answer: *What should I do right now?*

**02 — Kwiga (Learn)** — All structured learning activities.
Contains: Lessons; Practice questions; Topic-based practice; Saved questions; Continue learning; Learning completion indicators.
Use one main learning hub, with dedicated detail screens for lessons and practice.
Suggested structure: Learn → Choose activity → Choose topic → Practice.
Do not create separate bottom navigation destinations for every learning feature.

**03 — Ibizamini (Exams)** — Examination preparation.
Contains: Mock examinations; Free mock indicator; Subscription access information; Exam instructions; Active examination; Results; Examination history.
Keep exam instructions separate from the active examination.
The active exam must have its own distraction-free layout.

**04 — Ibyapa (Road Signs)** — Visual traffic-sign learning.
Contains: Sign categories; Search; Sign library; Sign details; Meaning and explanations.
Make the sign library visually driven rather than presenting signs as ordinary text rows.

**05 — Amanota (Progress)** — Performance and readiness.
Contains: Overall learning progress; Average mock score; Examination pass rate; Topic strengths and weaknesses; Learning history; Certificate eligibility.
Keep detailed historical examination results accessible from here.

### Profile and account navigation
Do not use another bottom navigation destination.
Access Profile through the avatar or account menu.
Profile contains: Personal information; Language; Subscription; Receipts; Renewal; Certificates; Notifications; Help and support; Settings; Sign out.
This keeps the five primary navigation destinations focused on learning.

### Screen consolidation recommendations

Keep distinct screens when they serve genuinely different tasks.

| Existing screens | Recommendation |
|---|---|
| Learn + practice picker | One learning hub with distinct sections |
| Lesson list + lesson detail | Keep separate |
| Practice question + explanation | Same screen, two interaction states |
| Mocks list + exam intro | Keep separate |
| Active exam + navigator | One integrated examination interface |
| Result + answer review | One result page with expandable review |
| Stats + history | One progress hub with separate history detail |
| Signs + sign detail | Keep separate |
| Profile + settings | Profile hub with dedicated settings screen |
| Pay + receipts + renewal | Keep distinct transactional screens |
| Admin + school consoles | Separate role-based workspaces |

Do not force unrelated operations into one giant screen.

---

## 3. THREE DISTINCT DESIGN DIRECTIONS

I would explore three visual directions in Stitch before committing to the final design.

### Direction A — Civic Learning (RECOMMENDED)

Mood: Confident, trustworthy, educational, modern and distinctly Rwandan.
Think of a professional public-service learning product combined with the polish of a premium educational application.

Visual language:
- Deep navy as the primary brand foundation.
- Signal yellow for important actions and active states.
- White and very light blue-grey surfaces.
- Green for success.
- Red reserved for errors and incorrect answers.
- Minimal shadows.
- Strong typography.
- Generous but efficient spacing.

Layout signature:
- Large, editorial page headings.
- One prominent learning action.
- Horizontal progress indicators.
- Structured content sections.
- Strongly differentiated lesson and exam interfaces.
- Road signs displayed as recognizable visual objects.

Avoid putting every section inside a rounded white container.

Typography: Use the system font stack initially.
- Heavy headings.
- Medium-weight section titles.
- Comfortable body text.
- Monospaced numbers for timers and scores.

Why I recommend it: It works particularly well for:
- Low-end Android devices.
- Kinyarwanda-first interfaces.
- Offline learning.
- Long study sessions.
- Users who need confidence and clarity.
It also fits the existing Inzira brand colours without requiring a complete visual identity replacement.

### Direction B — Editorial Academy
Mood: Refined, intellectual, content-focused and premium.
Inspired by editorial learning platforms and modern digital publications.
Visual language: Cream or warm-white backgrounds; Navy typography; Yellow used sparingly; Large typography; Strong section dividers; Minimal decorative elements.
Layout signature: Numbered lessons; Large chapter titles; Content-led layouts; Progress shown as a subtle line or percentage; Road signs presented in a clean visual catalogue.
This direction would make learning feel more like studying a professionally produced driving handbook.
Risk: It could become too text-heavy if the lesson layouts are not carefully structured.

### Direction C — Modern Mobility
Mood: Energetic, technical, youthful and performance-driven.
Inspired by modern mobility applications and digital navigation products.
Visual language: Dark navy surfaces; Bright blue accents; Signal yellow; Strong numerical displays; Compact progress indicators; High-contrast examination screens.
Layout signature: Performance-focused dashboard; Distinctive score visualization; Topic mastery indicators; Compact learning modules; Bold examination countdown.
Risk: Too much emphasis on performance and data could make the app feel like a statistics dashboard rather than a learning companion.

### Final selection
**Civic Learning wins.**
Use Civic Learning as the main design system, borrow the editorial content layouts from Direction B and selectively use the performance visualization techniques from Direction C.
Do not combine all three equally. Civic Learning should remain the recognizable identity of Inzira.

---

## 4. SCREEN-BY-SCREEN DESIGN SPECIFICATION

The following are the seven most important screens to redesign.

### A. HOME — AHABANZA
Design objective: Answer "What should I do next?" within three seconds.

Layout — Top area:
- Small Inzira brand mark.
- Greeting: "Muraho, [Name]".
- Profile avatar.
- Optional offline/sync indicator.
Do not waste the first third of the screen on a large decorative welcome banner.

Primary learning area — A distinctive full-width learning focus section.
Example:
```
CONTINUE LEARNING
Amategeko y'Umuhanda
Lesson 04 — Ibyapa biburira
Progress: 65%
[ Komeza kwiga ]
```
This area should change according to learner activity.
If the user has never studied before: "Tangira urugendo rwawe rwo kwiga." → [ Tangira kwiga ]
If the user has completed lessons but struggles with a topic: "Reka twongere imyitozo ku byapa." → [ Kora imyitozo ]

Progress section — Show three compact indicators: Lessons completed; Questions practiced; Average mock score.
Do not make these three large dashboard cards. Use a compact horizontal metric strip.

Learning recommendation — A small section titled "Ubutaha wakora iki?"
Show one recommended learning activity.

Recent activity — A simple list: Last lesson; Last practice; Last mock exam.

Above the fold: 1) Greeting; 2) Primary learning action; 3) Learning progress.
The user should see a useful next action without scrolling.

Important behavior: The primary action must be personalized using actual local activity data.
Do not show "Continue lesson" when no lesson has been started.

### B. PRACTICE QUESTION + ANSWER STATE
Design objective: Make answering and understanding questions effortless.

Question state:
Top: Back navigation; Topic label; Question number; Compact progress indicator.
Middle: Large question text; Optional road-sign image or diagram; Four answer options.
Each answer should be a full-width touch target with: Option letter; Answer text; Clear selected state.
Avoid making the option look like a tiny radio button.
Bottom: Optional bookmark action; Submit/check answer action.

Correct-answer state:
- Subtle green status.
- "Igisubizo ni cyo."
- Brief explanation.
- Continue button.

Incorrect-answer state:
- Subtle red status, not an aggressive red screen.
- "Igisubizo si cyo."
- Display the correct answer.
- Show a calm explanation.
Example:
```
Igisubizo nyacyo: B
Impamvu:
"Ikimenyetso kigaragaza ko ugomba kugabanya umuvuduko no kwitondera umuhanda."
[ Komeza ]
```

Interaction:
- After selecting an option: Highlight the selected option. Allow the learner to change it before submission.
- On submission: lock the answer; reveal the explanation; update progress locally.
Do not automatically advance before the learner has had time to read the explanation.

### C. ACTIVE EXAMINATION
Design objective: Create a calm, focused examination environment.
This is the most important screen to get right. It should not look like the regular learning interface.

Layout:
Top examination bar — Left: Exam title or number. Center: Question progress. Right: Countdown timer.
Timer should use monospaced numerals to avoid shifting as numbers change.
Progress indicator — A thin horizontal progress bar.
Question area — Large, readable question text. Optional illustration or road-sign image.
Answer area — Four vertically stacked answer options. Each option: Minimum 48px height; Clear selected state; Large text; Comfortable spacing.
Question navigator — Use a compact numbered grid. Answered questions; Current question; Unanswered questions; Marked-for-review questions.
The navigator should open as a bottom sheet on mobile rather than occupying half the screen permanently.
Bottom action area — Previous; Next; Finish exam.
Finish should trigger a confirmation dialog showing unanswered questions if any.

Examination behavior:
- 20 questions.
- 20-minute countdown.
- Pass threshold: 12/20.
- Autosave answers locally.
- Restore an interrupted examination where technically possible.
- Never depend on network connectivity to answer questions.
- Prevent accidental submission.
- Handle app backgrounding and Android process termination carefully.

The exam should not contain: Advertisements; Learning recommendations; Subscription promotions; Unrelated navigation; Decorative animations.

### D. EXAM RESULT
Design objective: Communicate the outcome immediately and guide the learner's next action.

Layout:
Outcome header — Large result:
```
15/20
WATSINZE
```
or
```
9/20
ONGERA UGERAGEZE
```
Use green and red status accents respectively. Do not rely on colour alone.

Score explanation:
- Correct answers: 15.
- Incorrect answers: 5.
- Pass requirement: 12.

Performance interpretation — Example: "Urimo gutera imbere. Ongera wibande ku bimenyetso byo mu muhanda."
This text should be generated from actual performance, not randomly selected encouragement.

Weak topic — Display the weakest topic with a clear action:
"Subiramo ibimenyetso biburira." → [ Kora imyitozo ]

Answer review — Expandable question list. Each row should show: Question number; Correct/incorrect status; Topic; Expand to see the explanation.

Bottom actions:
Primary: [ Subiramo ibisubizo ]
Secondary: [ Garuka ku bizamini ]

Important distinction: Passing a mock exam does not mean the learner has officially passed the national driving examination.
Use wording that clearly distinguishes practice performance from official certification.
Certificate eligibility should also remain separate: three or more mocks averaging at least 70%.

### E. STATS — AMANOTA
Design objective: Transform performance data into understandable learning advice.

Layout:
Header — "Iterambere ryanjye"
Subtitle — "Reba uko urugendo rwawe rwo kwiga ruhagaze."

Main progress section — A prominent readiness indicator. Use a large but simple circular progress graphic or horizontal scale. Label it "Kwitegura ikizamini". Show the percentage and explain how it is calculated.
Important: This is an Inzira estimate, not an official prediction or guarantee of passing.

Performance metrics — Three compact metrics: Average mock score; Pass rate; Questions practiced.

Topic performance — Show horizontal bars. Example:
| Topic | Performance |
|---|---|
| Ibyapa | 85% |
| Amategeko | 72% |
| Umutekano | 55% |
Use clear labels and percentages.

Improvement recommendation — A highlighted but restrained section: "Ahantu wakongera imbaraga". Show the weakest topic and an action to practice it.

History — A chronological list of mock attempts. Keep detailed historical examination results on a separate screen.

Avoid: Multiple circular charts; Complicated graphs; Decorative analytics; Unexplained percentages; Showing the same metric in three different places.

### F. ROAD SIGNS — IBYAPA
Design objective: Make road-sign recognition visual, memorable and easy to browse.

Layout:
Header — "Ibyapa byo mu muhanda". Search field.
Category navigation — Use horizontally scrollable category chips or a compact category list. Examples: Ibyapa biburira; Ibyapa bibuza; Ibyapa bitegeka; Ibyapa biyobora.
Sign library — Use a two-column visual grid. Each sign should have: White or neutral visual background; Large centered sign illustration; Short sign name; Category label.
Do not place unnecessary text inside each sign tile.

Sign detail — When opened: Large sign illustration; Sign name; Meaning; What the driver must do; Relevant practical example.
Example:
```
"Umuvuduko ntarengwa"
"Ntugomba kurenza umuvuduko ugaragajwe kuri iki cyapa."
```
Use the verified official content as the source of truth.

Important: The sign illustrations should remain legible on small Android displays. Prefer local SVG assets or lightweight images.

### G. PROFILE
Design objective: Make account management understandable without mixing it with learning.

Layout:
Identity section — Avatar or initials; Full name; Account status.
Learning account — Current subscription; Expiry date; Renewal action.
My documents — Certificates; Payment receipts.
Preferences — Language; Notifications; Theme; Accessibility options.
Support — FAQ; Contact support.
Account actions — Edit profile; Sign out.

Use grouped list sections with separators rather than individual cards for every setting.
The language selector must support Kinyarwanda, English and French.

---

## 5. REUSABLE COMPONENT SYSTEM

Standardize these 16 components.
Do not create a new visual treatment every time a screen needs an action.

| # | Component | Purpose | Important states |
|---|---|---|---|
| 1 | AppHeader | Page title and actions | Default, back, profile |
| 2 | BottomNavigation | Main navigation | Active, inactive |
| 3 | PrimaryAction | Main CTA | Default, pressed, disabled, loading |
| 4 | LearningFocus | Recommended activity | New, in progress, completed |
| 5 | ProgressIndicator | Learning completion | Empty, partial, complete |
| 6 | MetricStrip | Compact statistics | Normal, warning |
| 7 | SectionHeading | Content hierarchy | With action, without action |
| 8 | ListRow | Navigation and settings | Default, selected, disabled |
| 9 | QuestionOption | Answer selection | Default, selected, correct, incorrect, locked |
| 10 | AnswerFeedback | Result and explanation | Correct, incorrect |
| 11 | ExamTimer | Examination countdown | Normal, warning, critical |
| 12 | QuestionNavigator | Question selection | Current, answered, unanswered, flagged |
| 13 | ScoreSummary | Exam outcome | Passed, failed |
| 14 | TopicPerformance | Topic mastery | Strong, average, weak |
| 15 | SignTile | Road-sign catalogue | Default, bookmarked |
| 16 | StatusIndicator | Connectivity and status | Online, offline, syncing, failed |

Component design rule — Each component should have:
- One primary purpose.
- Predictable spacing.
- Consistent typography.
- Clear interaction states.
- Accessible touch targets.
- A lightweight implementation.
Use CSS variables and reusable HTML templates.
Avoid building components that only differ in colour but have no meaningful functional difference.

---

## 6. DESIGN TOKENS

Keep the existing colour identity. Do not replace the entire design system just to make the redesign look different.

### Colour roles
| Token | Value | Usage |
|---|---|---|
| Background | #eef1f6 | Main page background |
| Surface | #ffffff | Content surfaces |
| Surface secondary | #e7ecf4 | Secondary sections |
| Primary ink | #0c1f31 | Main text |
| Muted ink | #5a6d84 | Supporting text |
| Brand | #0b4f8a | Main actions |
| Brand dark | #093f70 | Pressed actions |
| Navy | #0c2c50 | Important dark surfaces |
| Accent | #f7c600 | Primary visual accent |
| Success | #12804d | Correct/pass |
| Error | #d01536 | Incorrect/failure |
| Warning | #fff6d6 | Warning surfaces |
| Divider | #e4e9f1 | Separators |

Use yellow carefully. It should identify important actions and emphasis, not become the background of every section.

### Typography scale
Use the system font stack as the default.

| Role | Size | Weight |
|---|---|---|
| Display | 30px | 750 |
| Page title | 25px | 700 |
| Section title | 19px | 650 |
| Card/list title | 16px | 600 |
| Body | 15px | 400 |
| Supporting text | 13px | 400 |
| Small label | 12px | 600 |
| Score/timer | 32–40px | 700 |

Question text should generally be 20–23px.
Do not make the default Kinyarwanda text unnecessarily small.

### Spacing scale
Use a four-point spacing system.
| Token | Value |
|---|---|
| XS | 4px |
| SM | 8px |
| MD | 12px |
| LG | 16px |
| XL | 24px |
| 2XL | 32px |
| 3XL | 40px |
| 4XL | 48px |

### Shape
- Main surfaces: 12–16px radius.
- Small controls: 8–10px radius.
- Buttons: 10–12px radius.
- Pills: Fully rounded only when appropriate.
Do not use a 20px+ radius on every element.

### Shadows
Use shadows sparingly.
Most sections should be separated by: Spacing; Background contrast; Dividers; Typography.
Reserve shadows for overlays and elements that need elevation.

---

## 7. MICRO-INTERACTIONS

Use small interactions that communicate meaningful state changes.

1. **Answer selection** — On selection: Change border and background. Show a selection indicator. No bouncing or scaling.
2. **Correct answer** — Briefly reveal a green status indicator. Use a subtle opacity transition.
3. **Incorrect answer** — Show the correct option and explanation. Do not shake the entire screen.
4. **Learning progress** — Update the progress bar immediately after a completed activity.
5. **Daily learning activity** — Show a small progress message when a learner completes a session. Avoid pressure-based streak mechanics that punish users for missing days.
6. **Examination timer** — Use a subtle colour change when time is running low. Do not flash the screen.
7. **Offline status** — Display a compact offline indicator. When connectivity returns, indicate when synchronization is actually taking place.
8. **Bookmark** — Use an instant icon state change. Do not display a large modal.
9. **Question navigator** — Use clear status transitions when a question is answered or marked for review.
10. **Certificate eligibility** — Show a clear eligibility status when the actual requirements are satisfied. Avoid exaggerated celebratory animations.

Animations to avoid: Large animated gradients; Continuous floating objects; Particle effects; Heavy animated charts; Parallax scrolling; Full-screen transitions; Excessive skeleton loading; Animated backgrounds.
Use short CSS transitions, generally around 120–180ms, and respect "prefers-reduced-motion".

---

## 8. ACCESSIBILITY AND LOW-END ANDROID CHECKLIST

This is not optional. It is part of the product design.

**Performance**
- No unnecessary external images.
- Prefer SVG for road signs and icons.
- Cache essential content locally.
- Avoid large JavaScript dependencies.
- Avoid layout shifts.
- Avoid expensive blur and backdrop-filter effects.
- Keep screen rendering lightweight.
- Avoid unnecessary DOM rebuilding where possible.
- Preserve state during screen re-rendering.
- Test on low-memory Android devices.

**Accessibility**
- Minimum 48px touch targets.
- AA colour contrast.
- Visible keyboard focus.
- Screen-reader labels.
- Clear form validation.
- Do not rely on colour alone.
- Support system font scaling.
- Respect reduced-motion preferences.
- Use semantic HTML.
- Ensure bottom navigation does not cover content.

**Offline experience**
- All 394 questions available offline.
- All 16 lessons available offline.
- All 69 road signs available offline.
- Mock exam questions cached.
- Local answer persistence.
- Local progress persistence.
- Clear sync status.
- Retry failed synchronization safely.

**Localization**
- Kinyarwanda is the default.
- English and French are complete alternatives.
- Avoid hardcoded interface text.
- Allow longer translations without clipping.
- Keep numbers and timer formatting stable.
- Test all screens in all three languages.

**Connectivity**
Never let a learner confuse an offline limitation with a learning failure.
For example:
- Offline: "Uri gukoresha porogaramu udafite internet."
- Syncing: "Amakuru yawe ari koherezwa."
- Sync failure: "Kohereza amakuru ntibyakunze. Ongera ugerageze."

---

## 9. KINYARWANDA MICROCOPY

Use short, familiar wording.
These are proposed interface labels; have a fluent Kinyarwanda reviewer verify terminology before shipping.

| Context | Suggested copy |
|---|---|
| Home | Ahabanza |
| Learn | Kwiga |
| Exams | Ibizamini |
| Road signs | Ibyapa |
| Progress | Amanota |
| Continue learning | Komeza kwiga |
| Start learning | Tangira kwiga |
| Start practice | Tangira imyitozo |
| Start exam | Tangira ikizamini |
| Review answers | Subiramo ibisubizo |
| See explanation | Reba ibisobanuro |
| Next question | Ikibazo gikurikira |
| Previous question | Ikibazo kibanziriza iki |
| Finish exam | Soza ikizamini |
| Try again | Ongera ugerageze |
| Correct answer | Igisubizo nyacyo |
| Correct | Ni byo |
| Incorrect | Si byo |
| Passed | Watsinze |
| Failed | Ntabwo watsinze |
| Your progress | Iterambere ryawe |
| My profile | Umwirondoro wanjye |
| Saved questions | Ibibazo nabitse |
| No saved questions | Nta bibazo urabika |
| No exam history | Nta bizamini urakora |
| No internet | Nta murongo wa internet |
| Search signs | Shakisha icyapa |
| Contact support | Vugana n'ubufasha |

Avoid long motivational sentences in frequently repeated interface areas.

---

## 10. GOOGLE STITCH — TEN SCREEN GENERATION PROMPTS

Use the following prompts individually.
Important: Generate each screen at a mobile viewport around 390 × 844px. Keep all screens consistent with the Civic Learning direction.
Do not ask Stitch to generate ten unrelated design concepts. These prompts belong to one shared visual system.

**PROMPT 01 — HOME DASHBOARD**
Design a premium mobile-first home dashboard for Inzira, a Kinyarwanda-first Rwandan driving-theory learning application.
Visual direction: Civic Learning — trustworthy, modern, educational, minimal and professionally art-directed.
Use the brand palette: Navy #0c2c50; Blue #0b4f8a; Signal yellow #f7c600; White #ffffff; Light background #eef1f6; Dark text #0c1f31.
Create a screen with:
1. Compact header with Inzira identity, greeting and profile avatar.
2. One visually dominant learning-focus area with lesson title, progress and a clear "Komeza kwiga" button.
3. Three compact learning statistics displayed horizontally, not as three large cards.
4. A recommended next learning activity.
5. Recent learning activity in a clean list.
6. Fixed five-item bottom navigation: Ahabanza, Kwiga, Ibizamini, Ibyapa, Amanota.
Avoid generic dashboard templates, repetitive rounded cards, excessive gradients, oversized welcome banners and unnecessary decorative illustrations.
Use typography, whitespace, separators and strong composition to establish hierarchy.
The first screen viewport must immediately communicate what the learner should do next.

**PROMPT 02 — LEARNING HUB**
Design the Inzira learning hub for Rwandan driving-theory learners.
Maintain the same Civic Learning visual system and colour palette.
Screen hierarchy:
1. Header: "Kwiga".
2. Short subtitle explaining that learners can study and practice.
3. Prominent continue-learning section.
4. Structured lesson list with lesson numbers, titles and completion status.
5. Topic-based practice section.
6. Saved questions shortcut.
7. Bottom navigation with Kwiga active.
Use compact, clearly differentiated rows and editorial section headings.
Avoid making every lesson a large rounded card.
The screen should feel like a professionally designed educational platform, not a generic SaaS dashboard.
Mobile viewport: 390 × 844px.

**PROMPT 03 — PRACTICE QUESTION**
Design an interactive-looking driving-theory practice question screen for Inzira.
The interface must support Kinyarwanda question text.
Use the Civic Learning design system.
Include:
1. Compact header with back action, topic and question number.
2. Thin learning progress indicator.
3. Large, readable question text.
4. Optional centered traffic-sign illustration.
5. Four vertically stacked answer options labelled A, B, C and D.
6. Clearly selected answer state.
7. Large bottom action button labelled "Reba igisubizo".
Each answer option must have a minimum 48px touch target.
Do not use tiny radio buttons or excessive card decoration.
Use a calm, high-quality educational layout with strong typography and generous readable spacing.

**PROMPT 04 — PRACTICE ANSWER EXPLANATION**
Design the answer-feedback state of Inzira's practice question screen.
This screen follows the exact visual design of the previous practice-question screen.
Display:
1. Original question.
2. Selected incorrect answer, subtly highlighted.
3. Correct answer with a clear green status.
4. Heading: "Igisubizo nyacyo".
5. Short explanation area.
6. Optional traffic-rule reference.
7. Primary button: "Komeza".
For the correct-answer variant, use a calm green success treatment.
For the incorrect-answer variant, use restrained red feedback without aggressive full-screen red backgrounds.
The explanation must be the main content after the answer status.
Avoid confetti, large animations, multiple nested cards and unnecessary decorative elements.
The learner should feel informed, not judged.

**PROMPT 05 — ACTIVE MOCK EXAM**
Design a distraction-free mobile examination interface for Inzira.
This screen must be visually different from the regular learning screens while maintaining the same brand identity.
Examination specifications: 20 questions; 20-minute timer; Four answer options per question; Pass threshold: 12/20.
Layout:
1. Compact top examination bar with title, question progress and countdown timer.
2. Thin progress line.
3. Large question text.
4. Optional road-sign image.
5. Four large vertically stacked answer options.
6. Compact question navigator access.
7. Bottom previous and next actions.
8. Clear finish-exam action.
The question navigator should be designed as a mobile bottom sheet, not a permanently expanded grid.
Use monospaced timer numerals.
The screen must be focused, calm and thumb-friendly.
No marketing, advertisements, learning statistics, decorative illustrations or unnecessary navigation.

**PROMPT 06 — EXAM RESULT**
Design a polished mock-examination result screen for Inzira.
Maintain the Civic Learning visual system.
Use an information hierarchy that communicates the result immediately.
Include:
1. Large score, such as 15/20.
2. Clear "WATSINZE" status.
3. Pass requirement of 12/20.
4. Correct and incorrect answer counts.
5. Short personalized performance interpretation.
6. Weakest topic with a practice action.
7. Expandable answer-review list.
8. Primary action: "Subiramo ibisubizo".
9. Secondary action: "Garuka ku bizamini".
The design should be encouraging and trustworthy.
Avoid giant celebratory graphics, multiple circular charts, repetitive cards and confusing statistics.
Clearly distinguish a practice-exam result from an official national examination result.

**PROMPT 07 — LEARNING STATISTICS**
Design the Inzira learner progress screen.
Title: "Iterambere ryanjye".
Use the Civic Learning visual identity.
The screen should answer three questions: Am I improving? What am I good at? What should I improve?
Include:
1. A prominent readiness indicator with a percentage and explanatory label.
2. Average mock score.
3. Mock pass rate.
4. Questions practiced.
5. Horizontal topic-performance bars.
6. Weakest topic recommendation.
7. Recent examination history.
8. Bottom navigation with Amanota active.
Avoid excessive graphs, multiple rings, decorative analytics and repetitive metric cards.
Make the screen understandable to someone who is not comfortable interpreting complicated statistics.

**PROMPT 08 — ROAD-SIGN LIBRARY**
Design a visually rich but lightweight traffic-sign library for Inzira.
The interface is for Rwandan driving-theory learners.
Use the existing navy, blue, yellow and light-background palette.
Include:
1. Header: "Ibyapa byo mu muhanda".
2. Search field.
3. Horizontal category selector.
4. Two-column traffic-sign grid.
5. Large, recognizable road-sign illustrations.
6. Short sign names.
7. Small bookmark indicators.
8. Bottom navigation with Ibyapa active.
Each sign should be visually prominent.
Use a clean neutral background behind each sign illustration.
Avoid unnecessary information inside the sign tiles.
The screen must work well on narrow, low-resolution Android devices.

**PROMPT 09 — ROAD-SIGN DETAIL**
Design a detailed traffic-sign learning screen for Inzira.
Maintain the same visual system as the road-sign library.
Layout:
1. Back navigation and category label.
2. Large centered road-sign illustration.
3. Sign name.
4. Clear explanation of its meaning.
5. Section titled "Icyo umushoferi agomba gukora".
6. Short practical example.
7. Bookmark action.
8. Previous and next sign navigation.
Prioritize visual recognition and understanding.
Avoid nested cards and unnecessary decorations.
The illustration should be the main visual focus.

**PROMPT 10 — PROFILE**
Design a clean mobile profile and account-management screen for Inzira.
Use the Civic Learning design system.
Include:
1. Compact header: "Umwirondoro wanjye".
2. User identity section with avatar, full name and account status.
3. Subscription section with current plan, expiry date and renewal action.
4. My certificates.
5. Payment receipts.
6. Language selector: Kinyarwanda, English and French.
7. Notification preferences.
8. Help and support.
9. Settings.
10. Sign-out action.
Use structured list sections with dividers rather than putting every item inside a separate rounded card.
Maintain readable typography, accessible touch targets and a clean hierarchy.
Bottom navigation should remain consistent, with the profile accessible through the account interface.

---

## 11. IMPLEMENTATION GUIDANCE FOR VANILLA HTML/CSS/JS

The visual redesign must respect the existing architecture.
Do not introduce React, Vue, Angular or another framework.

**CSS** — Organize styles around: Design tokens; Layout primitives; Reusable components; Component states; Screen-specific styles; Responsive behavior; Dark theme.
Avoid adding a separate CSS implementation for every screen when the same component can be reused.

**JavaScript** — Keep the existing state-driven rendering architecture. Separate: Screen rendering; User interactions; Navigation; Local persistence; Offline synchronization; Localization; Business logic.
Do not put examination scoring or subscription rules inside visual components.

**Data integrity** — Preserve: 394 verified questions; 16 lessons; 69 road signs; 19 mock examinations; 20 questions per examination; 20-minute duration; 12/20 pass requirement; Subscription pricing and access rules; Certificate eligibility requirements.
A visual redesign must not change the application's actual learning or payment logic.

**Offline-first behavior** — Treat local content and local learner progress as first-class application functionality. Every important learning interaction should work without a network connection. Payment confirmation, certificate verification and synchronization must communicate their actual server status. Never show an online operation as successful before confirmation.

**Testing** — Test: 320px narrow screens; 360px Android screens; 390px screens; Tablet layouts; Desktop sidebar layouts; Kinyarwanda; English; French; Dark theme; Offline mode; Reduced-motion mode; Interrupted examination recovery.

---

## 12. FINAL DESIGN ACCEPTANCE CRITERIA

The redesign is not complete just because the screens look attractive. It must pass these checks.

| Requirement | Acceptance criteria |
|---|---|
| Home clarity | Learner identifies next action within 3 seconds |
| Visual consistency | All screens use the same design system |
| Card usage | Cards are purposeful, not the default layout |
| Practice | Question and explanation are easy to understand |
| Examination | One-question-focused interface |
| Results | Score, outcome and next action are immediately clear |
| Progress | Weak topics are easy to identify |
| Road signs | Signs remain visually recognizable |
| Accessibility | AA contrast and 48px touch targets |
| Offline | Learning functions without connectivity |
| Performance | No unnecessary heavy dependencies or animations |
| Localization | No clipped Kinyarwanda, English or French text |
| Architecture | Existing vanilla HTML/CSS/JS implementation preserved |

---

## FINAL PRODUCT DESIGN DECISION

The visual identity of Inzira should be:
**Civic Learning — A modern, trustworthy, distinctly Rwandan learning experience.**

It should not look like:
- A generic AI-generated SaaS dashboard.
- A finance application.
- A social media application.
- A collection of identical rounded cards.
- A statistics-heavy analytics platform.

It should look like a serious educational product designed specifically to help someone become a confident and responsible driver.

The most important screens are **Home, Practice, Active Exam and Result**. Perfect these before spending time polishing less frequently used account screens.

The ultimate design test: When someone opens Inzira on an inexpensive Android phone, they should immediately understand what to learn, feel comfortable answering questions, trust the explanations and know exactly how to improve.

---

## WORKING RULES (from the user)

- Treat the approved Google Stitch designs as the visual source of truth for the Inzira redesign.
- Implement the approved designs in the existing vanilla HTML/CSS/JS codebase.
- Do not reinterpret the designs into generic dashboard layouts. Do not replace distinctive layouts with repetitive rounded cards.
- Preserve all existing working functionality, application routes, business rules, question data, authentication, payment logic, offline functionality, localization and role-based access.
- Before implementing, inspect the existing components and map each approved screen to the existing application architecture.
- Reuse components where appropriate, but preserve the distinctive visual structure of each screen.
- The redesign must improve both visual quality and usability without breaking existing functionality.
- Do not introduce a frontend framework or build step.
- Implement incrementally, test each major flow and report any existing functionality that cannot be preserved.
