# Inzira

**Live:** https://menyamategeko.vercel.app — Kinyarwanda-first, offline driving-theory
trainer for Rwanda's provisional licence exam.

Inzira is a **rehearsal tool**. It does not sit the national exam, issue a licence or
speak for the Rwanda National Police. It teaches the law, drills the question styles
and tells a learner whether they look ready.

---

## Status

| | |
|---|---|
| App version | `0.16.2-pilot` |
| Service worker | `inzira-v95` |
| Questions | 394 verified, 124 with the exam's own sign images |
| Content source | Official Gazette, *Livre du Maître — Code de la Route* |
| Lessons | 16, written as short blocks that end on what you do |
| Sign library | 69 cards: 20 teaching cards + 49 exam pictures |
| Icons | Lucide, vendored (no runtime dependency) |
| Themes | Auto / Light / Dark |
| Accounts | Supabase (GoTrue + PostgREST), email or phone + password |
| Payments | MoMo reference + manual admin approval (no API yet) |
| Cost to run | RWF 0 on free tiers |

## What a learner gets

- **Mock exam** in the real shape: 20 questions, 20 minutes, 12/20 to pass, no
  feedback until submission. Each mock card previews a sign picture from that
  exam and counts its picture questions.
- **Practice** by topic, plus a picture drill for the 124 image questions.
- **24 lessons** written from the gazette, each citing its article, broken into
  blocks: what the law says, what you do, an example (lessons 17–24 are the
  Exam Pack covering signs, lights, equipment, dimensions/loads, documents,
  accidents, other road users and road markings).
- **69 sign cards**, filterable by family (warning, prohibition, mandatory,
  priority, information, lights).
- **Readiness score**, weak-topic drills, streaks and per-topic accuracy.
- **Offline** after the first load: the whole bank and every image are cached.
- **Accounts** for cross-device sync. Studying works without one.

## Free and paid

Free: 10 questions (6 with pictures), 2 of the 24 lessons, 10 of the 69 sign
cards, and one mock exam.

Paid: all 394 questions, the full picture drill, every lesson and sign, and
unlimited mocks.

| Plan | Price |
|---|---|
| 1 day | 200 RWF |
| 7 days | 700 RWF |
| 30 days | 1 500 RWF |
| 90 days | 2 500 RWF |

Payment is a MoMo transfer to **0781147055** (or `*182*8*1*857391#`) with the
learner's `INZ-XXXXXX` code. The learner submits the MoMo **FT Id**; an admin
approves it after matching the SMS. See [docs/14](docs/14-payments.md).

Schools buy seats and hand out a code; `?school=CODE` unlocks the full app
offline. See [docs/09](docs/09-school-onboarding.md).

## Ads on the free tier (Android AdMob; web AdSense prepared, disabled)

- Free learners on Android see a Google AdMob banner on Home, Mocks, Stats and
  Results only. Paid plans and active school seats are ad-free.
- A free learner may choose to watch a rewarded ad to unlock **one attempt at
  one chosen locked mock** (for example Mock 10). The unlock is verified by
  Google AdMob server-side verification (SSV) through
  `/api/admob-ssv` + `/api/mock-reward` and releases that mock's real 20
  questions once. Retrying requires another ad. Locked mocks never fall back to
  the free Mock 01 bank. Rewarded unlock is online-only; the paid offline
  bundle is unchanged.
- No ads during a timed mock exam, on exam intro, payment/paywall, Irembo,
  lessons, auth/welcome, sign detail/settings or offline.
- Web AdSense publisher ID (`pub-6633388352218563`), `ads.txt` and Home/Results
  slot IDs are in place, but web ads stay disabled until AdSense approves the
  site and Google CMP is published.
- Setup, architecture, owner checklist and tests: [docs/41](docs/41-ads-monetization.md).

## Quick start

No build step, no dependencies, no bundler.

```powershell
cd inzira
python -m http.server 4173
# http://127.0.0.1:4173
```

`file://` works for a quick look, but the service worker and install prompt need
`http://` or `https://`.

## Project layout

