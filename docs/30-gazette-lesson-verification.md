# Lesson verification against the Official Gazette (Decree n° 85/01)

Status: **applied** to `data/lessons.js` on 2026-12-22 (all section 2–4 fixes and
section 5 wording). Bundles `data/free.js` and `data/premium.enc` were rebuilt
with `tools/build_phase05_bundles.py` after the edit.

Source checked: `C:\Users\User\Desktop\Bank question\Official Gazette.pdf`
- *Official Gazette n° 01 of 01/01/2003* — **Presidential Decree n° 85/01 of 02/09/2002 regulating general traffic police and road traffic**, 235 pages, Kinyarwanda / English / French.
- The PDF text is laid out in three columns. The Kinyarwanda column was extracted page by page and split into articles (`Ingingo ya N`), then each lesson block was compared with the Kinyarwanda article and the English column as a cross-check.

> Note on the source line in `data/lessons.js`: the header says the lessons come from
> "LIVRE DU MAITRE — CODE DE LA ROUTE" (106 pages). This PDF is the 2003 Official Gazette
> of Decree 85/01. If the lessons were written from a newer *Livre du Maître*, that book must
> be checked too — but wherever the two disagree, this gazette is the binding text.

---

## 1. Result in one page

- **16 lessons, 58 blocks + 16 key lists** checked.
- **Most of the teaching is faithful** to the gazette: stopping distance, priority to the right,
  overtaking on the left, 1 m / 5 km/h near pedestrians, inspections, seat/age basics, lights,
  signs families, placement heights, etc.
- **5 factual errors** (wrong numbers or wrong rule statements) and **6 wrong article
  citations**. Three examples use numbers the gazette does not contain.
- `docs/13-lessons-and-sign-library.md` repeats the same wrong speed table (80/70, "Ingingo 28").

| # | Lesson | Cited articles | Verdict |
|---|--------|----------------|---------|
| 1 | Inzira n'abayigendamo | 2, 8, 10 | OK |
| 2 | Umuyobozi n'inshingano ze | 10, 11, 13, 26 | Mostly OK — incomplete ages, Art 13 wording, "80 km/h" example |
| 3 | Ibyapa: amoko n'ububasha | 91, 92, 93 | Mostly OK — add Art 5 and Art 97 citations |
| 4 | Ibyapa biburira | 93, 94 | OK — remove invented "30 km/h" example |
| 5 | Ibyapa bibuza n'ibitegeka | 97, 98, 99, 101 | Mostly OK — missing blue-face exception, C20a/C20b meaning |
| 6 | Ibyapa biyobora n'imirongo | 103, 109, 110, 111 | OK — minor omissions |
| 7 | Amatara y'ibimenyetso | 105, 106, 107 | **2 problems** — colours are Art 104; two-colour sequence wrong |
| 8 | Uruhande n'ibisikana | 12, 19, 20 | OK — optional details |
| 9 | Kunyuranaho | 21, 22 | Mostly OK — key omits bicycles; junction exceptions |
| 10 | Inkomane n'uburenganzira | 15, 16, 27 | Mostly OK — 27 unused here; two give-way cases missing |
| 11 | Guhindura icyerekezo | 17, 25, 44, 45 | **2 problems** — 30 m should be 50 m; "yield" block mis-cited |
| 12 | Umuvuduko n'intera y'umutekano | 26, 28, 31 | **Major** — wrong article (28→29) and wrong limits (80/70 → 100/75; town 50 → 60) |
| 13 | Guhagarara, kubika n'amatara | 32, 34, 42, 77 | **Mis-cited** — prohibitions are Art 33; light use is Art 43; C20 wording |
| 14 | Abanyamaguru n'ubutabazi | 14, 27, 36, 38 | Mostly OK — green-light example unsupported; add Art 37 |
| 15 | Inyandiko, uruhushya n'isuzuma | 11, 121, 141, 142 | Mostly OK — add Art 6/122; ages incomplete |
| 16 | Amatara y'ikinyabiziga | 42, 76, 77, 78, 79 | **Mis-cited** — indicators Art 80, layout Art 75, beam use Art 43 |

---

## 2. Factual errors (must fix)

### 2.1 Lesson 12 — speed limits are Article 29, not 28

**Gazette, Ingingo ya 29** (p. 43):

