# Phase 5/6 — gamification design (learner layer + school layer)

> **Historical proposal - superseded for consent (2026-12-23):** the optional
> "consented learners" / opt-in scope described below was never built and does
> not reflect the current model. Under Phase 7e, approved school-seat learners
> are visible to their school's owner and instructors while the seat is active;
> there is no learner consent toggle. See
> [`33-school-seat-visibility.md`](33-school-seat-visibility.md). Gamification
> itself remains unbuilt.

Date: 2026-12-04 · Status: **proposal, nothing built.**

This follows the owner's spec: **points, badges, leaderboards, streaks, levels
and challenges**. It also defines a **separate school layer** so instructors can
see how their cohorts are doing, and spells out how the two differ.

Guiding rule: the learner layer is for **motivation**; the school layer is for
**oversight**. They share the same underlying events, but they are different
products with different visibility and different privacy rules.

> Note: this reverses the earlier "no leaderboards" stance in
> `docs/18-roadmap.md`. It is done deliberately, with guardrails in §4: weekly
> windows, opt-in display names, no speed scoring, and no cross-school exposure
> by default.

## 1. Shared foundation

Everything is computed from **server-authoritative activity**, so points cannot
be faked by editing the client (the same reason `mock_results` exists).

New tables:

| Table | Purpose |
|---|---|
| `public.xp_events` | append-only ledger: `(user_id, action, points, ref, at)`. `unique(user_id, action, ref)` stops farming the same item twice. |
| `public.user_badges` | `(user_id, code, earned_at)` |
| `public.user_challenges` | `(user_id, code, period, progress, target, completed_at)` |
| `public.streaks` | `(user_id, current, longest, last_day, freezes)` — server copy of the streak |
| `public.leaderboard_optin` | `(user_id, scope, display_name, weekly)` — visibility choice |

Points are written by `record_xp(action, ref)` (allow-listed actions) and
awarded to the user; badges/challenges are evaluated in the same call. Offline,
the client shows an optimistic animation and queues the event (like
`analytics.js`), then reconciles when online. Only server events count for
leaderboards.

## 2. The five learner features

### 2.1 Points (XP)
An allow-listed table (server owns it; the client never sends a number):

| Action | XP | Notes |
|---|---|---|
| Finish a lesson | +10 | once per lesson (`ref`=lesson id) |
| Correct answer (drill) | +1 | |
| Correct answer (mock) | +2 | |
| Finish a mock | +5 | |
| Pass a mock (≥12/20) | +25 | |
| **First** mock pass | +50 bonus | once, ever |
| Perfect mock (20/20) | +30 | |
| Challenge completed | +20 | |
| Streak day | +5 | capped |

Daily cap (~300) and per-item dedupe stop farming. XP is the single driver for
Levels and for the leaderboard rank.

### 2.2 Badges and achievements
A fixed catalogue (client renders, server awards). Examples:

- **Streak**: *Spark* (3 days), *Week* (7), *Month* (30), *Comeback* (returned
  after a lapse).
- **Skill**: *First pass*, *Sharp* (3 mocks ≥70%), *Perfect* (20/20), *Sign
  master* (all 69 signs opened), *100 correct*.
- **Path**: *Level 5*, *Level 10*, *Finished a unit*.
- **Effort**: *10 challenges*, *Night owl* (studied after 20:00) — never timed
  pressure, never shaming.

Badges are shown as a **collection** on the profile and Home. Unearned ones are
greyed with the condition, so they act as goals.

### 2.3 Streaks
Already exists client-side (`touchStreak`, `app.js:1419`). Make it
server-authoritative in `public.streaks`, add **milestone badges**, and one
optional **streak freeze** per week (earned, not bought) so a single missed day
is not a cliff. Rule kept: never shame a broken streak.

### 2.4 Levels and challenges
- **Level** = band over XP (e.g. thresholds 0, 100, 250, 500, 900, …). Levels
  double as the "units" in the guided path (`docs/18` §1): a level is the
  visible sign of progress, and the unit check gates moving to the next.
- **Challenges**: daily + weekly, auto-generated from templates and personal
  history:
  - *Daily*: "answer 20 questions", "read one lesson", "pass a topic drill".
  - *Weekly*: "pass 2 mocks", "improve your average by 5%", "hit a 7-day streak".
  - *Personal*: "beat your best mock" — self-competition, not peer pressure.

### 2.5 Leaderboards (opt-in, weekly, display-name only)
Three scopes; the learner chooses:

