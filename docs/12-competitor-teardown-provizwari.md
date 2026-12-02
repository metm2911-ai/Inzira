# Competitor teardown — PROVIZWARI RWANDA (Base44)

`https://proviz-drive-rwanda.base44.app` · audited 2 Dec 2026

Everything below was read from the live app's public bundle and service worker,
not from marketing copy. Login was not bypassed; the app ships its whole question
bank as JavaScript, so the content is public by construction.

---

## 1. What it is

| | |
|---|---|
| Name | **PROVIZWARI RWANDA — Provisional Driving Theory Exam Practice** |
| Built on | **Base44** (no-code platform). Public subdomain, floating **"Edit with Base44"** badge visible on the login screen |
| Stack | React + TanStack Router + Tailwind, Lucide icons, purple `#5B21B6` theme |
| Auth | Email + password **and** Google, MFA, forgot/reset password, then a **4-digit app PIN** (server-verified, 5-minute lockout after repeated tries) |
| Access | **Login required before seeing anything** — `/` redirects to `/login` |
| Languages | Kinyarwanda, English, French — *including question text and explanations* |
| PWA | `manifest.webmanifest` (standalone, portrait), service worker, runtime cache |
| SEO | No `robots.txt`, no `sitemap.xml`, every route behind login → effectively unindexable |

## 2. Their content, counted

| Item | Reality |
|---|---|
| Lessons | **16**, bundled, trilingual, with summaries |
| Road signs | **61** (20 warning, 14 prohibition, 8 mandatory, 7 information, 4 priority, 2 temporary, 6 markings) |
| Traffic questions | **56** unique, each with 4 options, correct index, explanation and a cited source ("Rwanda road traffic regulations — …") |
| Sign questions | **55 auto-generated**: one per sign (markings excluded), all using the same stem *"Iki cyapa gisobanura iki?"*, options built from other signs' names |
| **Total unique questions** | **111** |
| "23 practice examinations" | 23 × 20 = **460 slots drawn from those 111** → every question is reused **4.14×** |
| Exam composition | `start = (n-1) * 23 % 111`, then 20 **consecutive** items — deterministic windows, no shuffle, so exams are predictable and overlap heavily |

Exam rules match the real thing: **20 questions / 20 minutes / 12 of 20 to pass**.

## 3. Their money model

- **100 RWF per day** ("Iyi kode yemejwe ku mafaranga 100 RWF (umunsi umwe)").
- Weekly and monthly exist: you pay, then **submit the MoMo reference**; an
  **administrator verifies the amount by hand** before the subscription opens.
- Free tier: **exam 01 only** ("Tangira ikizamini cya 01 ku buntu"), then
  *"Unlock all exams"*.
- Admin panel included: users, payments, **verify / reject**, verified revenue,
  active subscriptions, lessons, notifications, settings.

So the funnel is: **create account → PIN → one free exam → pay 100 RWF → wait for
a human to approve → study.**

## 4. Side by side

| | PROVIZWARI | **Inzira** |
|---|---|---|
| Unique questions | **111** | **394** |
| Sign questions | 55, one template | **142, varied stems** |
| Pictures | vector sign icons | **124 real photos + 18 hand-redrawn SVGs** |
| Lessons | **16 structured lessons** ← they win | none (explanations only) |
| Sign library | **61 signs** ← they win | 20 cards |
| Languages | RW/EN/FR **content** ← they win | RW content, RW/EN/FR UI |
| Before you can look | login + PIN | **nothing** — 60 questions free, no account |
| Free tier | 1 exam | **60 questions + 24 pictures + 1 mock** |
| Unlock | pay 100 RWF → **human approves** | **instant** — school link/QR or code |
| Offline | runtime cache; content bundled, `/api` excluded | **139 entries pre-cached**, images included |
| School distribution | none | **QR/link + seat attribution + cohort report** |
| School data | none | seats, mocks, predicted-ready, weak topics |
| Sign-in options | email + **Google** ← they win | email or phone |
| Password recovery | yes ← they win | **no** (login is optional, but still a gap) |
| Brand | Base44 subdomain + badge | own name, own domain |

## 5. What they get right (copy these, in this order)

1. **16 lessons.** This is the one real content gap. Their app teaches a
   curriculum; ours answers questions. We already have 394 explanations — they
   can be assembled into ~15 topic lessons without new content.
2. **Google sign-in.** One tap instead of typing an email on a phone.
3. **Password reset.** Table stakes; we have none.
4. **Daily micro-price.** 100 RWF/day is psychologically tiny. Worth keeping in
   the B2C drawer for later.
5. **App PIN as a lock.** Their 4-digit PIN is friction, but the *idea* (protect
   a paid account that gets shared) is worth remembering for Phase 2.

## 6. What they get wrong (our openings)

1. **"23 exams" is 111 questions.** 460 slots, 4.14× reuse, deterministic
   windows. Honest line for a school or a student:
   *"Baza ibibazo bishya bingahe — 23 ibizamini si ibibazo 460."*
   (Ask how many *new* questions there are — 23 exams is not 460 questions.)
2. **Value behind a wall.** You cannot see one question before creating an
   account, and cannot study at all before a human approves your payment.
3. **Manual payment approval.** Every subscriber waits on an administrator. It
   does not scale and it looks like the "middlemen" their own market distrusts.
4. **Template credibility.** A `base44.app` subdomain with a visible "Edit with
   Base44" badge is not a company a driving school signs a contract with.
5. **No school channel, no data.** They sell to individuals and can tell a
   school nothing about its own students.
6. **No SEO.** Login wall + no sitemap = zero organic discovery.
7. **Formulaic sign questions.** 55 questions, one sentence, auto-built options.

## 7. Pricing read

| | Per day | Per 30 days | Per 90 days |
|---|---|---|---|
| PROVIZWARI daily | **100 RWF** | ~3,000 RWF | ~9,000 RWF |
| Inzira school seat (Starter) | **~11 RWF** | ~333 RWF | **1,000 RWF** |

A school seat is **~9× cheaper per day** than their daily plan, and the school
also gets the cohort report. That is the cleanest sentence in the whole pitch:

> *"Abanyeshuri bawe bishyura 100 Frw ku munsi kuri app; kuri Inzira ni 11 Frw ku
> munsi, kandi ubona raporo y'ishuri ryawe."*
> Your students pay 100 RWF/day for an app; Inzira is 11 RWF/day, and you get the
> school's report.

For B2C later, do not match 100/day — it trains daily micro-payments and caps
revenue. Sit at **1,500–2,000 RWF / 30 days** with the free tier, or keep B2C
closed and sell seats.

## 8. Verdict

They are a **well-built template with a thin bank** (111 questions, 4× recycled)
behind a **login + payment-approval wall**, sold to individuals.

We are a **thicker bank** (394, with real photos) with **instant, free-first
access** and a **school channel** — but we are missing the **curriculum layer**
(lessons) and **sign-library coverage** (20 vs 61).

Nothing here threatens the B2B motion. It does confirm two content tasks:

1. **Build ~15 lessons** from the explanations we already have.
2. **Expand the sign library from 19 to full coverage** of the signs in the bank.

Both are content, not architecture.
