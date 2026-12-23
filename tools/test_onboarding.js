/* Static regression checks for the coach-mark role tour.
 * Run: node tools/test_onboarding.js
 */
const fs = require("fs");
const path = require("path");
const root = path.dirname(__dirname);
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "theme-v3.css"), "utf8");
const docs = fs.readFileSync(path.join(root, "docs", "36-role-onboarding.md"), "utf8");
let failed = 0;
const results = [];
function check(name, cond) {
  results.push([name, cond ? "PASS" : "FAIL"]);
  if (!cond) failed++;
}
function has(src, needle) { return src.indexOf(needle) >= 0; }
function keyCount(key) { return (app.match(new RegExp("^\\s*" + key + ":", "gm")) || []).length; }
const engine = (app.match(/\/\* -+ guided role tour \*\/[\s\S]*?function maybeAutoTour\(\)[\s\S]*?\n  \}/) || [""])[0];
const stepsDef = (app.match(/function tourStepsFor\(role\) \{[\s\S]*?\n  \}\n\n  function tourStorageKey/) || [""])[0];
const ownerDef = (stepsDef.match(/if \(role === "owner"\) \{([\s\S]*?)\n    \}/) || [])[1] || "";
const instDef = (stepsDef.match(/if \(role === "instructor"\) \{([\s\S]*?)\n    \}/) || [])[1] || "";
const adminDef = (stepsDef.match(/if \(role === "admin"\) \{([\s\S]*?)\n    \}/) || [])[1] || "";
const learnerDef = stepsDef.slice(stepsDef.indexOf("    return [\n      { icon: \"graduation-cap\", t: \"tourLearnWelcomeT\""));

