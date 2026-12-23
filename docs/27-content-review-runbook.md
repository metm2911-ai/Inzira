# Content review runbook (answer keys, Kinyarwanda wording, links, signs)

Date: 2026-12-04 · content `0.27.0-pilot`
Status: tooling and worklists prepared; **instructor review still owed**.

> Update 2026-12-23: the suggestion data behind the wrong-answer "read this"
> material was re-checked against the Official Gazette (Decree 85/01) and the
> 24-lesson set — `data/links.js` (117 targets/article labels), `data/rules.js`
> (51 keyword rules), `data/rulemap.js` (regenerated with `build_rulemap.py`) and
> the `GUIDE` topic rules. The learner gate is unchanged: the database switch
> `learning_materials_enabled` stays **OFF** and no question-material link is
> approved (`question_reviews.material_status` is empty), so learners still see
> only the correct answer until an admin approves a material and turns the
> switch ON.

This is the launch-blocking content pass. It is human work, but the tools and
the exact lists below are ready. Nothing in this pass changes the shipped
content budget or the schema.

## 0. Snapshot (what is left)

| Item | Count | Where |
|---|---|---|
| Question records parsed | 404 | `data/questions.rw.json` |
| Shipped (verified) | 394 | `data/bank.js` |
| Held back (non-verified) | 10 | `tools/heldback-worklist.csv` |
| Answer keys + wording to review | 394 | `tools/review.html` |
| Redrawn SVG signs to check | 18 | `tools/sign-check.html` |
| Lesson links present | 117 / 394 (29.7%) | `data/links.js` |
| Links still to review | 277 | `tools/link-review.csv` |

Three passes, in this order. Do not start the link pass until the keys and
wording for that topic are settled, or the worksheet is rebuilt twice.

## 1. Tools

| File | Job |
|---|---|
| `tools/review.html` | **Answer-key + Kinyarwanda wording editor.** Autosaves to the browser, two review passes, keyboard-driven, exports `overrides.json`. Published on purpose (in-app "Umwarimu" link). |
| `tools/sign-check.html` | **Side-by-side check of the 18 redrawn SVGs** (original PDF bitmap vs SVG), with notes and a CSV report. Repo-only. |
| `tools/build_heldback_worklist.py` | Regenerates `tools/heldback-worklist.csv` from the parsed bank. |
| `tools/link-review.html` | Lesson-link reviewer (see `tools/README.md`). Repo-only. |
| `tools/validate_links.py` | Fails on invalid/duplicate links; `--strict` fails on any unmapped question. |

## 2. Answer keys and Kinyarwanda wording (394)

Open `tools/review.html`. Work is saved in the browser as you go; a reload does
not lose it. Two independent passes are tracked per record:

- **Urufunguzo rwemejwe** — the correct option is confirmed.
- **Amagambo yemejwe** — the Kinyarwanda question/options read correctly.

Use **Rapor (CSV)** to export progress, **Pakurura overrides.json** to export
edits. When you export, `overrides.json` gains a top-level `review` block
(`reviewer`, timestamp, per-id flags and notes). `tools/build_data.py` ignores
that block, so the build is unaffected.

Keyboard: `Ctrl`+`Enter` save & continue · `j`/`k` next/previous · `n` next
pending · `1`–`6` set the answer · `h` hide · `u` unhide · `/` search ·
`Esc` clear focus.

Notes:

- A **no-change review** is recorded in the `review` block, not as an empty
  patch. This matters: an empty patch on a held-back record would otherwise ship
  it with its original broken options (fixed in this pass).
- The reader tool was not keyboard-friendly before; it is now, because 394
  records by mouse is not realistic.

## 3. Held-back records (10)

Regenerated with `python tools/build_heldback_worklist.py` →
`tools/heldback-worklist.csv`.

| id | src | page | status | needs |
|---|---|---|---|---|
| RW-0196 | 224 | 41 | bad_options | Rewrite options; confirm the correct one against `assets/q/224.png`. |
| RW-0206 | 235 | 45 | bad_options | Rewrite options; confirm against `assets/q/235.png`. |
| RW-0207 | 236 | 45 | bad_options | Rewrite options; confirm against `assets/q/236.png`. |
| RW-0220 | 249 | 50 | bad_options | Rewrite options; confirm against `assets/q/249.png`. |
| RW-0237 | 266 | 55 | bad_options | Rewrite options; confirm against `assets/q/266.png`. |
| RW-0146 | 176 | 32 | duplicate | Duplicate of #9 (`RW-0009`). Drop or reword. |
| RW-0148 | 178 | 32 | duplicate | Duplicate of #12 (`RW-0012`). Drop or reword. |
| RW-0182 | 212 | 39 | duplicate | Duplicate of #181 (`RW-0151`). Drop or reword. |
| RW-0349 | 378 | 92 | duplicate | Duplicate of #335 (`RW-0306`). Drop or reword. |
| RW-0360 | 390 | 95 | needs_key | No answer marked in the source. Choose the correct option. |

