# Mock question-order shuffle

Date: 2026-12-23 · SW `inzira-v80`

**Status:** implemented, tested live, deployed (web v80 + Android 1.3.8 hosted at `/download/Inzira-1.3.8.apk`).

## Issue

Each mock had a fixed question sequence (`data/mocks.js` ids mapped by
`buildExamQuestions(n)`), so learners could memorise question positions even
though option order was already randomized per attempt (`options.js`).

## Live pre-check (before change)

Using a temporary test account on the live app, Mock 01 was started twice and
the 20-question sequence recorded through the visible exam UI:

- question order attempt A = attempt B (**sameQuestions: true**);
- first-option order differed (**sameFirstOpts: false**), confirming options
  were shuffled but questions were not.

Temporary account/events were cleaned up after testing.

## Change

In `app.js` → `startExam()`:

```js
const fixed = shuffle(buildExamQuestions(n));
```

The mock's fixed question set (and hidden-question top-up/topic balance) is
unchanged; only presentation order is shuffled fresh on every attempt. Options
continue to shuffle per question via `prep`/`INZIRA_OPTIONS.prepare`.

## Verification

- `tools/test_mock_shuffle.js`: 4 passed, 0 failed.
- `tools/test_option_shuffle.js`: 201,623 checks passed.
- `node --check app.js`: passed.
- Live post-check after deploying `inzira-v80`: Mock 01 started multiple times;
  question order differs between attempts while the set of 20 questions remains
  identical.