1. **Private (default)** — "your rank vs your past self". No peers, no data
   shared. Always available.
2. **My school** — a cohort board of the learner's verified school. Requires the
   learner to **opt in** with a **display name** (never the real name/phone),
   and the cohort must be **≥5** learners or it is hidden ("not enough
   learners"). Weekly XP only, so new learners are not buried.
3. **National weekly** — optional, anonymous alias or display name.

Rules: opt-in and revocable at any time; weekly reset each Monday; ranked by XP,
**not** speed; no cross-school exposure unless the learner opts into National.

## 3. The school layer (separate, for instructors)

Purpose: **"how is my cohort doing?"**, not "who is the best learner". It is a
teaching instrument.

New staff RPCs (owner/instructor), all **consent- and k-anonymity-gated**:

- `school_cohort_insights()` — aggregates over the school's **verified,
  consented** learners:
  - level distribution (`{level: count}`),
  - XP buckets and average XP,
  - streak activity (active today / this week, average streak),
  - badge earned-rate per badge,
  - challenge completion rate,
  - readiness-band distribution and weak topics.
  Every slice `<5` is suppressed (`fewer_than_5`), reusing the Phase 2
  `small_count()` helper.
- `school_cohort_groups()` *(optional)* — if the school organises classes,
  compare **groups**, never individuals.
- Roster (Phase 3) gains **Level, XP, Streak, Badges** columns for consented
  learners only.

The school screen is a **new "Cohort" tab** next to Overview / Roster /
Requests, visible to owner and instructor.

What the school **never** sees: non-consented learners, phones/emails, raw
answers, or peer leaderboard position of learners who did not opt in. Consent
withdrawal removes them from cohort insights immediately (Phase 3 behaviour).

## 4. How the two layers differ

| Dimension | Learner gamification | School (cohort) gamification |
|---|---|---|
| Goal | Motivation, habit | Teaching insight, oversight |
| Unit of interest | The individual | The cohort / group |
| Points / XP | Visible, drives levels & rank | Aggregate distribution only |
| Badges | A personal collection | Earn-rate per badge across the cohort |
| Leaderboard | Opt-in peers, weekly, display name | **None by default** (no learner-vs-learner); optional **group** comparison |
| Streaks | Personal, with earned freezes | Aggregate "active today/this week" |
| Identity | Own name + chosen display name | Consented learners only, k-anonymised |
| Pressure | Positive only (no shaming) | Diagnostic, not competitive |
| Control | Learner opts in/out of boards | Owner sets group ranking; cannot bypass consent |

Design principle: the school layer **cannot** create public peer competition
that the learner did not opt into. If a school wants a cohort leaderboard, it is
an owner setting over **consented** learners, and each learner can see (and
revoke) that sharing — the same transparency view built in Phase 3.

## 5. Privacy and consent

- Extend the Phase 3 consent view with a separate **"Show me on the school
  leaderboard"** toggle (`leaderboard_optin`), distinct from progress sharing.
- National scope is opt-in only, default off.
- k-anonymity ≥5 for every school aggregate; display name only for any board.
- The learner's **"What my school sees"** screen adds: level, XP, streak,
  badges, and whether they are on a board.
- No PII ever reaches a board.

## 6. Offline-first and anti-gaming

- Optimistic client feedback (points tick, badge pop) with a queued event;
  server reconciles and is the only source for ranks and badges.
- `record_xp` allow-lists actions, dedupes by `ref`, and caps daily points.
- Leaderboards and badges read only server tables, never `progress.data`.

## 7. Proposed phases

- **Phase 5 — guided path** (prerequisite): per-lesson 5-question check (4/5 to
  pass), unlock the next lesson, spaced-repetition review queue (1/3/7 days),
  gate the mock behind passing checks.
- **Phase 6 — gamification**: XP, levels, badges, challenges, server streaks,
  and the three leaderboard scopes.
- **Phase 6b — school cohort layer**: `school_cohort_insights`, the Cohort tab,
  roster gamification columns, opt-in consent scope.

Each as a normal phase: migration + rollback + tests, then apply and deploy.

## 8. Open decisions (owner)

1. Level curve and level names (Kinyarwanda).
2. National leaderboard default: off (recommended) or on with an alias.
3. Do schools get group ranking at all, or aggregates only?
4. Streak freeze: one per week (recommended) or none.
5. Should XP be shown to the school per consented learner, or only aggregated?
