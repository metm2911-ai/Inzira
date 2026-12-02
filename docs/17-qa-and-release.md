# QA and release

There is no automated test suite. That is a deliberate pilot trade-off, and it
means the checklist below is the safety net. Run it before every deploy.

## Release checklist

- [ ] `node --check` passes for `app.js`, `auth.js`, `sync.js`, `sw.js`,
      `data/lessons.js`, `data/signs.bank.js`
- [ ] `python tools/build_data.py` runs clean (no quality-gate warnings for the
      content you touched)
- [ ] `CACHE` in `sw.js` bumped
- [ ] Version in `tools/build_data.py` bumped if content changed
- [ ] New files added to `CORE` in `sw.js` if they must work offline
- [ ] Local pass through the changed screen, in RW and one of EN/FR
- [ ] Live URL still returns the new version after deploy
- [ ] No secret in the diff

## Test matrix

Minimum devices: one Android phone (Chrome), one desktop (Chrome or Edge), one
iPhone if available (Safari). Test once with the network off after the first
load.

### First run

- [ ] Fresh install (clear site data) shows Home without errors
- [ ] Install prompt works; the installed app opens offline
- [ ] Language switch changes the whole UI and `<html lang>`
- [ ] Nothing requires an account to study

### Learning

- [ ] Mock exam: 20 questions, timer counts down, no feedback until submit
- [ ] Leaving a mock asks for confirmation
- [ ] Result screen shows score, pass/fail at 12
- [ ] Practice: answer right and wrong; the panel shows the correct option when
      wrong, the rule, the article numbers and the lesson link
- [ ] Picture question renders the image sharp and not stretched
- [ ] Lesson list, lesson detail, article chips, next/previous
- [ ] Sign library: both groups, family filter, detail with meaning
- [ ] Readiness and weak topics move after a few answers

### Free vs paid

- [ ] Free account sees exactly the free sample and one mock
- [ ] School code unlocks everything, offline, and survives a reload
- [ ] Expired or deactivated school code falls back to free on next launch
- [ ] Paid plan with a past `plan_expires` falls back to free, offline
- [ ] Paid plan shows the expiry date, not a dash

### Accounts

- [ ] Sign up and sign in with email
- [ ] Sign up and sign in with phone
- [ ] Progress merges across two devices (higher counters win)
- [ ] Sign out clears the session but keeps local progress

### Payments (admin and learner)

- [ ] Learner submits a claim; it appears as pending
- [ ] Duplicate FT Id is refused
- [ ] Learner cannot see another learner's payments
- [ ] Learner cannot call `approve_payment`
- [ ] Admin sees the claim and the SMS verifier
- [ ] Verifier: matching SMS is green; wrong amount is red; unknown id is amber
- [ ] Approve extends `plan_expires` by the plan's days, once
- [ ] Reject leaves entitlement untouched and frees the FT Id

### Offline

- [ ] Airplane mode after first load: home, practice, lessons, signs, mock all work
- [ ] Submitting a payment offline fails with a clear message, no crash

## Content QA

The bank is the product. Before a public push:

- [ ] `tools/build_data.py` reports no new `bad_options`
- [ ] Spot-check 10 random questions against the PDF, including 3 picture ones
- [ ] Every lesson's `Ingingo` numbers exist in the gazette
- [ ] No question ships with the wrong picture (see
      [13-lessons-and-sign-library.md](13-lessons-and-sign-library.md) for the
      known bad pair)

## Definition of done for a change

1. It works on a phone, not just the desktop preview.
2. It works offline if it is part of learning.
3. It has a Kinyarwanda string and an EN/FR fallback, not a raw key.
4. It does not add a runtime dependency.
5. The relevant document under `docs/` is updated in the same commit.

## Known gaps in this process

- No unit tests for `parseSms`, the merge logic, or entitlement maths.
- No synthetic monitoring; a broken deploy is noticed by a user or by the version
  check in the release checklist.
- No staging environment: production is the first place a change runs.

Closing these is tracked in [18-roadmap.md](18-roadmap.md).