// 1. Per-account, device-local seen state; no DB/analytics.
check("tour seen state is per-account localStorage", has(app, '"inzira.tour.v1." + u.id'));
check("tour uses versioned seen map (v2, above the draft v1)", has(app, "const TOUR_VERSION = 2;") && has(app, "seen[role] = TOUR_VERSION"));
check("no tour analytics/metric calls", !/metric\(["']tour/i.test(app) && !/record_events[^\n]*tour/i.test(app));
check("no tour database/RPC calls", !/rpc\/tour|tour_seen|tour_complete/i.test(app));

// 2. Coach-mark overlay, not a separate carousel screen.
check("overlay + spotlight + card elements", has(engine, 'tourOverlay.id = "tourOverlay"') && has(engine, 'id="tourSpot"') && has(engine, 'id="tourCard"'));
check("spotlight cutout CSS dims outside the target", has(css, "box-shadow: 0 0 0 2px rgba(247, 198, 0, .95), 0 0 0 9999px rgba(3, 10, 20, .8)"));
check("card is positioned beside the target", has(engine, "function positionTour(step)") && has(engine, "tourCard.style.top = chosen.top") && has(engine, "tourCard.style.left = chosen.left"));
check("no separate tour screen remains", !has(app, "renderTour") && !has(app, 'if (current === "tour")') && has(app, "maybeAutoTour") && has(app, "function openTour("));
check("app behind overlay is inert while tour is open", has(engine, 'appEl.setAttribute("inert", "")') && has(engine, 'appEl.removeAttribute("inert")'));
check("overlay has dots, skip, back, next and replay links", has(engine, 'id="tourDots"') && has(engine, 'id="tourSkip"') && has(engine, 'id="tourBack"') && has(engine, 'id="tourNext"') && has(engine, "data-tour-help") && has(engine, "data-tour-learner"));
check("steps auto-open the real screen/tab", has(engine, "function tourPrepareStep(step)") && has(engine, 'tourShowScreen("school")') && has(engine, "adminTab = step.tab") && has(engine, "schoolTab = step.tab"));

// 3. Role detection follows existing permissions (admin > school staff > learner).
check("detectTourRole exists", has(app, "function detectTourRole()"));
check("admin is primary", /function detectTourRole\(\)[\s\S]*?if \(!authUser\(\)\) return "learner";\s*if \(isAdmin\(\)\) return "admin";/.test(app));
check("school staff from schoolContext", has(app, 'return schoolContext.role === "instructor" ? "instructor" : "owner";'));
check("cloud non-admin waits for school context sync", has(app, "if (!localMode && !schoolContextSynced) return null;"));
check("learner fallback", /function detectTourRole\(\)[\s\S]*?return "learner";\s*\}/.test(app));
check("tour never changes roles/permissions", !/applyRole\(|profiles|fetch\(|rpc\/|admin_upsert|school_members/.test(engine));

// 4. Role-specific anchored steps exist on real screens.
check("learner steps target real controls", has(learnerDef, '".tabbar", ".sidebar .side-nav"') && has(learnerDef, 'screen: "home"') && has(learnerDef, 'screen: "practice"') && has(learnerDef, 'screen: "mocks"') && has(learnerDef, 'screen: "stats"') && has(learnerDef, '".mocks .mock-next"') && has(learnerDef, "tourLearnerSchoolStep()"));
check("learner school step has join/pending/active/paused variants", has(engine, '"tourLearnJoinT"') && has(engine, '"tourLearnPendingT"') && has(engine, '"tourLearnActiveT"') && has(engine, '"tourLearnPausedT"'));
check("school markup has tour anchors", has(app, 'data-tour="school-join"') && has(app, 'data-tour="school-pending"') && has(app, 'data-tour="school-active"') === false && has(app, 'data-tour="school-paused"') && has(app, 'data-tour="school-sees"'));
check("owner steps target school tabs + overview + requests + roster + payments", has(ownerDef, 'screen: "school"') && has(ownerDef, '".school-tabs"') && has(ownerDef, '".admin-kpis"') && has(ownerDef, 'data-school-tab="requests"') && has(ownerDef, 'data-school-tab="roster"') && has(ownerDef, 'data-school-tab="payments"'));
check("instructor steps target tabs + overview + roster", has(instDef, '".school-tabs"') && has(instDef, '".admin-kpis"') && has(instDef, 'data-school-tab="roster"') && !has(instDef, "data-school-tab=\"requests\""));
check("admin steps target admin tabs + schools + payments + questions", has(adminDef, '".admin-tabs"') && has(adminDef, 'data-admin-tab="schools"') && has(adminDef, 'data-admin-tab="payments"') && has(adminDef, 'data-admin-tab="questions"'));
check("owner/instructor tours never point at admin tabs", !has(ownerDef, "admin-tab") && !has(instDef, "admin-tab") && !has(ownerDef, 'screen: "admin"') && !has(instDef, 'screen: "admin"'));
check("optional learner basics + missing-screen Help guidance", has(engine, 'if (tourRole !== "learner")') && has(engine, "tourUseRole(\"learner\")") && has(app, "tourAllSetStaffB") && has(app, "tourAllSetAdminB") && has(app, "tourAllSetLearnerB"));

// 5. Skip, replay from Help + Settings, language choices in welcome + tour.
check("tour skippable + keyboard Escape works", has(engine, 'id="tourSkip"') && has(engine, "closeTour({ restore: true })") && has(engine, 'e.key === "Escape"'));
check("replay entry in Help and Settings", (app.match(/data-act="open-tour"/g) || []).length >= 2 && has(app, "go-help"));
check("welcome language buttons", has(app, 'class="seg onboard-lang"') && has(app, 'data-lang="${code}"'));
check("tour language buttons", has(engine, 'data-tour-lang="${code}"') && has(engine, 'setLang(langBtn.dataset.tourLang)'));
check("welcome/tour CSS present", has(css, ".onboard-lang { width: 100%;") && has(css, "#tourOverlay") && has(css, "#tourSpot") && has(css, "#tourCard") && has(css, ".tour-dots") && has(css, ".tour-lang"));
check("language rows avoid clipped labels", has(css, ".onboard-lang { width: 100%;") && has(css, ".tour-lang button { border: 0;") && has(css, "white-space: nowrap;"));

// 6. Every tour string exists in all 3 languages (RW/EN/FR).
const keys = new Set();
for (const m of engine.matchAll(/\bt:\s*"([^"]+)"/g)) keys.add(m[1]);
for (const m of engine.matchAll(/\bb:\s*"([^"]+)"/g)) keys.add(m[1]);
for (const m of engine.matchAll(/\bt\(\s*"([^"]+)"\s*\)/g)) keys.add(m[1]);
["tourReplayTitle", "tourReplaySub", "tourRoleAdmin", "tourRoleOwner", "tourRoleInstructor", "tourRoleLearner"].forEach((k) => keys.add(k));
const missing = [...keys].filter((k) => k === "language" ? (app.match(/\blanguage:\s*"/g) || []).length !== 3 : keyCount(k) !== 3);
check("all " + keys.size + " tour strings exist in RW/EN/FR", missing.length === 0);
if (missing.length) console.log("missing/incorrect:", missing);

// 7. Docs describe the coach-mark decisions and no DB/analytics.
check("docs/36 mentions spotlight, real screens, per-account storage, no DB/analytics, replay", /spotlight|coach-mark/i.test(docs) && /localStorage/.test(docs) && /no database|No database/i.test(docs) && /no analytics|No analytics/i.test(docs) && /Help/.test(docs) && /Settings/.test(docs));

for (const [n, s] of results) console.log(n.padEnd(74), s);
const failures = results.filter((r) => r[1] === "FAIL").length;
console.log(`\n${results.length - failures} passed, ${failures} failed`);
process.exit(failed ? 1 : 0);
