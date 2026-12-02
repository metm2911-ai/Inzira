# Roadmap and open decisions

Living document. Ordered by value, not by enthusiasm.

## In progress

### 1. Professional UI

The current interface works but reads as a prototype: one type scale, dense
cards, icons drawn by hand, no first-run guidance. The goal is an app a
17-year-old opens once and never needs explained.

- Vendored **Lucide** icon set (ISC, no runtime dependency) replacing the
  hand-drawn paths.
- Theme control: **Auto / Light / Dark**, persisted, with the system default.
- A calmer visual system: spacing scale, one accent, clearer hierarchy.
- A first-run flow: what the exam is, what free gives you, one action.
- Home answers "what should I do now?" with a single next action.

Design decisions and tokens: [19-design-system.md](19-design-system.md).

### 2. Lessons that teach

The 15 lessons are accurate but dense: they paraphrase the gazette in long
paragraphs, with no example and no check. A learner reading them cannot tell what
they are supposed to *do* at a junction.

Rewrite each lesson into 4–6 short blocks:

- **Icyo itegeko rivuga** — the rule, one or two sentences, article cited.
- **Icyo ukora** — what the driver actually does, in the second person.
- **Urugero** — one concrete situation on a Rwandan road.
- **Icyitonderwa** — the trap the exam sets.

End with three quick checks drawn from the bank for that lesson.

### 3. Wrong answer → the exact rule

Today a wrong answer shows the topic rule and a link to the lesson. That is not
enough: it should open the **specific block** that explains the mistake.

- Give every lesson block a stable anchor.
- Add a small rule table: question keywords → lesson block + article.
  It lives in `data/rules.js` so it can be edited without touching `app.js`.
- After a wrong answer (practice *and* mock review), show the correct option, the
  rule paragraph that governs it, the article, and a button that opens that block.
- Fall back to the topic's first lesson when no rule matches.

## Next

### 4. Tighten the free tier

The free plan currently gives 60 questions (24 with pictures), the whole sign
library, all 15 lessons and one mock. That is enough to pass without paying.

Proposal, pending a decision:

| | Free | Paid |
|---|---|---|
| Questions | 25 (12 with pictures) | 394 |
| Mock exams | 1 | unlimited |
| Lessons | 3 | 15 |
| Sign cards | 10 | 69 |
| Picture drill | no | yes |

The free tier must still show the product honestly: one full mock and three
lessons are enough to prove the value.

### 5. Sign-in quality

- Google sign-in.
- Password reset by email.
- Confirm the phone/email format at sign-up.

### 6. Server-side gating (only if worth it)

The client-side gate ships the full bank to everyone. Real gating means serving
questions per entitlement: a small function that returns the bank for a paid
token, and a free bundle for everyone else. This breaks offline-first unless the
paid bundle is cached after first fetch — which is what should happen.

Do this only when revenue justifies the complexity. It is not a small change.

## Later

### 7. Payment automation

Already decided, in this order:

1. ~~Manual SMS verifier~~ — shipped in `0.16.2`.
2. **SMS forwarder** — a spare Android phone forwards MoMo messages to an
   endpoint that approves matching claims. Cheap, real automation.
3. **Merchant API** — the merchant account is ours, so Collections API +
   webhook is available on request. This is the end state.

### 8. Instructor review at scale

- A review queue with two passes: answer key, then Kinyarwanda wording.
- Per-question `article` + `lesson block` fields, so explanations stop being
  topic-level.
- A diff view between the PDF, the bank and the gazette.

### 9. Product depth (only after a pilot proves retention)

- Exam-date countdown and a study plan.
- Printable progress report for the school.
- A "why this answer" text authored per question.

## Open decisions

| # | Decision | Needed by | Owner |
|---|---|---|---|
| 1 | Free tier size (see §4) | before the public push | owner |
| 2 | Lesson tone: formal legal Kinyarwanda or everyday speech | now | owner + instructor |
| 3 | Whether to translate questions to EN/FR | after pilot | owner |
| 4 | Whether to add an in-app help/tour screen | with the UI work | owner |
| 5 | Price of the 90-day plan once the 30-day converts | after 4 weeks of data | owner |

## Explicitly not doing

- A social feed or leaderboard. It costs moderation and adds nothing to passing.
- Ads. They would undercut the "we are not selling your attention" promise.
- Native apps. The PWA installs and works offline; a second codebase is a tax.
- A WhatsApp community run by us. A link and a QR, yes; a group to moderate, no.