```
index.html            app shell and script order
styles.css            design tokens + every rule (light/dark)
app.js                all UI and app logic
auth.js               accounts: local mode and Supabase behind one API
sync.js               progress pull/push/merge, profile, payments API
ads.js / ads.css      AdMob/AdSense eligibility, banner spacing, rewarded SSV options
api/                  Vercel serverless reward API (mock-reward.js, admob-ssv.js) + server-only helpers/pack
sw.js                 offline cache and update behaviour
data/
  bank.js             generated question bundle (do not edit)
  precache.js         generated image list for the SW (do not edit)
  icons.js            vendored Lucide icons (ISC)
  rules.js            question -> lesson block rules (hand-written)
  rulemap.js          generated question -> lesson map (do not edit)
  signs.js            20 hand-drawn teaching cards
  signs.bank.js       generated 49-card exam catalogue (do not edit)
  lessons.js          24 lessons, article-cited
  cloud.config.js     Supabase URL + anon key (public by design)
  overrides.json      human edits: patch / hide / add questions
  questions.rw.json   full parsed bank with review status
tools/
  parse_questions.py  PDF -> JSON (images at native resolution)
  build_data.py       JSON + overrides -> bank.js + precache.js
  build_sign_catalogue.py  bank -> signs.bank.js
  build_rulemap.py     lessons + bank -> rulemap.js (wrong-answer links)
  apply_sql.py        run a migration against Postgres
  review.html         teacher reviewer (in-app, code-gated)
assets/               icons, question images, promo kit
supabase/             schema, migrations, cohort report SQL
docs/                 see docs/00-index.md
```

## Content pipeline

The PDF is the source of truth for the bank, the gazette for the lessons.

```
questions-1.pdf
  -> tools/parse_questions.py   -> data/questions.rw.json   (404 records)
  -> data/overrides.json        (human patches, applied after parsing)
  -> tools/build_data.py        -> data/bank.js + data/precache.js
```

Only `status: "verified"` records ship: 394 of 404. The other ten stay in the
JSON for review. The gazette is **not** parsed into the app at runtime; the
lessons are hand-written from it and cite the article numbers.

Editing questions does not require code. Open **Settings → Umwarimu**, enter a
reviewer code, and use `tools/review.html`, or edit `data/overrides.json`
directly. Full format: [docs/07](docs/07-content-editing.md).

## Deploy

Push to `main`; Vercel builds nothing and publishes the folder.

```powershell
git push origin main
```

`.vercelignore` keeps `docs/`, Python tools, SQL and raw JSON off the public
site. `tools/review.html` is published on purpose so the in-app reviewer link
works.

After changing any cached file, bump `CACHE` in `sw.js`. Otherwise installed
users keep the old shell until the worker updates.

**Database migrations are not automatic.** Apply them deliberately:

```powershell
$env:INZIRA_PG = "postgresql://postgres.<ref>:<password>@<pooler>:5432/postgres"
python tools/apply_sql.py supabase/migrations/<file>.sql --dry-run
python tools/apply_sql.py supabase/migrations/<file>.sql
```

## Tests

```powershell
node tools/test_ads.js
node tools/test_mock_reward.js
node tools/test_seo.js
node tools/test_signs.js
node tools/test_irembo_ui.js
node tools/test_school_ui.js
node tools/test_onboarding.js
node tools/test_mock_shuffle.js
node tools/test_option_shuffle.js
```

`node tools/build_seo_guides.js` rebuilds the four static SEO guide pages from
Inzira's own lesson/sign/free-question data. `tools/build_mock_pack.py` rebuilds the server-only locked-mock pack
(`api/_data/mocks_pack.json`) from the verified bank; run it after changing
mock questions or images.

## Security model, stated plainly

- The free/paid gate is **client-side**. The full bank ships to every device; a
  determined user can read it. Gating is a conversion mechanism, not a lock.
- Payments are **claims** until an admin matches the MoMo FT Id against the SMS
  on the receiving phone. The app never approves from what the learner types.
- The Supabase anon key is public by design; RLS is what protects rows.
  `payments` is readable by its owner and by admins only, and only admins can
  approve.
- The database password and deployment token are **not** in this repository.

## Known limitations

- Questions are Kinyarwanda only; the UI is RW/EN/FR.
- Per-question explanations do not exist. The bank has none, and none are
  invented: a wrong answer shows the correct option, the topic rule, the article
  numbers and a link to the lesson. Precise per-question reasoning is a review
  task, not something to fabricate.
- Six records are held back (5 with picture options, 1 without a key).
- The free tier is still generous; shrinking it is a product decision, tracked in
  [docs/18](docs/18-roadmap.md).
- No Google sign-in, no password reset yet.
- No merchant API: approval is manual.

## Docs

Start at [docs/00-index.md](docs/00-index.md). Everything about the product,
content, database, payments, operations and release process is there.

## Licence

Proprietary. All rights reserved.