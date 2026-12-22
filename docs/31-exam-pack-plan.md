# Exam-pack lesson plan — what the 16 lessons do not yet cover

Status: **built** — lessons 17–24 are in `data/lessons.js` (24 lessons, 96 blocks);
`data/free.js` and `data/premium.enc` rebuilt; service-worker cache `inzira-v72`.
(The free bundle still contains only lessons 1–2.)

## 1. Are the 16 lessons enough on their own?

**No.** They teach the core road rules correctly (after the gazette fixes in
`docs/30-gazette-lesson-verification.md`), but they do not explain every rule the
394-question bank tests.

All 394 questions carry a `rulemap.js` label pointing at one of the 16 lessons
(234 at a block, 160 at lesson level). That label is a filing aid for review — it
does not mean the lesson text teaches the point. Examples:

| Bank cluster (rough count) | In the 16 lessons today? |
|---|---|
| Sign-picture questions (`signs` topic, ~114 with pictures) | Only families, shapes, placement and line meanings. The individual signs are taught only in the **Ibyapa** tab (69 cards). |
| Vehicle lights rules (~47 questions) | Only 2 lessons touch them; exact colours, number, heights and visibility distances (Arts 75–80) are not taught. |
| Vehicle equipment: brakes, horn, mirrors, tyres, wipers, seat belts, triangle, first-aid kit (~21 questions) | Not taught (Arts 74, 83–88). |
| Dimensions, loads and weights (~33 questions) | Not taught (Arts 57–73). |
| Documents, registration, plates, inspection (~7–20 questions) | Only one short lesson (L15); many registration details are missing (Arts 121–142). |
| Accidents and first aid (~6–15 questions) | Not taught (Arts 4, 8, 88). |
| Speed limits | Now correct in L12 (Art 29: 100/75/60/50/25; town 60/40). |

**Per mock exam** (20 questions, pass mark 12): every mock has **6–8 sign
questions**, **1–5 light/equipment questions** and **0–7 dimension/load questions**.
A student who only masters the 16 lessons covers roughly 8–10 questions per mock —
below 12/20. The full app (16 lessons + 69 sign cards + practice + 19 mocks) is a
better story, but lessons alone are not enough.

## 2. Proposed Exam Pack — 8 new lessons (17–24)

All grounded in the same gazette (Decree 85/01); Kinyarwanda body, RW/EN/FR
titles and ledes like the existing lessons. Appended after lesson 16, premium only
(`free.js` keeps lessons 1–2).

| # | id | Title (RW) | Topic | Covers (bank cluster) | Gazette articles |
|---|----|------------|-------|-----------------------|------------------|
| 17 | `ibyapa-ikizamini` | Ibyapa by'ikizamini: uko usoma icyapa | signs | Sign-picture questions (~114): shape/colour reading, priority, stop/give-way, prohibition/obligation, supplementary panels; points to the Ibyapa cards for the pictures | 92, 93, 97, 98, 99, 101, 103, 115–119 |
| 18 | `amatara-ibisabwa` | Amatara y'ikinyabiziga: ibisabwa | lights | Lights rules (~47): colours, max two of a kind, same colour/intensity/symmetry, heights, visibility distances, indicators, brake, reversing, school-bus/taxi/priority lights | 75–80 |
| 19 | `ibikoresho` | Ibikoresho by'ikinyabiziga | safety | Brakes (service/parking 16 %/emergency), horn distances, mirrors, wipers, tyres, silencer, speedometer, warning triangle, first-aid kit, seat belts (~21+) | 74, 83–88 |
| 20 | `ingano-nimitwaro` | Ingano, imitwaro n'uburemere | safety | Width/length/height limits, load fixing and overhang, wide loads, axle and total weights, trailers, convoys (~33) | 57–73 |
| 21 | `inyandiko-zose` | Inyandiko, uruhushya n'iyandikwa | docs | Licence categories A–F, provisional licence rules, registration, changes, plates, registration card, inspection intervals and first inspection (~20) | 6–8, 121–142 |
| 22 | `impanuka` | Impanuka n'ubutabazi | safety | Stopping and securing the scene, warning triangle/indicators, injured persons, calling for help (112), identity, reporting, minor accidents (~6–15) | 4, 8, 88 |
| 23 | `abandi-bakoresha` | Abanyamaguru, abanyeshuri n'inyamaswa | safety | Pedestrians and crossings, school groups and school buses, animals, cyclists, children in front seats, emergency vehicles (~36) | 14, 27, 28, 32, 36–38, 48, 53, 76 |
| 24 | `ibirango` | Ibirango byo ku muhanda | signs | Road markings: continuous/broken lines, nearest line, yellow kerb line, parking strip, stop line, give-way triangles, crossings, arrows, temporary marks, reflector posts | 109–111, 113–114, 119 |

Free lessons stay at 2; the paywall text “2 lessons” stays true. The `LESSONS`
array length drives every count in the UI, so no screen changes are needed.

## 3. To build the Exam Pack

1. Write lessons 17–24 in `data/lessons.js` (same block structure; verified article
   quotes and numbers).
2. Rebuild `data/free.js` and `data/premium.enc` (`tools/build_phase05_bundles.py`),
   bump the `sw.js` cache, re-sync `Inzira-Android-App/www`, rebuild the APK.
3. Update README/docs counts (16 → 24 lessons) and the lesson numbers on the
   Kwiga screen (automatic: `pad(l.n)`).
