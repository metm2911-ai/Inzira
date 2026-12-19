/* Regression test — multiple-choice option shuffling.
 *
 * Options are shuffled on every attempt. A combination option such as
 * "A na B ni ibisubizo by'ukuri" ("A and B are correct") must name the NEW
 * letters of the two options it refers to, the correct-answer key must stay on
 * the same answer identity, and "Ntagisubizo cy'ukuri" ("No correct answer")
 * must remain a separate option.
 *
 * Run:  node tools/test_option_shuffle.js
 *
 * Loads the pure helper (options.js) and the real static banks
 * (data/free.js, data/bank.js). No browser or network needed.
 */
"use strict";
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const O = require("../options.js");

const ROOT = path.join(__dirname, "..");
const L = O.LETTERS;
let checks = 0;

function check(cond, msg) {
  checks++;
  if (!cond) throw new Error("FAIL: " + msg);
}
function same(actual, expected, msg) {
  checks++;
  try { assert.deepStrictEqual(actual, expected); }
  catch (e) { throw new Error("FAIL: " + msg + "\n  actual:   " + JSON.stringify(actual) + "\n  expected: " + JSON.stringify(expected)); }
}

function loadBank(rel) {
  const code = fs.readFileSync(path.join(ROOT, rel), "utf8");
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(code, ctx, { filename: rel });
  return ctx.window.INZIRA_BANK.questions;
}

function permutations(arr) {
  if (arr.length <= 1) return [arr.slice()];
  const out = [];
  arr.forEach((x, i) => {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    permutations(rest).forEach((p) => out.push([x].concat(p)));
  });
  return out;
}

// Small deterministic PRNG so the shuffle path is exercised repeatably.
function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Independent check: read the option letters at the head of a combination
// answer ("C na D ni ...", "A, B na C ni ...", "A and B are ...").
const LIST_HEAD = /^\s*[A-H](?![A-Za-zÀ-ÿ0-9'])(?:\s*(?:,|&|\/|\b(?:na|and|et|or|ou|cyangwa)\b)\s*[A-H](?![A-Za-zÀ-ÿ0-9']))+/i;
function leadingLetters(text) {
  const m = LIST_HEAD.exec(text);
  if (!m) return null;
  const letters = [];
  const re = /(^|[^A-Za-zÀ-ÿ0-9'])([A-H])(?![A-Za-zÀ-ÿ0-9'])/gi;
  let t;
  while ((t = re.exec(m[0])) !== null) letters.push(t[2].toUpperCase());
  return letters;
}

function newPositions(order) {
  const pos = [];
  order.forEach((orig, p) => { pos[orig] = p; });
  return pos;
}

// Verify one prepared question against its source and chosen order.
function verifyOrder(q, order, res, label) {
  const n = q.o.length;
  const pos = newPositions(order);
  const { options, answerIndex } = res;
  check(options.length === n, label + ": option count");
  check(answerIndex === pos[q.a], label + ": correct-answer key follows the correct option's new position");
  check(options.filter((o) => o.correct).length === 1, label + ": exactly one correct option");
  check(options[answerIndex].correct === true, label + ": answerIndex points at the correct option");
  same(res.order, order, label + ": order echoed back");

  for (let p = 0; p < n; p++) {
    const orig = order[p];
    const o = options[p];
    const origText = q.o[orig];
    check(o.correct === (orig === q.a), label + ": correct flag stays with option identity " + orig);
    const refs = O.findRefs(origText, n);
    if (!refs) {
      // Plain statements and "No correct answer" keep their exact text.
      check(o.text === origText, label + ": non-combination option text is unchanged (" + origText + ")");
      continue;
    }
    // Combination answer: new letters = new positions of the options it named,
    // listed in ascending order. Everything else in the text is preserved.
    const want = refs.indexes.map((r) => pos[r]).sort((a, b) => a - b);
    same(leadingLetters(o.text), want.map((ix) => L[ix]), label + ": combination letters follow the referenced options (" + origText + ")");
    check(o.text !== origText || want.every((ix, k) => refs.indexes[k] === ix), label + ": combination text was re-lettered when needed");
    let expect = "";
    let cursor = 0;
    refs.spans.forEach((sp, k) => { expect += origText.slice(cursor, sp.start) + L[want[k]]; cursor = sp.end; });
    expect += origText.slice(cursor);
    check(o.text === expect, label + ": only the letter tokens change (" + o.text + ")");
  }
}

