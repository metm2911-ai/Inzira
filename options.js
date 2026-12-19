/* Inzira — multiple-choice option preparation.
 *
 * Options are shuffled on every attempt, so a combination option such as
 * "A na B ni ibisubizo by'ukuri" ("A and B are correct") has to be re-lettered
 * against the new positions of the options it refers to. Every option is a
 * stable identity: its text and its `correct` flag travel together, and only
 * the displayed option letters inside combination answers are rewritten.
 *
 * Pure and DOM-free so tools/test_option_shuffle.js can load it in Node.
 */
(function (global) {
  "use strict";

  const LETTERS = "ABCDEFGH";

  // Connector between two option letters in a combination answer:
  // "A na B", "A and B", "A et B", "A or B", "A ou B", "A cyangwa B",
  // "A, B", "A & B", "A/B". Case-insensitive.
  const CONNECTOR = String.raw`\s*(?:,|&|\/|\b(?:na|and|et|or|ou|cyangwa)\b)\s*`;
  const LEADING_LIST = new RegExp(
    String.raw`^\s*([A-Ha-h])(?![A-Za-zÀ-ÿ0-9'])(?:${CONNECTOR}([A-Ha-h])(?![A-Za-zÀ-ÿ0-9']))+`,
    "i"
  );
  const SINGLE_LETTER = /(^|[^A-Za-zÀ-ÿ0-9'])([A-Ha-h])(?![A-Za-zÀ-ÿ0-9'])/g;

  // Find the option letters referenced by a combination answer. Returns null
  // when the text does not open with a letter list (e.g. "Ntagisubizo cy'ukuri",
  // "Icyapa A19", "70 km/h") or when a referenced letter does not exist among
  // the options.
  function findRefs(text, optionCount) {
    const s = String(text == null ? "" : text);
    if (!(optionCount >= 2)) return null;
    const m = LEADING_LIST.exec(s);
    if (!m) return null;
    const spans = [];
    const indexes = [];
    SINGLE_LETTER.lastIndex = 0;
    let t;
    while ((t = SINGLE_LETTER.exec(m[0])) !== null) {
      const start = t.index + t[1].length;
      const idx = LETTERS.indexOf(t[2].toUpperCase());
      if (idx < 0 || idx >= optionCount) return null;
      spans.push({ start, end: start + 1 });
      indexes.push(idx);
    }
    if (indexes.length < 2) return null;
    return { indexes, spans };
  }

  // Fisher–Yates. `order[newPos] = originalIndex`.
  function shuffleOrder(n, rng) {
    const rand = typeof rng === "function" ? rng : Math.random;
    const order = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    return order;
  }

  // Apply an explicit option order (order[newPos] = originalIndex), re-lettering
  // any combination answers and moving each option's correct flag with it.
  // Returns { options: [{ text, correct }], order, answerIndex } where
  // `answerIndex` is the correct option's position in the returned order.
  function applyOrder(optionTexts, answerIndex, order) {
    const texts = Array.from(optionTexts || [], (t) => String(t == null ? "" : t));
    const n = texts.length;
    if (!Array.isArray(order) || order.length !== n) throw new Error("order must match option count");
    const seen = new Array(n).fill(false);
    order.forEach((orig) => {
      if (!Number.isInteger(orig) || orig < 0 || orig >= n || seen[orig]) throw new Error("order must be a permutation");
      seen[orig] = true;
    });
    // Parse letter references against the ORIGINAL lettering before any move.
    const parsed = texts.map((t) => findRefs(t, n));
    const newPos = new Array(n);
    order.forEach((orig, pos) => { newPos[orig] = pos; });
    const options = order.map((orig) => {
      const refs = parsed[orig];
      let text = texts[orig];
      if (refs) {
        // Each referenced option keeps its identity; list the new letters in
        // ascending order so "A na B" reads "C na D", not a scrambled "D na C".
        const letters = refs.indexes.map((r) => newPos[r]).sort((a, b) => a - b);
        let out = "";
        let cursor = 0;
        refs.spans.forEach((sp, k) => {
          out += text.slice(cursor, sp.start) + LETTERS[letters[k]];
          cursor = sp.end;
        });
        text = out + text.slice(cursor);
      }
      return { text, correct: orig === answerIndex };
    });
    return { options, order: order.slice(), answerIndex: options.findIndex((o) => o.correct) };
  }

  // Prepare one question's options for display.
  //   optionTexts : array of option strings in the bank's original lettering
  //   answerIndex : 0-based index of the correct option in that original order
  //   rng         : optional () => [0, 1) for deterministic tests
  function prepare(optionTexts, answerIndex, rng) {
    const n = Array.from(optionTexts || []).length;
    return applyOrder(optionTexts, answerIndex, shuffleOrder(n, rng));
  }

  const api = { LETTERS, findRefs, shuffleOrder, applyOrder, prepare };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.INZIRA_OPTIONS = api;
})(typeof window !== "undefined" ? window : globalThis);
