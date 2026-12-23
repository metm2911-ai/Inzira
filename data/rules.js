/* Inzira — question → lesson block suggestion rules.
 *
 * Used ONLY to prefill the admin review UI (suggestMaterial). A learner sees a
 * material only after an administrator approves it for that question AND the
 * global "Learning materials" switch is ON (see ruleFor() in app.js). First
 * match wins, so specific rules come before general ones.
 *
 *   l : lesson id in data/lessons.js
 *   b : block id inside that lesson
 *   a : article label to show next to the answer (optional)
 *   m : RegExp tested against the question text
 *
 * Article numbers verified against Official Gazette n° 01 of 01/01/2003
 * (Presidential Decree n° 85/01 of 02/09/2002) — see docs/30.
 */
window.INZIRA_RULES = [
  /* ---- speed (Art 29) -------------------------------------------------- */
  { l: "umuvuduko", b: "town", a: "29", m: /(mu nsisiro|mu mujyi|agglom|en ville)/i },
  { l: "umuvuduko", b: "outside", a: "29", m: /(hanze y'umujyi|hors agglom|hors des agglom)/i },
  { l: "umuvuduko", b: "outside", a: "29", m: /(tagisi|taxi|mavatiri)/i },
  { l: "umuvuduko", b: "outside", a: "29", m: /(12500|12 500|3[.,]5|3500|toni|tonnes)/i },
  { l: "umuvuduko", b: "conditions", a: "26", m: /(imvura|gihu|ikigoroba|brouillard|pluie|verglas)/i },
  { l: "umuvuduko", b: "gap", a: "31", m: /(intera|distance|following|siga)/i },

  /* ---- accidents and first aid (Exam Pack 22) ------------------------- */
  { l: "impanuka", b: "stop", a: "4", m: /(mpanuka.*(hagarara|rinda|mpandeshatu|amatara yose ndangacyerekezo)|guhagarara ako kanya.*mpanuka)/i },
  { l: "impanuka", b: "victims", a: "4", m: /(abakomeretse|inkomere|112|ubutabazi.*hamagara|ntukimike|gutumiza ubutabazi)/i },
  { l: "impanuka", b: "details", a: "4", m: /(inyandiko.*mpanuka|umwirondoro|byangijwe gusa|polisi.*mpanuka)/i },

  /* ---- dimensions, loads and weights (Exam Pack 20) ------------------- */
  { l: "ingano-nimitwaro", b: "vehicle-size", a: "57", m: /(ubugari.*(2[.,]65|2,65)|uburebure.*(metero 11|m 11|metero 7|m 7|17[.,]4)|ubuhagarike.*4[.,]20|2[.,]70|3[.,]50|igice kirenga ku biziga)/i },
  { l: "ingano-nimitwaro", b: "load-size", a: "61–63", m: /(umutwaro.*(2[.,]50|2[.,]75|metero 3|3 m)|ibiro by'imyaka|ibyatsi|ubuhagarike.*m 4|kurenga inyuma|agatambaro gatukura|cm 50)/i },
  { l: "ingano-nimitwaro", b: "moto-load", a: "64–65", m: /(umutwaro.*(igare|velomoteri|ipikipiki|romoruki)|0[.,]75|1[.,]25|cm 30|cm 50.*inyuma)/i },
  { l: "ingano-nimitwaro", b: "weights", a: "67", m: /(toni|uburemere ntarengwa.*(ikamyo|umutambiko|imitambiko)|imitambiko itatu|tandem|12500)/i },

  /* ---- vehicle lights: what is required (Exam Pack 18) ---------------- */
  { l: "amatara-ibisabwa", b: "rules", a: "75", m: /(utugarurarumuri|ibara ry'amatara|ubwoko bumwe|ingufu zingana|ibiri cyangwa menshi|arenze abiri|nta tara.*(ritukura|ryera|ry'umuhondo))/i },
  { l: "amatara-ibisabwa", b: "height", a: "75, 77, 79", m: /(ubuhagarike bw'amatara|hejuru y'ubuso|1[.,]90|1[.,]55|1[.,]20|cm 40|hasi ya|hasi y'ibipimo|aho ishirwa|inguni y'ibumoso)/i },
  { l: "amatara-ibisabwa", b: "range", a: "78", m: /(amaremare.*(m 100|m 75|metero 100|metero 75|kure)|amagufi.*(m 40|m 15|metero 40|metero 15)|gusubira inyuma.*m 20|125|kureba kure)/i },
  { l: "amatara-ibisabwa", b: "signal", a: "79, 80", m: /(ndangacyerekezo|itara ryo guhagarara|umyatsa.*inshuro|m 150|m 300|ndangaburumbarare)/i },
  { l: "amatara-ibisabwa", b: "special", a: "36, 76", m: /(ubururu.*(amyatsa|amatara)|otobisi z'abanyeshuri|icyatsi.*tagisi|2[.,]10|ndangaburumbarare.*bugari|ubuhinzi.*ntibitegetswe)/i },

  /* ---- vehicle equipment (Exam Pack 19) ------------------------------- */
  { l: "ibikoresho", b: "brakes", a: "74", m: /(feri|16%|muzamuko|gacuri|gutabara)/i },
  { l: "ibikoresho", b: "horn-mirror", a: "83–84", m: /(ihoni|indorerwamo)/i },
  { l: "ibikoresho", b: "tyres-glass", a: "85–87", m: /(inziga|imigongo|ikirahure|agahanagura|akoza-kirahure|ibyotsi|impombo|ubujyakuzimu)/i },
  { l: "ibikoresho", b: "safety-kit", a: "88", m: /(agahago k'ubutabazi|mpandeshatu.*(40|cm)|umukandara|icyerekana umuvuduko|utudufatisho|ibipfunyika|gufasha guhumeka)/i },

  /* ---- trailers and convoys (Exam Pack 20) ---------------------------- */
  { l: "ingano-nimitwaro", b: "trailer", a: "70–71", m: /(ukurura|gukurura|umugozi|imirongo y'ibinyabiziga|metero 3.*(umurongo|fastening)|ubugari bwa romoruki|romoruki.*(uburebure|uburemere|ubugari|imirongo))/i },

  /* ---- priority and junctions ---------------------------------------- */
  { l: "inkomane", b: "special", a: "16", m: /(kizenguruka|rond-point|giratoire|carrefour à sens)/i },
  { l: "inkomane", b: "special", a: "15", m: /(igitaka|kayira|chemin de terre|voie de terre)/i },
  { l: "inkomane", b: "right", a: "16", broad: 1, m: /(iburyo|à droite|priorité à droite)/i },
  { l: "inkomane", b: "slow", a: "15", broad: 1, m: /(isangano|inkomane|intersection|carrefour)/i },
  { l: "abanyamaguru", b: "crossing", a: "27", broad: 1, m: /(mwambuko|passage piéton|piéton|piétonne)/i },

  /* ---- traffic lights -------------------------------------------------- */
  { l: "amatara", b: "flashing", a: "107", m: /(umyatsa|imyatsa|rimyatsa|clignot)/i },
  { l: "amatara", b: "colors", a: "104", broad: 1, m: /(itukura|feu rouge|rouge)/i },
  { l: "amatara", b: "colors", a: "104", broad: 1, m: /(umuhondo|orange)/i },
  { l: "amatara", b: "sequence", a: "105", m: /(urutonde|séquence|amategeko y'amatara)/i },
  { l: "amatara", b: "colors", a: "104", broad: 1, m: /(icyatsi|feu vert|vert)/i },

  /* ---- overtaking ----------------------------------------------------- */
  { l: "kunyura", b: "overtaken", a: "21(6)", m: /(anyuzweho|kukunyuraho|unyuriweho|ugiweho|watangiye kukunyura|umukurikiye[^.]*kumunyuraho)/i },
  { l: "kunyura", b: "never", a: "22", m: /(nta kunyura|interdit de dépasser|kunyura.*(inkomane|isangano|mupando|gihu))/i },
  { l: "kunyura", b: "space", a: "21", m: /(cm 50|50 cm|metero 1|m 1|umwanya usigwa)/i },
  { l: "kunyura", b: "left", a: "21", m: /(kunyura|dépass)/i },

  /* ---- stopping, parking, lights on the vehicle ----------------------- */
  { l: "guhagarara", b: "beams", a: "43, 78", m: /(amaremare|amagufi|feux de route|feux de croisement)/i },
  { l: "guhagarara", b: "lights", a: "42", m: /(nijoro|ijoro|nuit|murika|éclairage)/i },
  { l: "guhagarara", b: "parking", a: "34–35", broad: 1, m: /(C20|kubika|guhagarara umwanya|stationn|pariki|parking)/i },
  { l: "guhagarara", b: "where", a: "32–33", broad: 1, m: /(kubika|guhagarara|stationn|s'arrêter)/i },

  /* ---- pedestrians and emergency ------------------------------------- */
  { l: "abanyamaguru", b: "emergency", a: "36–37", m: /(ubutabazi|ambulans|pompi|urgence|sirène)/i },
  { l: "abanyamaguru", b: "groups", a: "38", m: /(abasirikare|abanyeshuri|scolaires|militaire)/i },
  { l: "abanyamaguru", b: "meter", a: "14", broad: 1, m: /(5 km|metero 1|m 1|piéton)/i },

  /* ---- signs ---------------------------------------------------------- */
  { l: "ibyapa-ikizamini", b: "shape", a: "93, 97", m: /(mpandeshatu|triangle|uruziga rutukura|cercle rouge|uruziga rw'ubururu|cercle bleu)/i },
  { l: "ibyapa-ikizamini", b: "priority", a: "93, 111", m: /(STOP|tanga inzira|give way)/i },
  { l: "ibyapa-ikizamini", b: "info", a: "92, 103", m: /(icyapa cy'inyongera|panneau additionnel|kiyobora)/i },
  { l: "ibirango", b: "lines", a: "110", m: /(umurongo|ligne|marquage)/i },

  /* ---- documents ------------------------------------------------------ */
  { l: "inyandiko", b: "inspection", a: "141–142", m: /(isuzuma|visite technique|contrôle technique)/i },
  { l: "inyandiko", b: "registration", a: "121–122, 124", m: /(iyandikwa|carte grise|immatricul|ikarita y'ikinyabiziga)/i },
  { l: "inyandiko", b: "licence", a: "6, 11", m: /(uruhushya|permis)/i }
];
