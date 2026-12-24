/* Static regression checks for the Irembo services + automation foundation
 * (phase 11: catalog, job queue, selector worker boundary, future API upgrade).
 * Run: node tools/test_irembo_ui.js
 */
const fs = require("fs");
const path = require("path");
const root = path.dirname(__dirname);
const read = (...p) => fs.readFileSync(path.join(root, ...p), "utf8");
const app = read("app.js");
const sync = read("sync.js");
const sw = read("sw.js");
const index = read("index.html");
const adapters = read("irembo-adapters.js");
const privacy = read("privacy", "index.html");
const vercelIgnore = read(".vercelignore");
const mig9 = read("supabase", "migrations", "2026-12-24-phase9-irembo-intake.sql");
const mig10 = read("supabase", "migrations", "2026-12-24-phase10-irembo-national-id.sql");
const mig11 = read("supabase", "migrations", "2026-12-24-phase11-irembo-automation-foundation.sql");
const rollback11 = read("supabase", "migrations", "2026-12-24-phase11-irembo-automation-foundation.rollback.sql");
let failed = 0;
const results = [];
function check(name, cond) {
  results.push([name, cond ? "PASS" : "FAIL"]);
  if (!cond) failed++;
}
function has(src, needle) { return src.indexOf(needle) >= 0; }