Each is entered through `tools/review.html` (patch the options/answer, or
**Kuraho** to hide). Note the doc discrepancy: `README.md` and
`docs/13-lessons-and-sign-library.md` mention 6 held-back records; the machine
truth is **10** (the 4 duplicates plus the 6). This runbook follows the data.

## 4. Redrawn SVG signs (18)

Open `tools/sign-check.html`: each card shows the original PDF bitmap next to
the redraw, the question, the keyed answer, and the catalogue name. Mark each
**Ni byo** or **Bikeneye gukosorwa** and add a note (colour, shape, glyph).

| question | redraw file | note |
|---|---|---|
| RW-0200 | `assets/q/clean/229.svg` | in catalogue |
| RW-0224 | `assets/q/clean/253.svg` | in catalogue |
| RW-0225 | `assets/q/clean/254.svg` | in catalogue |
| RW-0226 | `assets/q/clean/255.svg` | in catalogue |
| RW-0227 | `assets/q/clean/256.svg` | not in catalogue |
| RW-0241 | `assets/q/clean/270.svg` | not in catalogue |
| RW-0337 | `assets/q/clean/366.svg` | not in catalogue |
| RW-0338 | `assets/q/clean/367.svg` | **flagged**: 367 was drawn with a prohibition ring instead of a blue priority square; no catalogue entry uses it. Fix the redraw or pick a different file. |
| RW-0340 | `assets/q/clean/369.svg` | in catalogue |
| RW-0342 | `assets/q/clean/371.svg` | in catalogue |
| RW-0344 | `assets/q/clean/373.svg` | not in catalogue |
| RW-0345 | `assets/q/clean/374.svg` | in catalogue |
| RW-0346 | `assets/q/clean/375.svg` | not in catalogue |
| RW-0347 | `assets/q/clean/376.svg` | not in catalogue |
| RW-0375 | `assets/q/clean/405.svg` | in catalogue |
| RW-0385 | `assets/q/clean/414.svg` | in catalogue |
| RW-0391 | `assets/q/clean/420.svg` | in catalogue |
| RW-0392 | `assets/q/clean/421.svg` | in catalogue |

## 5. Lesson links (277 still to review)

Precedence: `data/links.js` → `data/rules.js` → `data/rulemap.js`. See
`tools/README.md` for the full workflow. Current auto-pass (step 1) status:

- Scope 150 (signs/speed/docs/priority). Linked 94 (85 exact, 9 auto-reviewed).
- Flagged 56: **35** sign pictures with no catalogue entry, **16** needing a new
  lesson block, **5** needing an instructor decision.
- Not yet touched: **safety (146)** and **lights (17)**.

The 16 "needs a new block": `RW-0023, 0032, 0038, 0047, 0055, 0063, 0078, 0080,
0098, 0100, 0117, 0133, 0147, 0165, 0169, 0170`.
The 5 instructor calls: `RW-0042` (taxi limit keyed 75 vs gazette 70),
`RW-0193, 0362, 0368, 0369` (depend on the sign in the picture).
The 35 catalogue gaps are listed in `tools/auto-report.md`.

## 6. Definition of done (the gate)

The content pass is launch-ready only when **all** hold:

1. `tools/review.html` shows 100% on both passes (394 key + 394 wording).
2. Every held-back record is resolved (patched or hidden): `build_data.py`
   reports 0 skipped-and-incomplete overrides.
3. `tools/sign-check.html` shows 0 outstanding, and the RW-0338 / `367.svg`
   issue is fixed.
4. `python tools/validate_links.py --strict` passes with 0 unmapped questions.
5. `python tools/build_data.py` then `python tools/build_phase05_bundles.py`
   rebuild cleanly; SW cache bumped; live smoke test on a mock and a lesson.

## 7. Reproduce the artifacts

```powershell
python tools/build_heldback_worklist.py     # -> tools/heldback-worklist.csv
python tools/build_link_worksheet.py        # -> tools/link-review.csv + link-candidates.js
python tools/validate_links.py              # link integrity
```

`tools/heldback-worklist.csv` is generated; commit it only if the worklist is
being shared. It is not a build input.
