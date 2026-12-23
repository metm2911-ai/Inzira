/* Static regression checks for the Phase 7 school client changes.
 * Run: node tools/test_school_ui.js
 */
const fs = require("fs");
const path = require("path");
const root = path.dirname(__dirname);
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const sync = fs.readFileSync(path.join(root, "sync.js"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
let failed = 0;
const results = [];
function check(name, cond) {
  results.push([name, cond ? "PASS" : "FAIL"]);
  if (!cond) failed++;
}
function has(src, needle) { return src.indexOf(needle) >= 0; }
function count(src, needle) { return src.split(needle).length - 1; }
function keyCount(key) { return (app.match(new RegExp("^\\s*" + key + ":", "gm")) || []).length; }

// 1. Legacy school-code bypass is retired from the client.
check("app.js no redeemSchool path", !has(app, "redeemSchool") && !has(app, "redeemSchoolCode") && !has(app, "redeem_school_code"));
check("sync.js no redeemSchoolCode wrapper/export", !has(sync, "redeemSchoolCode") && !has(sync, "redeem_school_code"));
check("no Settings unlock input/button", !has(app, 'id="codeInput"') && !has(app, 'data-act="unlock"') && !has(app, "async function unlock()"));
check("?school= link prefills join request", has(app, 'params.get("school") || params.get("s")') && has(app, "schoolJoinPrefill = code") && has(app, 'value="${esc(schoolJoinPrefill || "")}"'));
check("legacy bridge copy removed", !has(app, "server bridge still decides") && !has(app, "server bridge iracyakoreshwa"));

// 2. Remove learner + decline request UI and handlers.
check("roster remove button exists", has(app, 'data-act="school-revoke"'));
check("requests decline button exists", has(app, 'data-act="school-decline"'));
check("remove/decline confirm handlers wired", has(app, "function confirmSchoolRevoke") && has(app, "function confirmSchoolDecline") && has(app, "case \"school-decline\": confirmSchoolDecline") && has(app, "case \"school-revoke\": confirmSchoolRevoke"));
check("sync decline + presence wrappers exist/exported", has(sync, "async function schoolDeclineRequest") && has(sync, "async function schoolTouchLastSeen") && has(sync, "schoolDeclineRequest, schoolTouchLastSeen"));
check("decline/remove confirmation copy in 3 languages", ["schoolDecline", "schoolDeclined", "schoolDeclineConfirmTitle", "schoolDeclineConfirmBody", "schoolRemoveConfirmTitle", "schoolRemoveConfirmBody"].every(k => keyCount(k) === 3));

// 3. Real activity tracking + clearly labelled last-mock fallback.
check("lastActive rendered in roster list/detail/transparency",
  has(app, "schoolActivityCell(r)") && has(app, "schoolActivityLabel(r)") && has(app, "schoolActivityLabel(see)"));
check("last mock fallback label present in 3 languages", keyCount("schoolLastMock") === 3);
check("presence throttled and wired", has(app, "inzira.presence.v1") && has(app, "15 * 60 * 1000") && has(app, "touchSchoolPresence();") && has(app, "touchSchoolPresence(true)") && has(app, "visibilitychange") && has(app, "addEventListener(\"online\""));
check("schoolSees includes lastActive fields", has(app, "schoolDate(see.lastActive)"));

// 4. School overview no longer renders legacy attributed/active7 counts.
check("overview no longer uses attributed/active7", !has(app, "o.attributed") && !has(app, "o.active7") && !has(app, "schoolUnverifiedNotice\")"));
check("roster/consent screens still present (consent remains optional for now)", has(app, "school-consent-on") && has(app, "school-consent-off") && has(app, "schoolConsentGrant") && has(app, "schoolConsentWithdraw"));

// 5. Updated copy + cache bump.
check("pilot note updated", has(app, "The free plan is limited. Join your school with its code, or choose a plan.") && !has(app, "A school code unlocks everything"));
check("roster/period copy updated", has(app, "Results cover mocks taken since consent") && has(app, "Reporting period: since consent"));
check("SW cache bumped past v75", /const CACHE = "inzira-v7[6-9]"/.test(sw) || /const CACHE = "inzira-v[89]/.test(sw));

const failures = results.filter(r => r[1] === "FAIL");
for (const [n, s] of results) console.log(n.padEnd(64), s);
console.log(`\n${results.length - failures.length} passed, ${failures.length} failed`);
process.exit(failed ? 1 : 0);
