/* Static regression checks for the Phase 7 school client changes
 * (7a-7d fixes + 7e mandatory school-seat visibility model).
 * Run: node tools/test_school_ui.js
 */
const fs = require("fs");
const path = require("path");
const root = path.dirname(__dirname);
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const sync = fs.readFileSync(path.join(root, "sync.js"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const css = fs.readFileSync(path.join(root, "theme-v3.css"), "utf8");
let failed = 0;
const results = [];
function check(name, cond) {
  results.push([name, cond ? "PASS" : "FAIL"]);
  if (!cond) failed++;
}
function has(src, needle) { return src.indexOf(needle) >= 0; }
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

// 5. Mandatory school-seat visibility model (7e): no consent toggle/step.
check("no consent toggle markup or handlers", !has(app, "school-consent-on") && !has(app, "school-consent-off") && !has(app, "function schoolSetConsent") && !has(sync, "schoolSetConsent") && !has(sync, "set_consent"));
check("no checkbox/permission control on join screen", !has(app, "schoolJoinConsent") && !has(app, 'type="checkbox" id="school'));
check("join screen explains what school staff can see", has(app, 't("schoolJoinSeesTitle")') && has(app, 't("schoolJoinSeesBody")'));
check("join-sees wording present in 3 languages", ["schoolJoinSeesTitle", "schoolJoinSeesBody", "schoolSeesNote", "schoolLeave", "schoolLeaveConfirmTitle", "schoolLeaveConfirmBody", "schoolLeft"].every(k => keyCount(k) === 3));
check("schoolSees screen always shown for active seat + leave-seat action",
  has(app, 't("schoolSeesTitle")') && has(app, "schoolSeesNote") && has(app, 'data-act="school-leave"') && has(app, "function confirmSchoolLeave") && has(app, "async function leaveSchoolSeat"));
check("leave-seat sync wrapper calls leave_school_seat", has(sync, "async function schoolLeaveSeat") && has(sync, "leave_school_seat") && has(sync, "schoolLeaveSeat,"));
check("old optional-consent strings removed", !has(app, "schoolConsentGrant") && !has(app, "schoolConsentWithdraw") && !has(app, "schoolConsentTitle") && !has(app, "schoolJoinPrivacy") && !has(app, "schoolSeesHidden"));

// 6. Stale optional-consent wording must not return anywhere in the client,
//    especially the remove/leave confirmations and school-facing notes.
function valuesOf(key) {
  const re = new RegExp("^\\s*" + key + ":\\s*\"((?:[^\"\\\\]|\\\\.)*)\",\\s*$", "gm");
  const out = [];
  let m;
  while ((m = re.exec(app))) out.push(m[1]);
  return out;
}
const staleConsentRe = /\bconsent\b|consentement|uruhushya|share my results|share my scores|withdraw permission|opt[- ]?in/i;
check("no 'consent' wording anywhere in app.js/sync.js", !/consent/i.test(app) && !/consent/i.test(sync));
check("remove-learners confirmation says new request + approval (3 languages)",
  (() => {
    const v = valuesOf("schoolRemoveConfirmBody");
    if (v.length !== 3 || v.some(x => staleConsentRe.test(x))) return false;
    return /ubusabe bushya/.test(v[0]) && /bwemezwe/.test(v[0])
      && /new request/.test(v[1]) && /approval/.test(v[1])
      && /nouvelle demande/.test(v[2]) && /approbation/.test(v[2]);
  })()
);
check("leave-seat confirmation says new request + approval (3 languages)",
  (() => {
    const v = valuesOf("schoolLeaveConfirmBody");
    if (v.length !== 3 || v.some(x => staleConsentRe.test(x))) return false;
    return /ubusabe bushya/.test(v[0]) && /bwemezw/.test(v[0])
      && /submitting a new request/.test(v[1]) && /receiving approval/.test(v[1])
      && /nouvelle demande/.test(v[2]) && /approbation/.test(v[2]);
  })()
);
const schoolCopyKeys = ["schoolRosterNote", "schoolRequestsNote", "schoolPhase3Note", "schoolJoinSeesBody", "schoolSeesNote", "schoolLearnerPeriod", "schoolDeclineConfirmBody"];
check("school-facing/learner-facing notes have no consent/permission wording",
  schoolCopyKeys.every(k => {
    const v = valuesOf(k);
    return v.length === 3 && v.every(x => !staleConsentRe.test(x));
  })
);
const docs = {};
for (const f of ["03-school-pilot-agreement.md", "06-brand-and-claims.md", "09-school-onboarding.md", "32-school-workflow-fixes.md", "33-school-seat-visibility.md"]) {
  docs[f] = fs.readFileSync(path.join(root, "docs", f), "utf8");
}
check("updated docs have no stale 'approval and consent' requirement",
  !/new approval and consent|nouveau consentement|ku bwumvikane bw'umunyeshuri|explicit consent before sharing/i.test(docs["03-school-pilot-agreement.md"] + docs["06-brand-and-claims.md"] + docs["09-school-onboarding.md"] + docs["32-school-workflow-fixes.md"] + docs["33-school-seat-visibility.md"])
);

// 7. Review fixes: icon sizing, expiry fallback, transparency refresh,
//    licence-inactive state.
check("school header/join icons are size-constrained", has(css, ".screen-head .eyebrow .ico") && has(css, ".school-join-sees .ico") && has(app, 'panel school-join-sees'));
check("admin detail expiry falls back to expires_at", has(app, "schoolDate(s.expiresAt || s.expires_at)"));
check("school screen refreshes context on entry + after mock", has(app, 'if (screen === "school" && authUser() && cloudReady())') && has(app, "refreshSchoolContext().then") && has(app, ".then(() => { learnerSchoolData = null; })"));
check("presence touch + transparency re-fetch on active seat", has(app, "const touched = await touchSchoolPresence(true)") && has(app, "learnerSchoolData = window.INZIRA_SYNC.schoolMyData ? await window.INZIRA_SYNC.schoolMyData() : learnerSchoolData"));
check("licence-inactive copy present in 3 languages", ["schoolLicenceInactiveTitle", "schoolLicenceInactiveLearner", "schoolLicenceInactiveStaff"].every(k => keyCount(k) === 3));
check("licence-inactive UI wired for learner and staff",
  has(app, "const licenceOff = d.licenceActive === false;") && has(app, 't("schoolLicenceInactiveLearner")') && has(app, "o.licenceActive === false") && has(app, 'adminNote(t("schoolLicenceInactiveStaff"), true)'));

// 8. Updated copy + cache bump.
check("pilot note updated", has(app, "The free plan is limited. Request a school seat with your school's code, or choose a plan.") && !has(app, "Join your school with its code") && !has(app, "A school code unlocks everything"));
check("roster/period copy updated for seat model", has(app, "Results cover activity from after the seat was approved") && has(app, "Reporting period: since the seat was approved"));
check("SW cache bumped past v77", (() => { const m = /const CACHE = "inzira-v(\d+)"/.exec(sw); return !!m && Number(m[1]) >= 78; })());

const failures = results.filter(r => r[1] === "FAIL");
for (const [n, s] of results) console.log(n.padEnd(66), s);
console.log(`\n${results.length - failures.length} passed, ${failures.length} failed`);
process.exit(failed ? 1 : 0);
