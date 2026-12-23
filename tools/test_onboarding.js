/* Static regression checks for the role-based onboarding walkthrough.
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

// 1. Per-account, device-local seen state; no DB/analytics.
check("tour seen state is per-account localStorage", has(app, '"inzira.tour.v1." + u.id'));
check("tour uses versioned seen map", has(app, "const TOUR_VERSION = 1;") && has(app, "seen[role] = TOUR_VERSION"));
check("no tour analytics/metric calls", !/metric\(["']tour/i.test(app) && !/record_events[^\n]*tour/i.test(app));
check("no tour database/RPC calls", !/rpc\/tour|tour_seen|tour_complete/i.test(app));

// 2. Role detection follows existing permissions (admin > school staff > learner).
check("detectTourRole exists", has(app, "function detectTourRole()"));
check("admin is primary", /function detectTourRole\(\)[\s\S]*?if \(!authUser\(\)\) return "learner";\s*if \(isAdmin\(\)\) return "admin";/.test(app));
check("school staff from schoolContext", has(app, 'return schoolContext.role === "instructor" ? "instructor" : "owner";'));
check("cloud non-admin waits for school context sync", has(app, "if (!localMode && !schoolContextSynced) return null;"));
check("learner fallback", /function detectTourRole\(\)[\s\S]*?return "learner";\s*\}/.test(app));
check("tour never changes roles/permissions", (() => {
  const block = (app.match(/const TOUR_VERSION = 1;[\s\S]*?\n  function renderHome\(\)/) || [""])[0];
  return block && !/applyRole\(|profiles|fetch\(|rpc\/|admin_upsert|school_members/.test(block);
})());

// 3. Steps for every role + dynamic learner school-seat step.
const tourDefs = (app.match(/const TOUR_STEPS = \{[\s\S]*?\n  \};/) || [""])[0];
["learner", "owner", "instructor", "admin"].forEach(role => check("TOUR_STEPS has " + role + " steps", new RegExp("\\n    " + role + ": \\[").test(tourDefs)));
check("learner seat states pending/active/generic", has(app, "tourLearnerSeatPendingT") && has(app, "tourLearnerSeatActiveT") && has(app, "tourLearner6T"));
check("staff/admin tours offer optional learner basics", has(app, "const showOptional = last && role !== \"learner\";") && has(app, "data-act=\"tour-optional-learner\""));
check("owner/instructor tours do not send users to admin console", (() => {
  const owner = (tourDefs.match(/\n    owner: \[([\s\S]*?)\n    \],/) || [])[1] || "";
  const instructor = (tourDefs.match(/\n    instructor: \[([\s\S]*?)\n    \],/) || [])[1] || "";
  return owner && instructor && !/action:\s*"admin"/.test(owner) && !/action:\s*"admin"/.test(instructor);
})());
check("missing staff screen routes to Help/Support guidance", has(app, "tourOwner6B") && has(app, "tourInstructor5B") && has(app, "tourAdmin6B") && has(app, "action: \"help\""));

// 4. Skip, replay from Help + Settings, language choices in welcome + tour.
check("tour is skippable on every step + back/next/finish handlers",
  has(app, 'data-act="tour-skip"') && has(app, 'case "tour-skip": finishTour()') && has(app, 'case "tour-next"') && has(app, 'case "tour-prev"') && has(app, 'case "open-tour"'));
check("replay entry in Help and Settings", (app.match(/data-act="open-tour"/g) || []).length >= 2 && has(app, "go-help") );
check("welcome language buttons", has(app, 'class="seg onboard-lang"') && has(app, 'data-lang="${code}"'));
check("tour language buttons", has(app, 'class="seg tour-lang"') && has(app, 'data-lang="${code}"'));
check("welcome/tour CSS present", has(css, ".onboard-lang") && has(css, ".tour-lang") && has(css, ".tour-foot"));
check("language rows avoid clipped labels", has(css, ".onboard-lang { width: 100%;") && has(css, ".tour-lang button { flex: 0 0 auto;"));

// 5. Every tour string exists in RW/EN/FR.
const keys = new Set();
for (const m of tourDefs.matchAll(/\b[bt]:\s*"([^"]+)"/g)) keys.add(m[1]);
["tourReplayTitle","tourReplaySub","tourSkip","tourBack","tourNext","tourFinish","tourOpen","tourReplayHint","tourOfflineNote","tourRoleNote","tourOptionalLearner","tourRoleAdmin","tourRoleOwner","tourRoleInstructor","tourRoleLearner"].forEach(k => keys.add(k));
const missing = [...keys].filter(k => keyCount(k) !== 3);
check("all " + keys.size + " tour strings exist in RW/EN/FR", missing.length === 0);
if (missing.length) console.log("missing/incorrect:", missing);

// 6. Docs describe decisions and no DB/analytics.
check("docs/36 mentions per-account device storage, no DB/analytics, skip/replay", has(docs, "localStorage") && /no database|No database|no analytics|No analytics/i.test(docs) && /skip|Skip/i.test(docs) && /Help/.test(docs));

for (const [n, s] of results) console.log(n.padEnd(68), s);
const failures = results.filter(r => r[1] === "FAIL").length;
console.log(`\n${results.length - failures} passed, ${failures} failed`);
process.exit(failed ? 1 : 0);
