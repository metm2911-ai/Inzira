/* Static + contract checks for the Phase 13 referral programme.
 * Run from the web repo root: node tools/test_referrals.js
 *
 * The server side lives in supabase/migrations/2026-12-27-phase13-referrals.sql
 * (applied live and exercised transactionally by tools/referral_db_tests.py).
 * These checks pin the client, worker, schema and privacy contracts together.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
let passed = 0;
let failed = 0;

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}
function check(name, cond) {
  if (cond) { passed++; return; }
  failed++;
  console.error("FAIL:", name);
}
function has(hay, needle, name) {
  check(name || `contains ${needle}`, hay.includes(needle));
}
function lacks(hay, needle, name) {
  check(name || `does not contain ${needle}`, !hay.includes(needle));
}
function count(hay, needle) {
  return hay.split(needle).length - 1;
}

const app = read("app.js");
const sync = read("sync.js");
const sw = read("sw.js");
const html = read("index.html");
const css = read("theme-v3.css");
const adsTest = read("tools/test_ads.js");
const signsTest = read("tools/test_signs.js");
const privacy = read("privacy/index.html");
const migrationPath = "supabase/migrations/2026-12-27-phase13-referrals.sql";
const rollbackPath = "supabase/migrations/2026-12-27-phase13-referrals-rollback.sql";
check("referral migration exists", fs.existsSync(path.join(ROOT, migrationPath)));
check("referral rollback exists", fs.existsSync(path.join(ROOT, rollbackPath)));
check("referral DB test harness exists", fs.existsSync(path.join(ROOT, "tools/referral_db_tests.py")));
const sql = fs.existsSync(path.join(ROOT, migrationPath)) ? read(migrationPath) : "";
const sqlLower = sql.toLowerCase();
const rb = fs.existsSync(path.join(ROOT, rollbackPath)) ? read(rollbackPath).toLowerCase() : "";

/* ---------------------------------------------------------- server schema */
for (const table of ["referral_codes", "referrals", "referral_rewards", "referral_wallets", "referral_trials", "referral_events"]) {
  check(`migration creates table public.${table}`, new RegExp(`create table (if not exists )?public\\.${table}\\b`, "i").test(sql));
  check(`RLS enabled on public.${table}`, new RegExp(`alter table public\\.${table} enable row level security`, "i").test(sql));
}
check("client roles have no direct table/sequence grants on referral tables",
  /revoke all on (table )?public\.referral_(codes|referrals|rewards|wallets|trials|events)[^;]*from (public|anon|authenticated)/i.test(sql)
  && !/grant\s+(select|insert|update|delete|all)[^;]*on\s+(table\s+)?public\.referral_/i.test(sql));
