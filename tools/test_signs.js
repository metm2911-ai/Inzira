/* Sign artwork and meaning regression checks.
 * Run from the repo root: node tools/test_signs.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ROOT = path.resolve(__dirname, "..");
let passed = 0, failed = 0;
function check(name, cond) { if (cond) passed++; else { failed++; console.error("FAIL:", name); } }
function read(rel) { return fs.readFileSync(path.join(ROOT, rel), "utf8"); }
function load(files) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of files) vm.runInContext(read(f), ctx);
  return ctx.window;
}

const fixes = load(["data/signs.fixes.js"]).INZIRA_SIGN_FIXES;
const teachingKeys = Object.keys(fixes).filter((k) => !k.startsWith("ex-"));
const examKeys = Object.keys(fixes).filter((k) => k.startsWith("ex-"));

check("fixes cover 20 teaching signs + 49 exam signs", teachingKeys.length === 20 && examKeys.length === 49);

// 1. Teaching sign SVGs are clean inline SVG, not raster images or broken markup.
for (const k of teachingKeys) {
  const svg = fixes[k].svg || "";
  check(`teaching ${k}: inline SVG present`, svg.startsWith("<svg ") && svg.endsWith("</svg>"));
  check(`teaching ${k}: has viewBox and aria-label`, svg.includes('viewBox="0 0 100 100"') && svg.includes('aria-label='));
  check(`teaching ${k}: no <img> or external asset`, !svg.includes("<img") && !svg.includes("assets/"));
}
check("STOP sign has STOP text", /STOP/.test(fixes.stop.svg));
check("children sign has two figures", (fixes.children.svg.match(/<circle /g) || []).length >= 2);
check("no-entry sign has red disc + white bar", fixes.noentry.svg.includes("#c8102e") && fixes.noentry.svg.includes('fill="#fff"'));
check("nocycle sign has bicycle wheels and slash", (fixes.nocycle.svg.match(/<circle /g) || []).length >= 3 && fixes.nocycle.svg.includes("<line"));

// 2. data/signs.js source carries the same fixed teaching SVGs.
const sourceSigns = load(["data/signs.js"]).SIGNS;
for (const k of teachingKeys) check(`data/signs.js ${k}: fixed SVG in source`, sourceSigns[k] && sourceSigns[k].svg === fixes[k].svg);

// 3. Free bundle gets fixed SVGs at runtime via signs.fixes.js; check free.js first 10 keys exist.
const freeSigns = load(["data/free.js", "data/signs.fixes.js"]).SIGNS;
for (const k of Object.keys(freeSigns)) {
  check(`free sign ${k}: fixed SVG applied`, freeSigns[k].svg === fixes[k].svg);
}

// 4. Exam signs: no clean/ deformed SVG references, clear meanings, original PNGs exist.
const bank = load(["data/signs.bank.js", "data/signs.fixes.js"]).SIGNS;
const bankKeys = Object.keys(bank);
check("bank has 49 exam signs", bankKeys.length === 49);
for (const k of bankKeys) {
  const s = bank[k];
  check(`exam ${k}: no auto-traced clean SVG`, !String(s.svg).includes("/clean/"));
  const m = String(s.svg).match(/src="assets\/q\/([^"]+\.png)"/);
  check(`exam ${k}: uses original PNG`, !!m && fs.existsSync(path.join(ROOT, "assets", "q", m[1])));
  const meaning = (s.meaning && s.meaning.rw) || "";
  check(`exam ${k}: meaning is a full sentence`, meaning.length >= 22 && /[.!?]$/.test(meaning));
}
check("Abana meaning explains children/school", /abana cyangwa ishuri hafi/i.test(bank["ex-0391"].meaning.rw));
check("Amatungo meaning explains livestock", /amatungo cyangwa inyamaswa/i.test(bank["ex-0392"].meaning.rw));
check("Ntuhite meaning is no-horn", /ihembe|klaxon/i.test(bank["ex-0397"].meaning.rw));
check("slippery warning no longer says 'umuyaga w'intambike'", !/umuyaga w'intambike/i.test(bank["ex-0212"].meaning.rw));
check("no heavy vehicles meaning no longer just 'ibumoso'", bank["ex-0247"].meaning.rw.length > 30 && !/^ibumoso$/i.test(bank["ex-0247"].meaning.rw.trim()));

// 5. Guide page uses deployed PNGs (no /assets/q/ or /clean/ SVG) and new meanings.
const guide = read("ibyapa-by-umuhanda/index.html");
const imgs = [...guide.matchAll(/<img src="([^"]+)" alt="[^"]*" loading="lazy" width="48" height="48">/g)].map((m) => m[1]);
check("guide lists 49 sign images", imgs.length === 49);
check("guide images are all deployed PNGs under /assets/seo/signs/", imgs.every((src) => /^\/assets\/seo\/signs\/\d+\.png$/.test(src) && fs.existsSync(path.join(ROOT, src.slice(1)))));
check("guide has no /assets/q/ or /clean/ references", !guide.includes("/assets/q/") && !guide.includes("/clean/"));
check("guide shows Abana explanation", guide.includes("Iburira: abana cyangwa ishuri hafi"));
check("guide shows Amatungo explanation", guide.includes("Iburira: amatungo cyangwa inyamaswa"));
const publicSigns = fs.readdirSync(path.join(ROOT, "assets", "seo", "signs"));
check("public signs folder has 49 PNG files and no clean folder", publicSigns.filter((f) => f.endsWith(".png")).length === 49 && !publicSigns.includes("clean"));

// 6. Runtime wiring.
const html = read("index.html");
check("index loads signs.fixes.js after free.js", html.indexOf("data/free.js") < html.indexOf("data/signs.fixes.js"));
const app = read("app.js");
check("app applies sign fixes after premium load", (app.match(/INZIRA_APPLY_SIGN_FIXES\(SIGNS\)/g) || []).length >= 2);
const sw = read("sw.js");
check("SW precaches signs.fixes.js", sw.includes('"data/signs.fixes.js"'));
check("SW cache is v95", sw.includes('const CACHE = "inzira-v95";'));

if (failed) { console.error(`\nSign checks: ${passed} passed, ${failed} failed`); process.exit(1); }
console.log(`Sign checks: ${passed} passed, ${failed} failed`);
