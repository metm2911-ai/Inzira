# Lessons and sign library — sources, scope and review flags

Status: built and deployed. Version `0.16.2-pilot`, service worker `inzira-v29`.

This document records where the new teaching content comes from, what it
deliberately leaves out, and every place where the question bank and the law
disagree. It exists so the instructor review is a checklist, not a hunt.

---

## 1. Source of the lessons

Everything in `data/lessons.js` is drawn from:

> **LIVRE DU MAÎTRE — CODE DE LA ROUTE**, Igazeti ya Leta ya Repubulika
> y'u Rwanda (Official Gazette), 106 pages.

> Update: `data/lessons.js` now holds **24 lessons** — the original 16 (corrected
> against the gazette, see `docs/30-gazette-lesson-verification.md`) plus the
> 8-lesson **Exam Pack** (17–24, see `docs/31-exam-pack-plan.md`).

The file holds 16 lessons, each with a `articles` array. Those numbers are the
`Ingingo` (article) the text paraphrases. Nothing in a lesson is invented; where
the gazette is silent the lesson stays silent rather than filling the gap.

| # | Lesson | Topic | Articles |
|---|--------|-------|----------|
| 1 | Inzira n'abayigendamo | safety | 1, 2, 8, 10 |
| 2 | Umuyobozi n'inshingano ze | safety | 10, 11, 13, 17, 26 |
| 3 | Ibyapa: amoko n'uburenganzira | signs | 91, 92, 93, 97, 103 |
| 4 | Ibyapa biburira | signs | 93, 94 |
| 5 | Ibyapa bibuza n'ibitegeka | signs | 97–101 |
| 6 | Ibyapa biyobora n'ibimenyetso byo mu muhanda | signs | 103, 109–111 |
| 7 | Amatara y'ibimenyetso bimurika | lights | 104–107 |
| 8 | Uruhande n'ibisikana | safety | 12, 19, 20 |
| 9 | Kunyuranaho | safety | 21, 22 |
| 10 | Inkomane n'uburenganzira | priority | 15, 16, 27 |
| 11 | Guhindura icyerekezo | safety | 17, 25, 44–46 |
| 12 | Umuvuduko n'intera y'umutekano | speed | 26, 28, 30, 31 |
| 13 | Guhagarara, kubika n'amatara | safety | 32, 34, 35, 42, 43, 76–79 |
| 14 | Abanyamaguru n'ibinyabiziga by'ubutabazi | safety | 14, 27, 36–38 |
| 15 | Inyandiko, uruhushya n'isuzuma | docs | 10, 11, 121, 122, 141, 142 |
| 16 | Amatara y'ikinyabiziga | lights | 42, 76–79 |

UI: the body is Kinyarwanda (pilot decision). Titles, one-line summaries and
type labels carry `en` and `fr` so the language switch still reads naturally.
The Lessons list shows a progress bar and a tick per lesson opened; the detail
screen has article chips, key points, a "practise this topic" button and
previous/next navigation.

### Answer panel

The bank has **zero** per-question explanations (`explanation` is `null` for all
404 source records). We do not invent them. After an answer the app shows:

1. whether the answer was right, and the correct option if it was wrong;
2. the **topic rule** quoted from the gazette;
3. the **article numbers** that rule comes from;
4. a link to the lesson that covers the topic;
5. for picture questions, a link to the sign card when one exists.

That is honest: it teaches the governing rule without pretending each question
has its own authored commentary.

---

## 2. Sign library

The Signs tab now has two groups:

- **Amasomo y'ibyapa** — the 20 hand-drawn teaching cards in `data/signs.js`
  (unchanged).
- **Ibyapa by'ikizamini** — 49 cards generated from the exam's own pictures by
  `tools/build_sign_catalogue.py` → `data/signs.bank.js`. Each card carries the
  family, the exam answer as its meaning, the source question id (`RW-xxxx`) and
  an article reference. Family filters: Iburira, Kubuza, Gutegeka,
  Uburenganzira, Iyobora, Amatara.

### What was excluded, and why

The `signs` topic has 142 questions and 84 distinct pictures. 35 were not turned
into cards:

- **Photographs / scenes** (not a single sign): RW-0185, 0232, 0249, 0275,
  0284, 0331, 0358, 0361, 0364.
