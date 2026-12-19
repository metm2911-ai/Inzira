# Content review runbook

The full pass order (answer keys → Kinyarwanda wording → lesson links → signs)
is in `docs/27-content-review-runbook.md`. The review tools:

| File | Purpose |
|---|---|
| `tools/review.html` | Answer-key + wording editor for the 394 shipped questions. Autosaves to the browser; two review passes; keyboard-driven; exports `overrides.json` (with an ignored `review` block). Published on purpose for the in-app reviewer link. |
| `tools/sign-check.html` | Side-by-side check of the 18 redrawn SVG signs. Repo-only. |
| `tools/build_heldback_worklist.py` | Writes `tools/heldback-worklist.csv` (the 10 non-verified records). |

# Link review workflow (maintainer + instructor)

Goal: every question opens the exact lesson block and article that explain it.

Precedence in the app:

1. `data/links.js` — one row per question. Highest priority.
2. `data/rules.js` — hand-written keyword rules.
3. `data/rulemap.js` — generated lesson map (lesson only).

## Tools

| File | Purpose |
|---|---|
| `tools/link-review.html` | Point-and-click reviewer. No login, runs from the repo. |
| `tools/build_link_worksheet.py` | Ranks the top-3 blocks per question; writes `tools/link-review.csv` and `tools/link-candidates.js`. |
| `tools/auto_link_batch.py` | Conservative auto-links for sign pictures, speed, documents, priority. Writes `data/links.js` and `tools/auto-report.*`. |
| `tools/validate_links.py` | Fails on duplicate ids, unknown question/lesson/block, or a link with no lesson. `--strict` also fails on any unmapped question. |

## How to run a review pass

1. `python tools/build_link_worksheet.py` to refresh candidates.
2. Open `tools/link-review.html` in a browser (from the repo).
3. For each question: accept a suggestion (keys `1`/`2`/`3`), pick another block,
   or tick **Hakenewe igice gishya** and write a note.
4. **Download links.js** — it merges the existing rows with your choices and
   refuses to export an invalid row. Use **Todo gishya** for the "needs a new
   block" list.
5. Replace `data/links.js`, run `python tools/validate_links.py`, commit.

The tool is excluded from the public deployment by `.vercelignore`; it stays in
the repository only.

## Content bundles (Phase 0.5)

The shipped content is now split into a free bundle and an encrypted premium
bundle. Run these in order after changing questions, lessons or signs:

```powershell
$env:INZIRA_PG = "postgresql://..."
python tools/setup_content_keys.py        # once; rotate only deliberately
python tools/build_data.py               # full bank, mocks, precache.full.js
python tools/build_phase05_bundles.py    # free.js + premium.enc + manifest
python tools/build_link_worksheet.py     # only when links changed
python tools/validate_links.py
```

- `data/bank.js`, `data/lessons.js`, `data/signs*.js`, `assets/q/` are build
  sources and are excluded from Vercel.
- Never run `build_data.py` alone before deploying: it does not regenerate
  `data/free.js` or `data/premium.enc`.
- The content key is in `private.content_keys`; the signing key is in
  `private.lease_keys`. Do not commit either.
- `data/lease.pub.js` is the public verification key and is safe to commit.

## Phase 1 school tests

```powershell
$env:INZIRA_PG = "postgresql://..."
python tools/phase1_school_tests.py
python tools/phase2_school_tests.py
python tools/phase3_school_tests.py      # learner membership + consent
python tools/phase4_analytics_tests.py   # events allow-list, RLS, funnel
python tools/phase0_security_tests.py
python tools/phase05_security_tests.py
```

`phase1_school_tests.py` runs the school migration inside a transaction that is
rolled back, so production is not changed. It checks RLS, admin RPCs, payment
approval metadata, cross-school isolation and the rollback file.

## Option shuffle regression test (no database)

```powershell
node tools/test_option_shuffle.js
```

Loads `options.js` and the real static banks (`data/free.js`, `data/bank.js`).
Shuffles every question through all 24 option orders and checks that:

- combination answers such as "A na B ni ibisubizo by'ukuri" are re-lettered to
  the new letters of the two options they name (e.g. "C na D ni ibisubizo
  by'ukuri" when those statements move to C and D);
- the correct-answer key stays on the same answer identity;
- "Ntagisubizo cy'ukuri" stays a separate option and plain statements keep
  their text;
- sign codes ("Icyapa A19", "Icyapa A 20"), units ("70 km/h") and
  "Ibisubizo byose nibyo" are never rewritten.

Run it after any change to `options.js` or the question bank.

## Auto-linked batches (step 1)

- Sign pictures are linked from the sign catalogue (`data/signs.bank.js`) by
  sign name/family.
- Speed, documents and priority use the explicit table in
  `tools/auto_link_batch.py`.
- Anything without a confident block is **not** forced; it is listed in
  `tools/auto-report.md` for the instructor.