const LETTERS_ABCD = ["A", "B", "C", "D"];

/* ------------------------------------------------------------------ 1. parser */
{
  const refs = (t, n) => O.findRefs(t, n);
  same(refs("A na B ni ibisubizo by'ukuri", 4).indexes, [0, 1], "RW pattern A na B");
  same(refs("A na b ni ibisubizo by'ukuri", 4).indexes, [0, 1], "RW mixed case");
  same(refs("B na c ni byo", 4).indexes, [1, 2], "RW lowercase b na c");
  same(refs("A Na B Ni Ibisubizo By'ukuri", 4).indexes, [0, 1], "RW capitalised connectors");
  same(refs("a na c ni byo bisubizo by'ukuri", 4).indexes, [0, 2], "RW lowercase a na c");
  same(refs("A, B na C ni ibisubizo by'ukuri", 4).indexes, [0, 1, 2], "three-letter list");
  same(refs("A and B are correct", 4).indexes, [0, 1], "EN connector");
  same(refs("A et B sont corrects", 4).indexes, [0, 1], "FR connector");
  same(refs("A or B", 4).indexes, [0, 1], "EN or");
  same(refs("A/B", 4).indexes, [0, 1], "slash list");
  // These are NOT option-letter references and must never be rewritten.
  check(refs("Icyapa A19", 4) === null, "sign code A19");
  check(refs("Icyapa A 20", 4) === null, "sign code A 20");
  check(refs("Icyapa A22a", 4) === null, "sign code A22a");
  check(refs("70 km/h", 4) === null, "km/h unit");
  check(refs("Ntagisubizo cy'ukuri", 4) === null, "no-correct-answer option");
  check(refs("Nta gisubizo cy'ukuri kirimo", 4) === null, "no-correct-answer variant");
  check(refs("Ibisubizo byose nibyo", 4) === null, "all-answers option has no letter references");
  check(refs("A na C nibyo", 2) === null, "letter outside the option count is left alone");
  check(refs("", 4) === null && refs(null, 4) === null, "empty input");
}

