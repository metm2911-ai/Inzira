/* Static regression checks for per-attempt mock question ordering.
 * Run: node tools/test_mock_shuffle.js
 */
const fs = require("fs");
const path = require("path");
const root = path.dirname(__dirname);
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
let failed = 0;
const results = [];
function check(name, cond) {
  results.push([name, cond ? "PASS" : "FAIL"]);
  if (!cond) failed++;
}
function has(needle) { return app.indexOf(needle) >= 0; }

check("startExam shuffles the mock question order before prep",
  has("const fixed = shuffle(buildExamQuestions(n));") &&
  has("const picked = fixed.map(prep);"));
check("question shuffle is inside startExam (not buildExamQuestions)",
  (() => {
    const start = app.indexOf("function startExam()");
    const end = app.indexOf("function startTimer()", start);
    const body = app.slice(start, end);
    return body.indexOf("shuffle(buildExamQuestions(n))") >= 0 && body.indexOf("fixed.map(prep)") >= 0;
  })());
check("mock question set still built from fixed mock ids",
  has("function buildExamQuestions(n)") && has("const fixed = mockQuestions(n).filter((q) => !hiddenQuestions.has(q.id));"));
check("options remain per-question shuffled via prep",
  has("const options = O") && has("O.prepare(q.o, q.a).options"));

for (const [n, s] of results) console.log(n.padEnd(66), s);
console.log(`\n${results.length - results.filter(r => r[1] === "FAIL").length} passed, ${results.filter(r => r[1] === "FAIL").length} failed`);
process.exit(failed ? 1 : 0);
