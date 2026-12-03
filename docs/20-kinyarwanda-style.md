# Kinyarwanda style guide

The app is read by people who left school early, on a borrowed phone, often
once. If a word makes them stop and think, it is the wrong word.

The register we are aiming for is the one used by the app we compete with:
short imperative sentences, everyday nouns, no abstractions. Their copy reads
*"Tangira ikizamini cya 01 ku buntu"* — "start exam 01 for free" — not
*"uburenganzira bwo gukoresha ikizamini"*.

## The rules

1. **Address the learner as *we*.** "Kora", "Reba", "Soma", "Hitamo" — not
   "Umukoresha ashobora...".
2. **One idea per sentence.** If it needs a comma and an "and", split it.
3. **Name the thing, not the concept.** *Ikizamini*, *ikibazo*, *igisubizo*,
   *isomo*, *icyapa*, *amanota*, *itegeko*. Avoid *ubushobozi*, *uburenganzira*,
   *imikorere*, *sisitemu* unless the law itself uses them.
4. **Verbs over nouns.** "Kora ikizamini" beats "gukora ikizamini".
5. **Numbers, not adjectives.** "Ibibazo 10" beats "ibibazo bike".
6. **Keep the legal term, explain it once.** *Ingingo* stays, because the exam
   and the gazette use it; the same sentence must say what it means in plain
   words.
7. **Never blame.** "Ntibyagenze neza" not "wakoze nabi".
8. **Two lines maximum** for any explanation on a button row.

## Glossary

| Concept | Avoid | Use | Why |
|---|---|---|---|
| Road signs | Ibimenyetso | **Ibyapa** | *Ibimenyetso* also means symbols, signals, symptoms. The content already says *ibyapa*. |
| Statistics tab | Imibare | **Amanota** | *Imibare* is "numbers"; *amanota* is what the learner came for. |
| Readiness | Ubushobozi bwo gutsinda | **Uko witeguye** | Concrete: how ready you are. |
| Next action | Icyo ukora ubu | **Kora iki ubu** | Imperative, plainer. |
| Unlock (paid) | Fungura byuzuye | **Bona byose** | *Fungura* also means open a door/file. *Bona* = get. |
| Free tier | Konti y'ubuntu | **Ubuntu** | No need for "account" when there is no account. |
| Explanation | Ibisobanuro | **Icyo wakwiye kumenya** | Tells the learner what it is for. |
| Mistake cause | Icyo wakoze nabi | **Icyatumye ukora ikosa** | Same meaning, no blame. |
| Question bank | Banki y'ibibazo | **Ibibazo 394** | Say the number. |
| Practice | Imyitozo y'ibibazo | **Imyitozo** | The activity, not the theory. |
| Save a question | Kubika ikibazo | **Bika ikibazo** | *Bika* is the everyday verb for save/keep. |
| Saved questions | Ibibazo byabitswe | **Ibibazo wabitse** | Second person: "the questions *you* saved". |

## Sentence patterns to reuse

- **Instruction:** `Kora + [thing].` — *Kora ikizamini.*
- **Limit:** `[thing] + [number].` — *Ibibazo 10, amasomo 2.*
- **Condition:** `[action], hanyuma + [action].` — *Soma isomo, hanyuma ukore ibibazo.*
- **Reassurance:** `Ntibyago. + [what to do].` — *Ntibyago. Subiramo ibibazo wacitse.*
- **Rule with source:** `[plain rule] (Ingingo ya N).`

## Where the strings live

All UI copy is in the `I18N` object in `app.js`: `rw`, `en`, `fr`. Adding a key
to only one language shows the raw key in the others, so add to all three.

The bottom tab labels are in `index.html` and are always Kinyarwanda.

## Review checklist

- [ ] Would a learner who finished P6 understand it on first read?
- [ ] Is there an abstract noun that can become a verb?
- [ ] Is every number spelled out rather than described?
- [ ] Does any sentence blame the learner?
- [ ] Does a legal term have a plain gloss next to it?