- **Road-marking diagrams**: RW-0401–0404.
- **Answer key does not match the picture**: RW-0223 (road-works symbol keyed as
  "dead end"). It is not in the catalogue; the question still exists in the bank
  and needs a human fix. See `docs/05-content-review.md`.
- **Duplicate pictures already represented** by a better copy of the same sign:
  RW-0248 (same as 0247), 0373 (STOP, same as 0217), 0387 (two-way, same as
  0228), 0389 (ascent, same as 0222), 0390 (slippery, same as 0212), 0394
  (give way, same as 0374), 0396 (roundabout, same as 0210), 0400 (end of
  motorway, same as 0213), 0338 (hand-drawn priority sign was drawn with a
  prohibition ring — 0340 is the correct blue-square version).

Dropping duplicates keeps the catalogue trustworthy: 49 distinct signs, one card
each, no two cards teaching the same picture with different words.

### Regenerating

```
python tools/build_sign_catalogue.py
```

The script reads `data/bank.js`, verifies every referenced image exists, and
writes `data/signs.bank.js`. It does not touch `data/signs.js`. If a question id
disappears from the bank the script prints `SKIPPED` with the reason.

---

## 3. Conflicts between the bank and the gazette (instructor review)

> **Correction (see `docs/30-gazette-lesson-verification.md`):** the speed limits
> below were re-checked against the Official Gazette n° 01 of 01/01/2003
> (Presidential Decree n° 85/01). Speed limits are **Article 29** (not 28):
> outside built-up areas **100 km/h** (cars ≤ 3,500 kg), **75 km/h** (taxis),
> 60 km/h (3,500–12,500 kg and public passenger transport), 50 km/h (over
> 12,500 kg and mopeds), 25 km/h (agricultural and special vehicles); inside
> built-up areas **60 km/h** (person-carrying cars, ≤ 1 t) and **40 km/h**
> (all other vehicles). The lessons in `data/lessons.js` were corrected on
> 2026-12-22; the table below is kept only as the original review note.

These are **not** silently changed. Each needs a human decision.

| Question | Bank key | Gazette | Action |
|----------|----------|---------|--------|
| RW-0042 | 75 km/h for a taxi ≤ 3500 kg | **70 km/h** (Ingingo 28) | Decide which to teach. If the national exam still expects 75, keep 75 and add a note; otherwise correct the key. |
| RW-0223 | "dead end" | picture is road works | Key/picture mismatch; fix the key or replace the image. |
| RW-0213 / RW-0400 | "end of dual carriageway" | picture is end of motorway | Wording is close but not identical; confirm the exam's preferred term. |
| RW-0201 | "no parking for a long time" | blue circle + one diagonal = no parking | Fine, but the wording is unusual; confirm. |
| RW-0383 | was "Ntuhagarare" (do not stop) | picture is P crossed out = no parking | Label corrected to "Ntihabikwa (P)" in the catalogue. The bank's own wording is untouched. |

### Speed limits (verified against Ingingo 28)

Outside built-up areas:

- 80 km/h — motorcycles and cars ≤ 3500 kg (except taxis and public transport)
- 70 km/h — taxis ≤ 3500 kg
- 60 km/h — vehicles 3500–12500 kg and public transport
- 50 km/h — over 12500 kg and mopeds (velomoteri)
- 25 km/h — agricultural and special vehicles

Inside built-up areas:

- 50 km/h — passenger cars
- 40 km/h — all other vehicles

The old in-app guide said "60 in town, 80 outside" and was wrong. It is now the
text above, cited to Ingingo 26, 28 and 31.

---

## 4. Still open

- Instructor sign-off on the 16 lessons and on the 49 catalogue labels.
- The 10 withheld records (`duplicate` / `bad_options` / `needs_key`) are still
  out of the bank; the 5 picture-answer questions and RW-0360 still need human
  patching.
- The 18 hand-drawn SVG replacements need a visual accuracy check. Those used in
  the catalogue are 229, 253, 254, 255, 369, 371, 374, 405, 414, 420 and 421
  (367 was dropped because it was drawn with a prohibition ring instead of the
  blue priority square).
- The lesson rewrite (rule → what you do → example → trap) is planned in
  [18-roadmap.md](18-roadmap.md). The current text is accurate but dense.