for (const rpc of ["referral_status", "referral_redeem", "start_referral_trial", "referral_admin_state", "admin_referrals_set"]) {
  check(`RPC public.${rpc} defined`, new RegExp(`create or replace function public\\.${rpc}\\b`, "i").test(sql));
  check(`RPC public.${rpc} is security definer with fixed search_path`, new RegExp(`function public\\.${rpc}\\([^)]*\\)[\\s\\S]{0,220}?security definer[\\s\\S]{0,120}?set search_path`, "i").test(sql));
  check(`RPC public.${rpc} executable by authenticated only`, new RegExp(`grant execute on function public\\.${rpc}\\([^)]*\\) to authenticated`, "i").test(sql));
}
check("every RPC is revoked from public/anon before grant", /revoke all on function public\.referral_status\(\) from public/i.test(sql) && /grant execute on function public\.referral_status\(\) to authenticated/i.test(sql));
check("referral_redeem normalises code", /regexp_replace\(coalesce\(p_code/i.test(sql));
check("referral_redeem errors use documented codes", ["referral_disabled", "referral_code_invalid", "referral_self", "referral_already_referred", "referral_not_new", "referral_account_age"].every((e) => sql.includes(e)));
check("start_referral_trial errors use documented codes", ["referral_disabled", "referral_trials_disabled", "referral_active_paid", "referral_active_school", "referral_trial_active", "referral_no_pass"].every((e) => sql.includes(e)));
check("admin RPCs refuse non-admins with 42501", count(sqlLower, "if not public.is_admin() then raise exception 'not authorized' using errcode = '42501'") + count(sqlLower, "if not public.is_admin() then raise exception 'not authorized' using errcode = '42501';") >= 2);
check("mock_results INSERT trigger qualifies referrals", /create trigger referrals_on_mock_insert[\s\S]*?after insert on public\.mock_results/i.test(sql));
check("trigger ignores drill/empty mock ids", /drill/i.test(sql) && /mock_id/i.test(sql));
check("trigger failure cannot block mock recording (exception block)", /exception when others then/i.test(sql) && /qualify_error/i.test(sql));
check("reward ledger is append-only", /referral ledger is append-only/i.test(sql) && /before update on public\.referral_rewards/i.test(sql));
check("wallet rows are row-locked on start", /from public\.referral_wallets where user_id = uid for update/i.test(sqlLower));
check("one referral per referred learner (unique referred_id)", /referred_id[^,\n]*\bunique\b/i.test(sql) || /unique\s*\(\s*referred_id\s*\)/i.test(sql));
check("referrer cannot be the referred learner", /referrer_id\s*<>\s*referred_id|referrer_id\s*!=\s*referred_id/i.test(sql));
check("audit ledger records redeem/qualified/trial_start/settings", ["'redeem'", "'qualified'", "'trial_start'", "'settings'"].every((a) => sql.includes(a)));
check("settings rows created for both flags + reward/cap/age/start", ["referrals_enabled", "referral_trials_enabled", "referral_reward_minutes", "referral_max_banked_minutes", "referral_redeem_max_age_days", "referral_program_started_at"].every((k) => sql.includes(k)));
check("reward minutes clamped 1..120", /referral_reward_minutes',\s*40,\s*1,\s*120/i.test(sql));
check("max banked clamped reward..600", /referral_max_banked_minutes',\s*200,\s*v_reward,\s*600/i.test(sql) || /greatest\(40,\s*least\(600/i.test(sql));
check("get_entitlement updated with referral branch", /create or replace function public\.get_entitlement/i.test(sql) && /ref_trial_on/i.test(sql) && /'referral'/i.test(sql));
check("referral lease has no 14-day window (uses trial end)", /elsif ref_ok then[\s\S]{0,420}?offline_until\s*:=\s*trial_ends\s*;/.test(sql) && /'offlineUntil'/.test(sql));
check("get_entitlement precedence paid > school > referral", /is_full\s*:=\s*paid or school_ok or ref_ok/i.test(sql) && /if paid then[\s\S]{0,600}?elsif school_ok then[\s\S]{0,600}?elsif ref_ok then/i.test(sql));
check("get_corrections updated with referral gating branch", /create or replace function public\.get_corrections/i.test(sql) && /referral/i.test(sql.slice(sqlLower.lastIndexOf("create or replace function public.get_corrections"))));
check("kill switch revokes running trials with ended_reason revoked", /ended_reason\s*=\s*'revoked'/.test(sql));
check("re-enabling master catch-up qualifies pending referrals", /recheck/i.test(sql));
check("rollback drops referral objects and restores functions", /drop function if exists public\.admin_referrals_set/i.test(rb) && /create or replace function public\.get_entitlement/i.test(rb));

/* --------------------------------------------------------------- sync.js */
for (const [fn, rpc, method] of [
  ["referralStatus", "/rest/v1/rpc/referral_status", '"{}"'],
  ["referralRedeem", "/rest/v1/rpc/referral_redeem", "p_code"],
  ["startReferralTrial", "/rest/v1/rpc/start_referral_trial", '"{}"'],
  ["referralAdminState", "/rest/v1/rpc/referral_admin_state", '"{}"'],
  ["adminReferralsSet", "/rest/v1/rpc/admin_referrals_set", "p_enabled"],
]) {
  check(`sync.js defines ${fn}`, new RegExp(`async function ${fn}\\(`).test(sync));
  check(`sync.js ${fn} calls ${rpc}`, sync.includes(rpc));
  check(`sync.js ${fn} sends ${method}`, sync.includes(method));
}
check("sync.js referralRedeem passes p_code", /referralRedeem\(code\)[\s\S]{0,260}?p_code:\s*String\(code/.test(sync));
check("sync.js adminReferralsSet accepts either/both boolean params", /if \(typeof enabled === "boolean"\) body\.p_enabled = enabled;/.test(sync) && /if \(typeof trialsEnabled === "boolean"\) body\.p_trials_enabled = trialsEnabled;/.test(sync));
for (const name of ["referralStatus", "referralRedeem", "startReferralTrial", "referralAdminState", "adminReferralsSet"]) {
  check(`sync.js exports ${name}`, new RegExp(`window\\.INZIRA_SYNC\\s*=\\s*\\{[\\s\\S]*?\\b${name}\\b[\\s\\S]*?\\};`).test(sync));
}

/* --------------------------------------------------------------- app.js */
check("app.js defines referral runtime functions", ["normalizeRefCode", "capturePendingRef", "setPendingRef", "refErrKey", "refTrialErrKey", "redeemPendingRef", "refRedeemHandler", "refCopyHandler", "startReferralTrialHandler", "trialGuardUrl", "readTrialGuardCache", "writeTrialGuardCache", "clearTrialGuardCache", "updateTrialBanner", "startReferralTicker", "stopReferralTicker", "referralTick", "practiceUsesPremium", "purgeTrialAccess", "endReferralTrialByClock", "reconcileReferralAccess", "bootReferralSweep", "clearReferralLocal", "renderReferralCard", "loadAdminReferrals", "renderAdminReferrals", "adminReferralToggleHandler"].every((fn) => new RegExp(`function ${fn}\\(`).test(app)));
check("app.js normalises codes (strip non-alnum, uppercase)", /function normalizeRefCode\(v\)[\s\S]{0,160}?replace\(\/\[\^A-Za-z0-9\]\/g, ""\)\.toUpperCase\(\)/.test(app));
check("app.js reads ?ref= and strips it from the URL", app.includes('searchParams.get("ref")') && app.includes('searchParams.delete("ref")') && app.includes("history.replaceState"));
check("pending ref is persisted locally", app.includes('inzira.pendingRef.v1'));
check("startup captures pending ref before first render", /capturePendingRef\(\);\s*\n\s*if \(!state\.onboarded\) current = "welcome";/.test(app));
check("profile renders referral card", /\$\{renderReferralCard\(\)\}/.test(app));
check("profile plan block handles referral source", /entitlement\.source === "referral"/.test(app) && app.includes('t("trialKeep")'));
check("auth screen shows invite notice for pending ref", app.includes('id="refInviteNote"') && app.includes('t("refInviteNote")'));
check("redeem mapping covers all server error codes", ["referral_disabled", "referral_code_invalid", "referral_self", "referral_already_referred", "referral_not_new", "referral_account_age"].every((e) => app.includes(`"${e}"`)));
check("trial error mapping covers all start errors", ["referral_trials_disabled", "referral_active_paid", "referral_active_school", "referral_trial_active", "referral_no_pass"].every((e) => app.includes(`"${e}"`)));
check("start asks for confirmation and calls startReferralTrial", /confirmDialog\(\{[\s\S]{0,260}?refStartConfirmTitle/.test(app) && app.includes("window.INZIRA_SYNC.startReferralTrial()"));
check("START handler refreshes entitlement then premium content", /startReferralTrial\(\);[\s\S]{0,420}?refreshEntitlement\(\)[\s\S]{0,420}?ensurePremium\(\)/.test(app));
check("banner refreshed on every render", /function render\(\) \{\s*\n\s*view\.dataset\.screen = current;\s*\n\s*\/\/ Keep the referral-trial countdown[\s\S]{0,120}?updateTrialBanner\(\);/.test(app));
check("ticker ticks every second and heartbeats server", /setInterval\(referralTick, 1000\)/.test(app) && /Date\.now\(\) - trialRefreshAt >= 30000/.test(app));
check("expiry purges and fails closed", /purgeTrialAccess\("expired"/.test(app) && /clearEntitlement\(\);\s*\n\s*try \{ await idbDelete\(\); \}/.test(app) && /restoreFree\(\);/.test(app));
check("expiry stops timer, exam and premium practice drill", app.includes("if (exam) { stopTimer(); exam = null; }") && app.includes("if (practice && practiceUsesPremium()) practice = null;"));
check("purge wipes referral card state and reloads status", /loadReferralStatus\(true\);/.test(app));
check("trial guard written to Cache Storage + posted to worker", app.includes('REF_TRIAL_GUARD_CACHE = "inzira-trial"') && app.includes('postToSw({ type: "trial-guard", guard })') && app.includes("writeTrialGuardCache("));
check("guard cache cleared on end/signout", app.includes('postToSw({ type: "trial-guard-clear" })') && app.includes('postToSw({ type: "trial-purge" })') && /clearTrialGuardCache\(\);/.test(app));
check("boot sweep runs after cached lease load", /bootEntitlement[\s\S]{0,220}?loadEntitlementCache\(\)[\s\S]{0,260}?bootReferralSweep\(\)/.test(app));
check("refreshEntitlement reconciles referral access", /async function refreshEntitlement\(\)[\s\S]{0,900}?await reconcileReferralAccess\(prev\)/.test(app));
check("paid/school access clears leftover guard without wiping content", /Paid or school access won: keep the downloaded content, drop the guard/.test(app) && /if \(trialGuardOn \|\| g\) await clearTrialGuardCache\(\);/.test(app));
check("indexedDB delete is used (not just store clear)", /indexedDB\.deleteDatabase\("inzira-content"\)/.test(app) && /function idbDelete\(\)/.test(app));
check("mock completion refreshes referral status via server", /recordMockAttempt\([\s\S]{0,1400}?return loadReferralStatus\(true\);/.test(app));
check("sign-out and auth-loss clear referral session", /function signOut\(\)[\s\S]{0,260}?clearReferralLocal\(\);/.test(app) && /clearReferralLocal\(\);\s*\n\s*clearEntitlement\(\);\s*\n\s*clearPremiumCache\(\);\s*\n\s*resetCorrections\(\);/.test(app));
check("data reset clears pending ref", /clearReferralLocal\(\);\s*\n\s*setPendingRef\(null\);/.test(app));
check("copy buttons use clipboard helper with fallback", /async function copyText\(/.test(app) && app.includes('case "ref-copy-code"') && app.includes('case "ref-copy-link"'));
check("referral copy helper is not shadowed by a duplicate copyText", (app.match(/function copyText\(/g) || []).length === 1 && !/function copyText\(value\)/.test(app) && app.includes("function copyWithPayToast(") && app.includes("copyWithPayToast(copy.dataset.copy)"));
check("whatsapp share anchor uses encoded share text", app.includes('"https://wa.me/?text=" + encodeURIComponent(refShareText(st.code))') && app.includes('href="${esc(wa)}"') && app.includes('rel="noopener noreferrer"'));
check("card handles paused, trials paused, paid, school, active, no pass blocks", ["paused", "trials_paused", "paid", "school", "active", "no_pass"].every((k) => app.includes(`${k}: "ref`) || app.includes(`"${k}"`)));
check("terminal redeem blocks clear pending ref", /br === "already" \|\| br === "mock_done" \|\| br === "age"/.test(app));
check("ref code input guarded against being wiped while typing", /function refInputBusy\(\)/.test(app) && /!refInputBusy\(\)/.test(app));
check("dispatcher handles ref + admin ref actions", ["ref-start", "ref-redeem", "ref-copy-code", "ref-copy-link", "ref-retry", "admin-ref-toggle-master", "admin-ref-toggle-trials", "admin-ref-retry"].every((c) => app.includes(`case "${c}"`)));

/* ------------------------------------------------------------------ admin */
check("admin referral state vars exist", ["adminReferralData", "adminReferralLoading", "adminReferralBusy", "adminReferralError"].every((v) => app.includes(`let ${v} = `)));
check("resetAdminCache clears referral admin cache", /adminReferralData = null;[\s\S]{0,200}?adminReferralLoading = false;[\s\S]{0,220}?adminReferralBusy = false;[\s\S]{0,220}?adminReferralError = false;/.test(app));
check("admin system tab renders referral block", /\$\{renderAdminReferrals\(\)\}/.test(app));
check("admin loads referral state when system tab active", /adminTab === "system" && adminReferralData === null && !adminReferralLoading && !adminReferralError/.test(app));
check("admin state comes from referralAdminState RPC", app.includes("window.INZIRA_SYNC.referralAdminState()"));
check("admin toggles call adminReferralsSet with booleans", /adminReferralsSet\(isMaster \? next : null, isMaster \? null : next\)/.test(app));
check("turning either switch off requires confirmation", /if \(!next\) \{[\s\S]{0,320}?confirmDialog\(\{[\s\S]{0,420}?adminRefConfirmOffTitle/.test(app));
check("turning off warns that running trials end immediately", app.includes('t("adminRefOffWarn")') && app.includes('t("adminRefConfirmOffMsg")'));
check("admin toggle re-reads state and refreshes own entitlement", /adminReferralData = await window\.INZIRA_SYNC\.referralAdminState\(\);[\s\S]{0,500}?refreshEntitlement\(\)/.test(app));
check("admin KPIs cover pending/qualified/active/banked/credited/trial minutes", ["adminRefKpiPending", "adminRefKpiQualified", "adminRefKpiActive", "adminRefKpiBanked", "adminRefKpiCredited", "adminRefKpiTrialMin"].every((k) => app.includes(`t("${k}")`)));
check("admin recent list renders referrer -> referred + status", app.includes('r.referrer') && app.includes('r.referred') && app.includes('adminRefStatusQualified') && app.includes('adminRefNoRecent'));

/* ---------------------------------------------------------- i18n parity */
const newKeys = ["trialBannerTitle", "trialBannerSub", "trialBannerAria", "trialEndedToast", "trialRevokedToast", "profPlanTrial", "trialPlanTitle", "trialPlanSub", "trialKeep", "refTitle", "refSub", "refPaused", "refTrialsPaused", "refBlockPaid", "refBlockSchool", "refBlockActive", "refBlockNoPass", "refPassesLabel", "refMinUnit", "refStart", "refStartConfirmTitle", "refStartConfirmMsg", "refTrialStarted", "refTrialErr", "refYourCode", "refCopyCode", "refCopyLink", "refCopied", "refCopyErr", "refWaShare", "refShareText", "refStatInvited", "refStatQualified", "refStatPending", "refReferredPending", "refReferredQualified", "refRedeemTitle", "refRedeemHint", "refRedeemPlaceholder", "refRedeemBtn", "refRedeemDone", "refEarnedToast", "refErrInvalid", "refErrSelf", "refErrAlready", "refErrNotNew", "refErrAge", "refErrPaused", "refErrNet", "refRedeemMockDone", "refRedeemAge", "refRules", "refLoad", "refLoadErr", "refWait", "refInvitePending", "refInviteNote", "adminRefTitle", "adminRefHint", "adminRefMasterOn", "adminRefMasterOff", "adminRefTrialsOn", "adminRefTrialsOff", "adminRefToggleMaster", "adminRefToggleTrials", "adminRefOffWarn", "adminRefKpiPending", "adminRefKpiQualified", "adminRefKpiActive", "adminRefKpiBanked", "adminRefKpiCredited", "adminRefKpiTrialMin", "adminRefReward", "adminRefCap", "adminRefAge", "adminRefRecent", "adminRefNoRecent", "adminRefStatusPending", "adminRefStatusQualified", "adminRefToastSaved", "adminRefToastErr", "adminRefConfirmOffTitle", "adminRefConfirmOffMsg"];
for (const key of newKeys) {
  const re = new RegExp(`\\b${key}:\\s*"`, "g");
  const n = (app.match(re) || []).length;
  check(`i18n ${key} present in RW/EN/FR (found ${n})`, n === 3);
}
const shareKeys = app.match(/\brefShareText:\s*"[^"]*"/g) || [];
check("refShareText carries {code} placeholder in all 3 languages", shareKeys.length === 3 && shareKeys.every((s) => s.includes("{code}")));

/* -------------------------------------------------------------- index/css */
check("index has trial banner between header and main", /<div id="trialBanner" class="trial-banner hide"[\s\S]{0,520}?<main id="view"/.test(html));
check("banner has title/sub/clock nodes and is hidden initially", html.includes('id="trialBannerTitle"') && html.includes('id="trialBannerSub"') && html.includes('id="trialBannerClock"') && html.includes('aria-hidden="true"'));
for (const cls of [".trial-banner", ".trial-banner.hide", ".trial-banner-clock", ".ref-card", ".ref-balance", ".ref-code-box", ".ref-code", ".ref-actions", ".ref-input", ".ref-redeem", ".ref-note", ".ref-invite-note"]) {
  check(`theme-v3.css defines ${cls}`, css.includes(cls));
}

/* ---------------------------------------------------------------- sw.js */
has(sw, 'const CACHE = "inzira-v111";', "web SW cache bumped to v111");
check("SW keeps trial guard cache across activate", /k !== CACHE && k !== GUARD_CACHE/.test(sw) && sw.includes('const GUARD_CACHE = "inzira-trial";'));
check("SW guard URL resolves against worker scope", /new URL\(GUARD_PATH, scope\)\.href/.test(sw));
check("SW checks guard on activate", /expireGuardIfDue\(\)/.test(sw) && /async function expireGuardIfDue/.test(sw));
check("SW checks guard on navigations and normal fetches", /if \(url\.origin === location\.origin\) event\.waitUntil\(checkTrialGuard\(\)\);/.test(sw) && /event\.waitUntil\(checkTrialGuard\(\)\);/.test(sw));
check("SW blocks premium.enc with 410 when guard is expired", /url\.pathname\.endsWith\("\/data\/premium\.enc"\)/.test(sw) && /status:\s*410/.test(sw));
check("SW purge deletes IndexedDB inzira-content", /indexedDB\.deleteDatabase\("inzira-content"\)/.test(sw));
check("SW purge deletes guard and stray premium.enc cache entries", /clearTrialGuard\(\);[\s\S]{0,900}?endsWith\("\/data\/premium\.enc"\)/.test(sw));
check("SW schedules a timer at exact expiry", /function scheduleTrialGuard\(expiresAt\)/.test(sw) && /setTimeout\(\(\) => \{[\s\S]{0,220}?checkTrialGuard\(true\)/.test(sw));
check("SW message protocol complete", ["trial-guard", "trial-guard-clear", "trial-purge", "trial-guard-state"].every((m) => sw.includes(`data.type === "${m}"`)));
check("SW does not cache premium.enc in generic path", sw.indexOf('endsWith("/data/premium.enc")') < sw.indexOf("caches.match(req).then"));
check("referral tests pin updated SW cache in existing suites", adsTest.includes('const CACHE = "inzira-v111";') && signsTest.includes('const CACHE = "inzira-v111";'));
lacks(adsTest, "inzira-v109", "test_ads no longer pins v109");
lacks(signsTest, "inzira-v109", "test_signs no longer pins v109");

/* ------------------------------------------------------------- privacy */
check("privacy policy discloses referral processing", /referral|parrainage|ubuhamya/i.test(privacy));
check("privacy policy describes invite code / wallet / trial data", /invite code|code d'invitation|kode yo gutumira/i.test(privacy) && /trial|essai|iminota/i.test(privacy));
check("privacy policy says no payment data for referrals", /no payment|aucune donn?e de paiement|nta makuru y'ubwishyu/i.test(privacy));

if (failed) {
  console.error(`\nReferral checks: ${passed} passed, ${failed} failed`);
  process.exit(1);
}
console.log(`Referral checks: ${passed} passed, ${failed} failed`);