// 1. i18n keys are complete and trilingual.
const starts = [...app.matchAll(/^    (rw|en|fr): \{/gm)].map((m) => ({ lang: m[1], pos: m.index }));
const endAll = app.indexOf("\n  };", starts[starts.length - 1].pos);
const blocks = {};
starts.forEach((s, i) => {
  const end = i + 1 < starts.length ? starts[i + 1].pos : endAll;
  const body = app.slice(s.pos, end);
  const keys = new Set();
  const re = /(?:^|[\s{,])([A-Za-z0-9_]+):\s*(?:"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`|'(?:[^'\\]|\\.)*')/g;
  let m;
  while ((m = re.exec(body))) keys.add(m[1]);
  blocks[s.lang] = { keys, body };
});
check("rw/en/fr key sets match", ["rw", "en", "fr"].every((l) => blocks[l].keys.size === blocks.rw.keys.size)
  && ["rw", "en", "fr"].every((l) => [...blocks.rw.keys].every((k) => blocks[l].keys.has(k))));
const used = new Set([...app.matchAll(/\bt\(\s*"([A-Za-z0-9_]+)"/g)].map((m) => m[1]));
check("every used i18n key exists in all 3 languages", ["rw", "en", "fr"].every((l) => [...used].every((k) => blocks[l].keys.has(k))));
const iremboKeys = [...used].filter((k) => k.toLowerCase().includes("irembo"));
check("irembo/adminIrembo keys present in all 3 languages", iremboKeys.length >= 70
  && ["rw", "en", "fr"].every((l) => iremboKeys.every((k) => blocks[l].keys.has(k))));
const newKeys = ["iremboServicesTitle", "iremboStart", "iremboComingSoon", "iremboOfficialFee", "iremboServiceFee",
  "iremboPayOnIrembo", "iremboPayInInzira", "iremboFeeSplitNote", "iremboAutomationTitle", "iremboJobRunning",
  "iremboJobAwaitingPayment", "iremboJobFailed", "iremboBillingRef", "iremboRefresh", "adminIremboRetryJob",
  "iremboAdapterAutomation", "iremboAdapterApi", "iremboAdapterHandoff"];
check("automation/fee/catalog keys exist in all 3 languages", newKeys.every((k) => ["rw", "en", "fr"].every((l) => blocks[l].keys.has(k))));
function keyValues(key) {
  const re = new RegExp("^\\s*" + key + ":\\s*\"((?:[^\"\\\\]|\\\\.)*)\"", "gm");
  const out = [];
  let m;
  while ((m = re.exec(app))) out.push(m[1]);
  return out;
}
const ack = keyValues("iremboAckLabel");
check("acknowledgement uses dynamic {official}/{service} fee placeholders in 3 languages",
  ack.length === 3 && ack.every((s) => s.includes("{official}") && s.includes("{service}")));
check("acknowledgement mentions automation, direct Irembo payment and no password/OTP in 3 languages",
  /automated worker/i.test(ack[1]) && /pay it on Irembo/i.test(ack[1]) && /password or OTP/i.test(ack[1])
  && /automate/i.test(ack[2]) && /sur Irembo/i.test(ack[2]) && /mot de passe ou OTP/i.test(ack[2])
  && /bwikora/i.test(ack[0]) && /kuri Irembo/i.test(ack[0]) && /OTP/i.test(ack[0]));

// 2. Adapter registry and catalog-driven UI.
check("irembo-adapters.js loaded by index and precached offline shell", has(index, 'src="irembo-adapters.js"') && has(sw, '"irembo-adapters.js"'));
check("adapters define automation, api and handoff", /automation: \{/.test(adapters) && /api: \{/.test(adapters) && /handoff: \{/.test(adapters)
  && /needsNationalId: true/.test(adapters) && /completionSource: "automation"/.test(adapters) && /completionSource: "api"/.test(adapters));
check("worker directory is excluded from the public Vercel deploy", /irembo-worker\//.test(vercelIgnore));
check("adapter metadata is used for National ID collection", has(app, "function iremboAdapter(svc)") && has(app, "adapter.needsNationalId") && has(app, "(needsNid && nid.length !== 16)"));
check("catalog fetch wrappers exist/exported", has(sync, "async function listIremboServices") && has(sync, "async function listIremboJobs")
  && has(sync, "async function adminRequeueIremboJob") && has(sync, "listIremboServices, submitIremboRequest, listIremboRequests, listIremboJobs"));
check("submit payload sends service_code, catalog fees, no hardcoded amount=1000", /service_code: row\.service_code/.test(sync)
  && /amount: row\.service_fee_rwf/.test(sync) && /official_fee_rwf: row\.official_fee_rwf/.test(sync)
  && /national_id: row\.national_id \|\| null/.test(sync) && !/amount: 1000/.test(sync));

// 3. Learner flow: catalog -> service form -> fee split -> MoMo -> submitted card -> automation status.
check("three learner entry points to go-irembo", (app.match(/data-act="go-irembo"/g) || []).length >= 3);
check("irembo route + actions wired",
  has(app, 'if (current === "irembo") return renderIrembo();')
  && has(app, 'case "go-irembo": nav("irembo"); break;')
  && has(app, 'case "irembo-submit": submitIrembo(); break;')
  && has(app, 'case "irembo-back":')
  && has(app, 'case "irembo-retry":')
  && has(app, 'case "irembo-refresh":')
  && has(app, 'data-irembo-service="${esc(svc.code)}"'));
check("catalog cards show official and service fees separately", has(app, "function iremboServiceCard") && has(app, "iremboFeeSplitNote")
  && has(app, "iremboPayOnIrembo") && has(app, "iremboPayInInzira") && has(app, "iremboOfficialFee") && has(app, "iremboServiceFee"));
check("selected service form renders NID only when adapter needs it", has(app, "const nidField = adapter.needsNationalId ?") && has(app, 'id="ir_nid"') && has(app, "adapter.needsNationalId"));
check("form has all preferences and payment fields", ["ir_lang", "ir_mode", "ir_district", "ir_center", "ir_date", "ir_time", "ir_alt", "ir_phone", "ir_email", "ir_notes", "ir_txn", "ir_payphone", "ir_ack"]
  .every((id) => has(app, 'id="' + id + '"')));
check("form never asks for Irembo password/OTP/ID photo/certificate", !/id="ir_(password|otp|photo|cert|certificate|vacc)/i.test(app) && !/type="file"/.test(app));
check("submit validation requires NID only when adapter needs it, plus date/phone/FT Id/ack", has(app, "(needsNid && nid.length !== 16)") && has(app, "date < today") && has(app, "!ack.checked") && has(app, "txn.length < 6"));
check("submit uses selected service and dynamic ack amounts", has(app, "const svc = iremboServiceByCode(iremboServiceCode)") && has(app, 'iremboFormat("iremboAckLabel", { official: officialFee, service: serviceFee })'));
check("one open request blocks a second", has(app, 'r.status === "pending" || r.status === "in_progress"') && has(app, 't("iremboOpenNote")'));
check("active request shows automation job status, billing ref and payment note", has(app, "function iremboJobHtml") && has(app, "IREMBO_JOB_STATUS")
  && has(app, "job.billing_ref") && has(app, "copyRow(t(\"iremboBillingRef\"), job.billing_ref)") && has(app, "iremboPaymentNote"));
check("offline/load failure fails closed with retry + refresh", has(app, "iremboError") && has(app, 'data-act="irembo-retry"') && has(app, 'data-act="irembo-refresh"') && has(app, "navigator.onLine === false") && !/localStorage[^\n]*irembo/i.test(app));
check("National ID masked for learner cards", has(app, "function maskNationalId") && has(app, "admin ? r.national_id : maskNationalId(r.national_id)"));

// 4. Admin flow.
check("admin Irembo tab appears with pending badge", has(app, '["irembo", "adminIrembo", "list-checks", adminIremboPendingCount()]'));
check("admin tab routed + loads requests, jobs and catalog with dashboard",
  has(app, 'else if (adminTab === "irembo") body = renderAdminIrembo();')
  && has(app, "await Promise.all([payments, profiles, loadAdminIrembo()]);")
  && has(app, "window.INZIRA_SYNC.listIremboJobs(200)") && has(app, "window.INZIRA_SYNC.listIremboServices()"));
check("admin filters + confirm/complete/reject/retry actions exist",
  has(app, "data-irembo-filter") && has(app, "data-irembo-action") && has(app, "data-irembo-action=\"retry_job\"")
  && has(app, "function adminIremboDecide") && has(app, "function renderAdminIrembo") && has(app, "adminRequeueIremboJob"));
check("admin rejection requires note", has(app, 'if (status === "rejected" && !note)') && has(app, "adminIremboNoteRequired"));
check("admin safety banner present and fee-only copy", has(app, 'adminNote(t("adminIremboSafety"))') && has(app, "adminIremboConfirm"));
check("admin card shows adapter label and full NID while open", has(app, 't("adminIremboJob"), esc(iremboAdapterLabel(r.adapter_mode))') && has(app, "admin ? r.national_id : maskNationalId(r.national_id)"));

// 5. Phase 11 migration: catalog, trigger, RLS, jobs, worker RPCs, upgrade compatibility.
check("catalog table with fees, modes and public read policy", /create table if not exists public\.irembo_services/.test(mig11)
  && /official_fee_rwf/.test(mig11) && /service_fee_rwf/.test(mig11) && /adapter_mode in \('automation', 'api', 'handoff'\)/.test(mig11)
  && /grant select on table public\.irembo_services to anon, authenticated/.test(mig11));
check("theory seeded active (5000/1000 automation) and e-PDL coming soon (10000)", /'theory_test_registration'/.test(mig11)
  && /5000, 1000, 'automation', 'dlt_provisional_test'/.test(mig11) && /'epdl'/.test(mig11) && /10000, null, 'automation', null/.test(mig11));
check("BEFORE INSERT trigger copies server-owned fees/mode/status and requires NID for automation/api",
  /create or replace function public\.irembo_requests_apply_service\(\)/.test(mig11)
  && /new\.official_fee_rwf := svc\.official_fee_rwf/.test(mig11) && /new\.amount := svc\.service_fee_rwf/.test(mig11)
  && /new\.adapter_mode := svc\.adapter_mode/.test(mig11) && /national id required/.test(mig11) && /new\.national_id := null/.test(mig11));
check("RLS insert enforces own user, catalog fees/mode and NID by mode", /create policy irembo_requests_insert_own/.test(mig11)
  && /s\.code = service_code and s\.status = 'active'/.test(mig11) && /adapter_mode = 'handoff' and national_id is null/.test(mig11)
  && /adapter_mode in \('automation', 'api'\) and national_id ~ '\^\[0-9\]\{16\}\$'/.test(mig11));
check("jobs table has queue states, lease, billing ref, sanitized error/result fields", /create table if not exists public\.irembo_jobs/.test(mig11)
  && /'queued', 'claimed', 'running', 'awaiting_payment'/.test(mig11) && /lease_expires_at/.test(mig11)
  && /billing_ref/.test(mig11) && /error_message/.test(mig11) && /irembo_jobs_select_own/.test(mig11));
check("admin confirm enqueues job; admin reject/cancel and complete sync job; NID cleared",
  /insert into public\.irembo_jobs \(request_id, service_code, adapter_mode, profile\)/.test(mig11)
  && /national_id = case when p_status in \('completed', 'rejected'\) then null else national_id end/.test(mig11)
  && /set status = 'cancelled'/.test(mig11) && /set status = 'completed',/.test(mig11));
check("worker claim/update RPCs are granted only to service_role", /grant execute on function public\.worker_claim_irembo_job\(text\) to service_role/.test(mig11)
  && /grant execute on function public\.worker_update_irembo_job\([^)]*\) to service_role/.test(mig11)
  && /for update skip locked/.test(mig11) && /job not active/.test(mig11) && /not your job/.test(mig11));
check("worker completion clears National ID and completes request", /p_status = 'completed'/.test(mig11)
  && /set status = 'completed',\s*national_id = null/.test(mig11));
check("admin retry only for failed/awaiting_learner jobs, authenticated grant", /create or replace function public\.admin_requeue_irembo_job/.test(mig11)
  && /j\.status not in \('failed', 'awaiting_learner'\)/.test(mig11) && /grant execute on function public\.admin_requeue_irembo_job\(uuid\) to authenticated/.test(mig11));
check("FAQ updated for automated worker + direct Irembo fee", /automated worker/.test(mig11) && /cleared automatically when the request is completed or rejected/.test(mig11));
check("phase 11 rollback restores phase 10 and drops catalog/jobs/worker functions", /drop table if exists public\.irembo_jobs/.test(rollback11)
  && /drop table if exists public\.irembo_services/.test(rollback11) && /drop function if exists public\.worker_claim_irembo_job/.test(rollback11)
  && /an Inzira admin uses the details/.test(rollback11));
check("phase 9/10 migration files retained", has(mig9, "create table if not exists public.irembo_requests") && /add column if not exists national_id/.test(mig10));

// 6. Worker files and selector safety.
const workerFiles = ["index.js", "package.json", "Dockerfile", "README.md", ".env.example", "lib/automation.js", "lib/runner.js", "lib/supabase.js",
  "selectors/dlt_provisional_test.json", "test/selectors/dlt_provisional_test.json", "test/mock_irembo_server.js", "test/worker_flow.test.js"];
check("worker scaffold files exist", workerFiles.every((f) => fs.existsSync(path.join(root, "irembo-worker", f))));
const liveSelectors = JSON.parse(read("irembo-worker", "selectors", "dlt_provisional_test.json"));
const mockSelectors = JSON.parse(read("irembo-worker", "test", "selectors", "dlt_provisional_test.json"));
check("live selector profile is marked uncalibrated; mock profile calibrated", liveSelectors.calibrated === false && mockSelectors.calibrated === true);
const workerAuto = read("irembo-worker", "lib", "automation.js");
const workerRunner = read("irembo-worker", "lib", "runner.js");
check("worker fails closed on uncalibrated selectors", /selectors_not_calibrated/.test(workerAuto) && /IREMBO_ALLOW_UNCALIBRATED/.test(workerAuto));
check("worker supports selector specs and sanitized results", /getByLabel/.test(workerAuto) && /getByRole/.test(workerAuto) && /extractPattern/.test(workerAuto)
  && /resultKeys/.test(workerAuto) && /scrub\(/.test(workerRunner) && /redacted/.test(workerRunner));
check("worker upgrade boundary rejects non-automation modes cleanly", /adapter_not_implemented/.test(workerRunner) && /adapter_mode !== "automation"/.test(workerRunner));
check("worker uses service_role RPCs only, no Irembo secrets in browser", /worker_claim_irembo_job/.test(read("irembo-worker", "lib", "supabase.js"))
  && /worker_update_irembo_job/.test(read("irembo-worker", "lib", "supabase.js")) && !/service_role/i.test(sync) && !/service_role/i.test(app));

// 7. Privacy notice: section 5 in 3 languages reflects automation + NID + fee split; retention updated.
const sections = [...privacy.matchAll(/<section class="lang-block" data-lang="(\w+)"[^>]*>([\s\S]*?)<\/section>/g)].map((m) => ({ lang: m[1], body: m[2] }));
check("privacy has 3 language blocks", sections.length === 3 && sections.map((x) => x.lang).join(",") === "rw,en,fr");
check("privacy has 12 numbered sections in each language", sections.every((x) => {
  const nums = [...x.body.matchAll(/<h2>(\d+)\./g)].map((m) => Number(m[1]));
  return nums.length === 12 && nums.every((n, i) => n === i + 1);
}));
check("privacy section 5 describes automated worker + NID + clearance in all 3 languages",
  /Uburyo bwa Inzira bwikora/.test(sections[0].body) && /isibwa byikora/.test(sections[0].body) && /Ubusabe bwa Irembo:/.test(sections[0].body)
  && /automated worker uses your details/.test(sections[1].body) && /cleared automatically/.test(sections[1].body) && /Irembo requests:/.test(sections[1].body)
  && /L'automate d'Inzira utilise vos informations/.test(sections[2].body) && /effacé automatiquement/.test(sections[2].body) && /Demandes Irembo :/.test(sections[2].body));
check("privacy section 8 says automated worker submits to Irembo, not admin",
  /uburyo bwayo bwikora buohereza/.test(sections[0].body) && /automated worker submits the details/.test(sections[1].body) && /l'automate d'Inzira transmet/.test(sections[2].body)
  && !/an Inzira admin enters the details/.test(privacy) && !/un admin Inzira saisit/.test(privacy) && !/umuyobozi wa Inzira ashoboza/.test(privacy));
check("privacy no longer says National ID is never collected", !/We do not ask for a national ID/.test(privacy) && !/Ntitubaza nimero y'indangamuntu/.test(privacy) && !/demandons pas de numéro de carte d'identité/.test(privacy));
check("privacy minors eligibility corrected (16 test / 18 licence)", /at least 16/.test(privacy) && /au moins 16 ans/.test(privacy));

// 8. Cache bump.
const m = sw.match(/const CACHE = "inzira-v(\d+)";/);
check("service worker cache bumped to v88+", !!m && Number(m[1]) >= 88);

results.forEach(([name, res]) => console.log(`${res}  ${name}`));
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