/* ------------------------------------------- 2. the reported example (RW-0235) */
const EXAMPLE_1 = {
  id: "user-example",
  o: [
    "Mu gihe ushaka kuburira abandi bakoresha umuhanda",
    "Mu gihe ikinyabiziga cyawe gishobora guteza ibyago",
    "A na B ni ibisubizo by'ukuri",
    "Ntagisubizo cy'ukuri"
  ],
  a: 2
};
const freeBank = loadBank("data/free.js");
const fullBank = loadBank("data/bank.js");
const rw0235 = freeBank.find((q) => q.id === "RW-0235");
check(!!rw0235, "RW-0235 exists in the free bank");
check(rw0235.o.length === 4 && rw0235.a === 2, "RW-0235 has 4 options and key C");
check(/^A na b ni ibisubizo by'ukuri$/.test(rw0235.o[2]), "RW-0235 carries the lowercase combination option");
check(rw0235.o[3] === "Ntagisubizo cy'ukuri", "RW-0235 carries the separate no-correct-answer option");

const ORDERS4 = permutations([0, 1, 2, 3]); // order[newPos] = originalIndex
check(ORDERS4.length === 24, "24 orders generated");

let cdOrders = 0;
for (const q of [EXAMPLE_1, rw0235]) {
  for (const order of ORDERS4) {
    const label = q.id + " order " + JSON.stringify(order);
    const res = O.applyOrder(q.o, q.a, order);
    verifyOrder(q, order, res, label);

    const pos = newPositions(order);
    const pCombo = pos[2];
    const pNone = pos[3];
    const statementPositions = [pos[0], pos[1]];

    // The combination answer is the correct option and moved as one identity.
    check(res.options[pCombo].correct === true && res.answerIndex === pCombo, label + ": combination stays the correct option");
    // "No correct answer" is still its own option and never replaces a statement.
    check(res.options[pNone].text === "Ntagisubizo cy'ukuri" && res.options[pNone].correct === false, label + ": no-correct-answer option preserved");
    // Both statements keep their exact text.
    check(res.options[pos[0]].text === q.o[0] && res.options[pos[1]].text === q.o[1], label + ": statements unchanged");
    check(res.options[pos[0]].correct === false && res.options[pos[1]].correct === false, label + ": statements are not marked correct");

    // The combination text names exactly the new letters of the two statements.
    const want = statementPositions.slice().sort((a, b) => a - b).map((ix) => LETTERS_ABCD[ix]);
    const expectedText = want[0] + " na " + want[1] + " ni ibisubizo by'ukuri";
    check(res.options[pCombo].text === expectedText, label + ": combination text is '" + expectedText + "' (got '" + res.options[pCombo].text + "')");

    // The exact scenario in the report: the two statements move to C and D.
    if (statementPositions.slice().sort().join("") === "23") {
      cdOrders++;
      check(res.options[pCombo].text === "C na D ni ibisubizo by'ukuri", label + ": statements in C and D => 'C na D ni ibisubizo by'ukuri'");
    }
  }
}
check(cdOrders === 8, "the statements moved into C and D in both example questions (4+4 orders)");

// The reported 'C and D' scenario, spelled out end-to-end.
{
  // new A <- original C (combo), new B <- original D (none), new C <- original A, new D <- original B
  const order = [2, 3, 0, 1];
  const res = O.applyOrder(EXAMPLE_1.o, EXAMPLE_1.a, order);
  same(res.options.map((o) => o.text), [
    "C na D ni ibisubizo by'ukuri",
    "Ntagisubizo cy'ukuri",
    EXAMPLE_1.o[0],
    EXAMPLE_1.o[1]
  ], "example order [C,D,A,B]: displayed text");
  same(res.options.map((o) => o.correct), [true, false, false, false], "example order [C,D,A,B]: correct key on the combination option");
  check(res.answerIndex === 0, "example order [C,D,A,B]: answer index 0 (letter A)");
}

/* ------------------------------- 3. every question in both real banks, all orders */
{
  let comboQuestions = 0;
  let comboOptions = 0;
  let noneOptions = 0;
  for (const [name, bank] of [["free", freeBank], ["full", fullBank]]) {
    check(bank.length > 0, name + " bank loaded");
    for (const q of bank) {
      if (q.o.length !== 4) { check(false, name + " " + q.id + ": expected 4 options"); continue; }
      const hasCombo = q.o.some((t) => O.findRefs(t, 4));
      if (hasCombo) comboQuestions++;
      q.o.forEach((t) => { if (O.findRefs(t, 4)) comboOptions++; if (/^\s*nta\s*gisubizo/i.test(t)) noneOptions++; });
      for (const order of ORDERS4) {
        verifyOrder(q, order, O.applyOrder(q.o, q.a, order), name + " " + q.id + " " + JSON.stringify(order));
      }
    }
  }
  check(comboQuestions >= 74, "at least 74 questions carry a combination option (found " + comboQuestions + ")");
  check(comboOptions >= 74, "at least 74 combination options checked (found " + comboOptions + ")");
  check(noneOptions > 50, "no-correct-answer options present (" + noneOptions + ")");
  console.log("  bank-wide: " + (freeBank.length + fullBank.length) + " questions x 24 orders, " +
    comboQuestions + " questions with combination options, " + comboOptions + " combination options, " + noneOptions + " no-correct-answer options");
}

/* --------------------------------------- 4. correct key on a statement (RW-0001) */
{
  // RW-0001 has "A na B ni ibisubizo by'ukuri" at C but its source key is A.
  // The shuffle must NOT silently move the key to the combination option; it
  // only keeps the combination text honest about the letters.
  const q = fullBank.find((x) => x.id === "RW-0001");
  check(!!q, "RW-0001 exists");
  check(q.a === 0 && /^A na B ni ibisubizo by'ukuri$/.test(q.o[2]), "RW-0001 source layout");
  for (const order of ORDERS4) {
    const res = O.applyOrder(q.o, q.a, order);
    const pos = newPositions(order);
    const label = "RW-0001 order " + JSON.stringify(order);
    check(res.answerIndex === pos[0], label + ": key stays on the statement that was originally keyed");
    check(res.options[pos[2]].correct === false, label + ": combination option is not promoted to key");
    const ab = [pos[0], pos[1]].sort((a, b) => a - b).map((ix) => LETTERS_ABCD[ix]);
    check(res.options[pos[2]].text === ab[0] + " na " + ab[1] + " ni ibisubizo by'ukuri", label + ": combo text names new positions of A and B");
  }
}

/* ---------------------------------------------- 5. random shuffle path (prepare) */
{
  const seeds = Array.from({ length: 40 }, (_, i) => 1000 + i * 7919);
  for (const q of [EXAMPLE_1, rw0235]) {
    for (const seed of seeds) {
      const rng = lcg(seed);
      const res = O.prepare(q.o, q.a, rng);
      verifyOrder(q, res.order, res, q.id + " seed " + seed);
    }
  }
  let randomOk = 0;
  for (const q of fullBank.concat(freeBank)) {
    for (let s = 0; s < 12; s++) {
      const res = O.prepare(q.o, q.a, lcg(97 + s * 101 + q.id.length * 13 + q.a));
      verifyOrder(q, res.order, res, q.id + " random " + s);
      randomOk++;
    }
  }
  console.log("  prepare(): " + randomOk + " seeded random shuffles verified");
}

/* ------------------------------------------------------ 6. other list shapes */
{
  // Three-letter combination, with comma + "na" connectors preserved.
  const three = ["x", "y", "z", "A, B na C ni ibisubizo by'ukuri"];
  // new A <- orig D, B <- orig C, C <- orig B, D <- orig A
  const res = O.applyOrder(three, 3, [3, 2, 1, 0]);
  check(res.options[0].text === "B, C na D ni ibisubizo by'ukuri", "3-letter list re-lettered and sorted: " + res.options[0].text);
  check(res.answerIndex === 0, "3-letter combination key follows its identity");

  // English connector variant.
  const en = ["one", "two", "A and B are correct", "None of the above"];
  const r2 = O.applyOrder(en, 2, [2, 3, 0, 1]);
  check(r2.options[0].text === "C and D are correct", "EN combination re-lettered: " + r2.options[0].text);
  check(r2.options[1].text === "None of the above" && r2.answerIndex === 0, "EN none option and key preserved");

  // Plain options that contain letter-like tokens (units, sign codes, words)
  // are never rewritten, and their correct flag still travels with them.
  const plain = ["Umuvuduko 30 km/h", "Icyapa A 20", "Ahegereye umurongo", "Nta gisubizo cy'ukuri"];
  for (const order of ORDERS4) {
    const r = O.applyOrder(plain, 1, order);
    for (let np = 0; np < order.length; np++) {
      const orig = order[np];
      check(r.options[np].text === plain[orig], "no false rewrite of " + plain[orig]);
      check(r.options[np].correct === (orig === 1), "plain option keeps its correct flag: " + plain[orig]);
    }
  }
}

console.log("OK — " + checks + " checks passed (option shuffling + letter references + answer key).");