- Outside built-up areas:
  - a) motorcycles and motor vehicles ≤ 3,500 kg (except taxis and public passenger transport): **100 km/h**
  - b) taxis / hackney cabs ≤ 3,500 kg: **75 km/h**
  - c) 3,500–12,500 kg and public passenger transport (other than b): **60 km/h**
  - d) over 12,500 kg (or train weight) and mopeds: **50 km/h**
  - e) agricultural, banded-wheel, unsprung and other special vehicles: **25 km/h**
- Inside built-up areas:
  - a) vehicles used only to carry persons (except public transport) and vehicles carrying at most one tonne: **60 km/h**
  - b) all other vehicles: **40 km/h**
  - Prefects may impose lower limits.

**What the lesson says:** "Ingingo ya 28: 80 km/h … 70 …" and "Mu nsisiro: 50 km/h …".
Article 28 is about frightened animals. The lesson must say **Article 29** and the numbers above.

Also update:
- lesson `articles`: `[26, 28, 31]` → `[26, 29, 31]`
- key: "80 hanze… Tagisi 70…" → "100 hanze (tagisi 75); 60 mu nsisiro ku modoka z'abantu, 40 ku bindi."
- lesson 2 example "80 km/h ni byinshi" → "100 km/h ni ntarengwa ariko birashobora kuba byinshi".
- `docs/13-lessons-and-sign-library.md` section "Speed limits (verified against Ingingo 28)" → Article 29 and the values above.

This also resolves **RW-0042**: the gazette says **75 km/h** for taxis ≤ 3,500 kg, matching the bank key.

### 2.2 Lesson 11 — signal at least 50 m before turning, not 30 m

**Gazette, Ingingo ya 44** (p. 66): the driver must signal clearly and sufficiently in advance,
"**akiri muri m 50 nibura**" (at least 50 m before), using the indicator or the arm.

Lesson `do`: "Erekana nibura m 30 mbere y'aho uhindukira." → **change 30 to 50**.

### 2.3 Lesson 7 — two-colour lights are lit together, then go off alternately

**Gazette, Ingingo ya 105(2)(b):** "Itara ritukura n'itara ry'icyatsi kibisi azima akurikirana
yabanje kwakirizwa rimwe." (red and green are lit **jointly**, then extinguish alternately).

Lesson says "itukura n'icyatsi byaka bikurikiranye" (lit one after the other) → wrong.
Change to: "Ku matara abiri, itukura n'icyatsi bibanza gukana rimwe, hanyuma bikazimira mu kanya."

**Also in lesson 7:** the "Amabara" block quotes **Article 104** (red = no passing, yellow = stop
unless too close, green = go) but the lesson's article list is `[105, 106, 107]`. Add `104` and
write "Ingingo ya 104" in the block.

### 2.4 Lesson 14 — the green-light pedestrian example is not supported by Article 27

**Gazette, Ingingo ya 27** (p. 43): the rule applies "aho uburyo bwo kugenda mu muhanda
butagengwa n'umukozi ubifitiye ububasha cyangwa n'ibimenyetso by'umuriro" — where traffic is
**not** regulated by an officer or lights. The lesson's example says: "N'iyo ufite icyatsi,
umunyamaguru uri ku mwambuko abanza." That is not what Article 27 says (at signalised
crossings pedestrians have their own signal).

Fix the example: "Ku mwambuko utagenzurwa n'amatara cyangwa umupolisi, umunyamaguru uri ku
mwambuko abanza." And add the condition to the `law` text.

---

## 3. Wrong or missing citations

