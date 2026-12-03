/* Inzira — question → lesson block map.
 *
 * Used after a wrong answer (practice and mock review) to open the exact block
 * that explains the mistake, instead of dropping the learner at the top of a
 * lesson. First match wins, so put specific rules before general ones.
 *
 *   l : lesson id in data/lessons.js
 *   b : block id inside that lesson
 *   a : article label to show next to the answer (optional)
 *   m : RegExp tested against the question text
 *
 * Edit freely: this file is content, not code.
 */
window.INZIRA_RULES = [
  /* ---- speed --------------------------------------------------------- */
  { l: "umuvuduko", b: "town", a: "28", m: /(mu nsisiro|mu mujyi|agglom|en ville)/i },
  { l: "umuvuduko", b: "outside", a: "28", m: /(hanze y'umujyi|hors agglom|hors des agglom)/i },
  { l: "umuvuduko", b: "outside", a: "28", m: /(tagisi|taxi|mavatiri)/i },
  { l: "umuvuduko", b: "outside", a: "28", m: /(12500|12 500|3[.,]5|3500|toni|tonnes)/i },
  { l: "umuvuduko", b: "conditions", a: "26", m: /(imvura|gihu|ikigoroba|brouillard|pluie|verglas)/i },
  { l: "umuvuduko", b: "gap", a: "31", m: /(intera|distance|following|siga)/i },

  /* ---- priority and junctions ---------------------------------------- */
  { l: "inkomane", b: "special", a: "16", m: /(kizenguruka|rond-point|giratoire|carrefour à sens)/i },
  { l: "inkomane", b: "special", a: "15", m: /(igitaka|kayira|chemin de terre|voie de terre)/i },
  { l: "inkomane", b: "right", a: "16", broad: 1, m: /(iburyo|à droite|priorité à droite)/i },
  { l: "inkomane", b: "slow", a: "15", broad: 1, m: /(isangano|inkomane|intersection|carrefour)/i },
  { l: "abanyamaguru", b: "crossing", a: "27", broad: 1, m: /(mwambuko|passage piéton|piéton|piétonne)/i },

  /* ---- lights --------------------------------------------------------- */
  { l: "amatara", b: "flashing", a: "107", m: /(umyatsa|clignot)/i },
  { l: "amatara", b: "colors", a: "104", broad: 1, m: /(itukura|feu rouge|rouge)/i },
  { l: "amatara", b: "colors", a: "104", broad: 1, m: /(umuhondo|orange)/i },
  { l: "amatara", b: "sequence", a: "105", m: /(urutonde|séquence|amategeko y'amatara)/i },
  { l: "amatara", b: "colors", a: "104", broad: 1, m: /(icyatsi|feu vert|vert)/i },

  /* ---- overtaking ----------------------------------------------------- */
  { l: "kunyura", b: "overtaken", a: "21(4)", m: /(anyuzweho|kukunyuraho|unyuriweho|ugiweho|watangiye kukunyura|umukurikiye[^.]*kumunyuraho)/i },
  { l: "kunyura", b: "never", a: "22", m: /(nta kunyura|interdit de dépasser|kunyura.*(inkomane|isangano|mupando|gihu))/i },
  { l: "kunyura", b: "space", a: "21", m: /(cm 50|50 cm|metero 1|m 1|umwanya usigwa)/i },
  { l: "kunyura", b: "left", a: "21", m: /(kunyura|dépass)/i },

  /* ---- stopping, parking, lights on the vehicle ----------------------- */
  { l: "guhagarara", b: "beams", a: "77–78", m: /(amaremare|amagufi|feux de route|feux de croisement)/i },
  { l: "guhagarara", b: "lights", a: "42", m: /(nijoro|ijoro|nuit|murika|éclairage)/i },
  { l: "guhagarara", b: "parking", a: "34", broad: 1, m: /(C20|bujijwe|interdit de stationner)/i },
  { l: "guhagarara", b: "where", a: "32", broad: 1, m: /(kubika|guhagarara|stationn|s'arrêter)/i },

  /* ---- pedestrians and emergency ------------------------------------- */
  { l: "abanyamaguru", b: "emergency", a: "36–37", m: /(ubutabazi|ambulans|pompi|urgence|sirène)/i },
  { l: "abanyamaguru", b: "groups", a: "38", m: /(abasirikare|abanyeshuri|scolaires|militaire)/i },
  { l: "abanyamaguru", b: "meter", a: "14", broad: 1, m: /(5 km|metero 1|m 1|piéton)/i },

  /* ---- signs ---------------------------------------------------------- */
  { l: "ibyapa-iburira", b: "shape", a: "93", m: /(mpandeshatu|triangle)/i },
  { l: "ibyapa-bibuza", b: "shape", a: "97", broad: 1, m: /(uruziga rutukura|cercle rouge|kubuza|interdi)/i },
  { l: "ibyapa-bibuza", b: "shape", a: "97", broad: 1, m: /(uruziga rw'ubururu|cercle bleu|gutegeka|obligation)/i },
  { l: "ibyapa-iyobora", b: "stop", a: "111", m: /(STOP|stop)/i },
  { l: "ibyapa-iyobora", b: "lines", a: "109–110", m: /(umurongo|ligne|marquage)/i },

  /* ---- documents ------------------------------------------------------ */
  { l: "inyandiko", b: "inspection", a: "141–142", m: /(isuzuma|visite technique|contrôle technique)/i },
  { l: "inyandiko", b: "registration", a: "121–122", m: /(iyandikwa|carte grise|immatricul|ikarita y'ikinyabiziga)/i },
  { l: "inyandiko", b: "licence", a: "11", m: /(uruhushya|permis)/i }
];