| Lesson / block | Says | Gazette actually says |
|---|---|---|
| 7 colours | (no article; list 105–107) | **Art 104** — meaning of red / yellow / green |
| 11 yield | "Ingingo ya 45 na 46: … abanyamaguru n'abagenda mu muhanda uvuyemo bahita" | **Art 25(3)** (yield to vehicles and pedestrians) and **Art 17(2)** (signal continues during the manoeuvre). Art 45 = signal when slowing down; Art 46 = indicating does not remove your duties |
| 12 outside / town | "Ingingo ya 28" | **Art 29** (28 = animals near the road) |
| 13 where | "Ingingo ya 32: … ntuhagarare ku mwambuko…" | **Art 33** lists where stopping/parking is forbidden (within 5 m before a pedestrian crossing, on bridges, within 10 m of a junction, 20 m urban / 100 m outside in curves, etc.). Art 32 = how/where you must park (right side, ≤ 50 cm from the kerb, ≥ 1 m for pedestrians on a pavement) |
| 13 beams | "Ingingo ya 77 na 78: amaremare akoreshwa aho ijuru rikeye kandi nta wundi uri imbere…" | **Art 43** — bright lights off on lit roads, when meeting a vehicle, and when following at < 50 m; fog lights below 100 m visibility. Art 78 = ranges (main 100 m, dipped 40 m) |
| 16 signals | "Ingingo ya 76 na 77: … amatara ndangacyerekezo…" | **Art 80** — direction indicators (front white/yellow, rear red/amber, 150 m night / 20 m day) |
| 16 layout | "Ingingo ya 76 na 77: amatara abiri y'ubwoko bumwe agomba kugira ibara rimwe n'ingufu zingana…" | **Art 75(4)** — same colour, same intensity, symmetrical; **Art 75(3)** — at most two lights of the same kind |
| 14 emergency | list `[14, 27, 36, 38]` | add **Art 37** (users must clear the way and stop if needed) |
| 3 order | police/light example | add **Art 5** (agents' orders) and **Art 97** (red/blue discs) |
| 15 licence | "Ingingo ya 11: uruhushya rutangwa ku nzego A–F" | Ages are Art 11; categories A–F are **Art 6(2)**, licence issued by National Police and exams are **Art 6(1),(4)** |

---

## 4. Incomplete or risky wording (improve while rewriting)

1. **Lesson 2 ages** — add the rest of Art 11: motorcycles 15 years alone / 17 with a passenger,
   14 for animal-drawn vehicles, 12 for cattle drivers.
2. **Lesson 2 "Ntukarengere abanyamaguru"** — Art 13 forbids overhanging the pavement, traffic
   island, road edges or cycle lanes with any part of the vehicle/load, and caps height at 4 m.
   It is not "do not drive through", and the stop advice belongs to Art 27/33.
3. **Lesson 5 shape** — Art 97(1): stop/parking signs have a **blue** face, not white.
4. **Lesson 5 range** — Art 98 applies on the side of the road where the sign is placed.
5. **Lesson 5 parking** — C20a = alternating parking; C20b = alternating stopping and parking
   (Art 99). The key "C20/C20b = ntuhagarara" and lesson 13's "C20 na C20b bibuza guhagarara" are
   imprecise: C20a does not forbid stopping.
6. **Lesson 6 lines** — Art 110(3): a broken line may also be crossed for a U-turn or a lane
   change, not only overtaking/turning.
7. **Lesson 8 hills** — Art 20(5) also says who reverses when the road is too narrow: single
   vehicle before a set, light before heavy, goods before public passengers; same category →
   descending vehicle (unless reversing is clearly easier for the ascending one).
8. **Lesson 9 key** — the 1 m gap is for pedestrians, **bicycles** and ridden animals (not only
   "abanyamaguru n'inyamaswa"). Art 22(3)(b) junction ban has exceptions (officer/lights,
   priority road, passing a left-turning vehicle on the right).
9. **Lesson 10** — move Art 27 to lesson 14 (it is not used here); add Art 15(2) (two-way into
   one-way) and 15(3) (untarred into tarred) to the "special" block.
10. **Lesson 14 crossing** — see §2.4.
11. **Lesson 15** — add Art 6/122; the card claim is supported (Arts 124, 129, 132).
12. **Lesson 16 beams** — Art 78(1): 100 m, but 75 m for engines ≤ 125 cm³; Art 78(2): dipped
    beams must light at least 40 m. The "use" rule is Art 43, not 77/78.
13. **Examples with invented numbers** — replace or label as advice, not law:
    - Lesson 2: "80 km/h ni byinshi" → use 100 km/h (Art 29)
    - Lesson 4: "30 km/h cyangwa nke" near a school → no such figure in the gazette; say "gabanya
      umuvuduko, witegure guhagarara" (Art 26/93)
    - Lesson 12: "amasegonda abiri" → keep as a driving tip, not as an article quotation
    - Lesson 14: "n'iyo ufite icyatsi…" → see §2.4

---

## 5. Suggested better wording (ready to apply)

**Lesson 7 — sequence**
> Ingingo ya 105: mu matara atatu, umuhondo ujya nyuma y'icyatsi kibisi, itukura rijya nyuma
> y'umuhondo, icyatsi kibisi kijya nyuma y'itukura. Ku matara abiri, itukura n'icyatsi bibanza
> gukana rimwe, hanyuma bikazimira mu kanya.

**Lesson 11 — signal**
> Ingingo ya 17 na 44: mbere yo guhindura icyerekezo cyangwa gukata, hindura umuvuduko, werekane
> hakiri kare (nibura m 50 mbere y'aho uhindukira), ufashe umwanya ukwiye.
> `do`: Erekana nibura m 50 mbere y'aho uhindukira.

**Lesson 11 — yield**
> Ingingo ya 17(2) na 25(3): ikimenyetso kiguma kugaragara kugeza uko uhinduye icyerekezo
> birangiye; abanyamaguru n'abagenda mu muhanda uvuyemo bahita. Ingingo ya 46: kwerekana
> ntibikuraho inshingano zo kwita ku bandi.

**Lesson 12 — outside**
> Ingingo ya 29: hanze y'umujyi — amapikipiki n'imodoka ≤ 3500 kg (bitari tagisi cyangwa
> ibinyabiziga bitwara abantu): 100 km/h; tagisi ≤ 3500 kg: 75 km/h; 3500–12500 kg n'ibinyabiziga
> bitwara abantu: 60 km/h; > 12500 kg na velomoteri: 50 km/h; ubuhinzi n'ibindi byihariye: 25 km/h.
> `ex`: Tagisi ≤ 3500 kg: 75 km/h, atari 100.

**Lesson 12 — town**
> Ingingo ya 29(3): mu nsisiro — imodoka zigenewe gutwara abantu gusa (bitari izitwara abantu
> benshi) n'izidashobora kwikorera ibirenze toni imwe: 60 km/h; ibindi binyabiziga byose: 40 km/h.

**Lesson 13 — where**
> Ingingo ya 32: guhagarara cyangwa kubika bigomba kuba ku ruhande rw'iburyo (uretse ku
> muhanda w'icyerekezo kimwe), hafi y'akayira (ntarengwa cm 50), kure y'umurongo ugabanya
> umuhanda; ku kayira k'abanyamaguru siga nibura m 1.
> Ingingo ya 33: ntuhagarare ku mwambuko w'abanyamaguru cyangwa mu m 5 mbere yawo, ku kiraro,
> hafi y'isangano (m 10), mu ikoni cyangwa hafi y'umupando.

**Lesson 13 — beams**
> Ingingo ya 43: amatara maremare azimwa iyo umuhanda umurikiwe bihagije, iyo ugiye kubisikana
> n'undi, no iyo ukurikiye undi ku ntera itarengeje m 50; amatara magufi n'ay'urugendo acanwa
> iyo utabona muri m 100; amatara kamenabihu iyo utabona muri m 100.
> Ingingo ya 78: amaremare amurika nibura m 100, amagufi nibura m 40.

**Lesson 16 — signals / layout**
> Ingingo ya 76, 77 na 80: ikinyabiziga kigomba kugira amatara ndangacyerekezo imbere n'inyuma,
> amatara ndanganyuma atukura n'utugarurarumuri.
> Ingingo ya 75: ntibyemewe kurenza amatara abiri y'ubwoko bumwe; iyo ari abiri cyangwa menshi
> agomba kugira ibara rimwe n'ingufu zingana kandi yashyizwe ku buryo buteganye.

---

## 6. To apply these fixes

1. Edit `data/lessons.js` (and the article list / key / lede of the lessons above).
2. Fix `docs/13-lessons-and-sign-library.md` speed table and source line.
3. Rebuild the free and premium bundles because `data/free.js` (first 2 lessons) and
   `data/premium.enc` (all 16 lessons) are generated files:

   ```
   $env:INZIRA_PG = "postgresql://..."
   python tools/build_phase05_bundles.py
   ```

   The script reads the content key from `private.content_keys`; it needs the database
   connection string (not currently set on this machine).
4. Bump `sw.js` cache, re-test the lesson screen, rebuild the APK.
