/* Static regression checks for the phase-9/10 Irembo registration-help intake.
 * Run: node tools/test_irembo_ui.js
 */
const fs = require("fs");
const path = require("path");
const root = path.dirname(__dirname);
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
const sync = fs.readFileSync(path.join(root, "sync.js"), "utf8");
const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const privacy = fs.readFileSync(path.join(root, "privacy", "index.html"), "utf8");
const mig9 = fs.readFileSync(path.join(root, "supabase", "migrations", "2026-12-24-phase9-irembo-intake.sql"), "utf8");
const mig10 = fs.readFileSync(path.join(root, "supabase", "migrations", "2026-12-24-phase10-irembo-national-id.sql"), "utf8");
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
  blocks[s.lang] = keys;
});
check("rw/en/fr key sets match", ["rw", "en", "fr"].every((l) => blocks[l].size === blocks.rw.size)
  && ["rw", "en", "fr"].every((l) => [...blocks.rw].every((k) => blocks[l].has(k))));
const used = new Set([...app.matchAll(/\bt\(\s*"([A-Za-z0-9_]+)"/g)].map((m) => m[1]));
check("every used i18n key exists in all 3 languages", ["rw", "en", "fr"].every((l) => [...used].every((k) => blocks[l].has(k))));
const iremboKeys = [...used].filter((k) => k.toLowerCase().includes("irembo"));
check("irembo/adminIrembo keys present in all 3 languages", iremboKeys.length >= 50
  && ["rw", "en", "fr"].every((l) => iremboKeys.every((k) => blocks[l].has(k))));
check("national ID / retry / error keys present", ["iremboNationalId", "iremboNationalIdHint", "iremboIdCleared", "iremboRetry", "iremboErr"]
  .every((k) => ["rw", "en", "fr"].every((l) => blocks[l].has(k))));
function keyValues(key) {
  const re = new RegExp("^\\s*" + key + ":\\s*\"((?:[^\"\\\\]|\\\\.)*)\"", "gm");
  const out = [];
  let m;
  while ((m = re.exec(app))) out.push(m[1]);
  return out;
}
const ack = keyValues("iremboAckLabel");
check("acknowledgement says RWF 5,000 on Irembo + RWF 1,000 service fee in 3 languages",
  ack.length === 3 && /5,000/.test(ack[0]) && /1,000/.test(ack[0]) && /Irembo/.test(ack[0])
  && /5,000/.test(ack[1]) && /1,000/.test(ack[1]) && /Irembo/.test(ack[1])
  && /5 000/.test(ack[2]) && /1 000/.test(ack[2]) && /Irembo/.test(ack[2]));

// 2. Learner flow: entries, screen, masked ID, validation, no password/OTP fields.
check("three learner entry points to go-irembo", (app.match(/data-act="go-irembo"/g) || []).length >= 3);
check("irembo route + back + submit + retry wired",
  has(app, 'if (current === "irembo") return renderIrembo();')
  && has(app, 'case "go-irembo": nav("irembo"); break;')
  && has(app, 'case "irembo-submit": submitIrembo(); break;')
  && has(app, 'case "irembo-retry":')
  && has(app, 'if (current === "irembo") { nav("home"); return true; }'));
check("learner National ID is masked in history", has(app, "function maskNationalId") && has(app, "admin ? r.national_id : maskNationalId(r.national_id)"));
check("form has National ID numeric field + required preferences",
  has(app, 'id="ir_nid"') && has(app, 'inputmode="numeric"') && has(app, 'maxlength="16"')
  && ["ir_lang", "ir_mode", "ir_district", "ir_center", "ir_date", "ir_time", "ir_alt", "ir_phone", "ir_email", "ir_notes", "ir_txn", "ir_payphone", "ir_ack"]
    .every((id) => has(app, 'id="' + id + '"')));
check("form never asks for Irembo password/OTP/ID photo/certificate",
  !/id="ir_(password|otp|photo|cert|certificate|vacc)/i.test(app)
  && !/type="file"/.test(app));
check("submit validates 16-digit NID, future date, ack, FT Id", has(app, "nid.length !== 16") && has(app, "date < today") && has(app, "!ack.checked") && has(app, "txn.length < 6"));
check("one open request blocks a second", has(app, 'r.status === "pending" || r.status === "in_progress"') && has(app, 't("iremboOpenNote")'));
check("offline/load failure fails closed with retry", has(app, "iremboError") && has(app, "data-act=\"irembo-retry\"") && has(app, 'navigator.onLine === false') && !/localStorage[^\n]*irembo/i.test(app));

// 3. Admin flow.
check("admin Irembo tab appears with pending badge", has(app, '["irembo", "adminIrembo", "list-checks", adminIremboPendingCount()]'));
check("admin tab routed + loaded with dashboard", has(app, 'else if (adminTab === "irembo") body = renderAdminIrembo();') && has(app, "await Promise.all([payments, profiles, loadAdminIrembo()]);"));
check("admin filters + actions exist", has(app, "data-irembo-filter") && has(app, "data-irembo-action") && has(app, "function adminIremboDecide") && has(app, "function renderAdminIrembo"));
check("admin rejection requires note", has(app, 'if (status === "rejected" && !note)') && has(app, "adminIremboNoteRequired"));
check("admin safety banner present", has(app, 'adminNote(t("adminIremboSafety"))'));
check("admin RPC wrapper + exports", has(sync, "async function submitIremboRequest") && has(sync, "async function listIremboRequests")
  && has(sync, "async function adminDecideIremboRequest") && has(sync, "submitIremboRequest, listIremboRequests, adminDecideIremboRequest"));
check("sync submit sends national_id and fixed amount 1000 pending", /national_id: row\.national_id/.test(sync) && /amount: 1000/.test(sync) && /status: "pending"/.test(sync));

// 4. Migrations: admin-only transitions + automatic National ID clearing + FAQ.
check("phase10 adds national_id + insert check requires valid format", /add column if not exists national_id/.test(mig10)
  && /national_id is not null/.test(mig10) && /national_id ~ '\^\[0-9\]\{10,20\}\$'/.test(mig10));
check("phase10 clears National ID on completed/rejected", /national_id = case when p_status in \('completed', 'rejected'\) then null else national_id end/.test(mig10));
check("phase10 requires completed after in_progress + reject note", /p_status = 'completed' and req\.status <> 'in_progress'/.test(mig10) && /p_status = 'rejected' and note is null/.test(mig10));
check("phase10 admin gate + RLS revokes", /if not public\.is_admin\(\) then/.test(mig10) && /grant select, insert on table public\.irembo_requests to authenticated/.test(mig10));
check("phase9 FAQ article + no National ID in phase9 (superseded by phase10)", has(mig9, "Does Inzira help me register for the test on Irembo?") && !/national_id/.test(mig9));
check("phase10 FAQ explains admin registration + clears National ID", /including your National ID number/.test(mig10) && /National ID number is cleared when the request is completed or rejected/.test(mig10));

// 5. Privacy notice: section 5 in 3 languages, no contradiction, retention + minors fixed.
const sections = priv => [...priv.matchAll(/<section class="lang-block" data-lang="(\w+)"[^>]*>([\s\S]*?)<\/section>/g)].map((m) => ({ lang: m[1], body: m[2] }));
const langs = sections(privacy);
check("privacy has 3 language blocks", langs.length === 3 && langs.map((x) => x.lang).join(",") === "rw,en,fr");
check("privacy has 12 numbered sections in each language", langs.every((x) => {
  const nums = [...x.body.matchAll(/<h2>(\d+)\./g)].map((m) => Number(m[1]));
  return nums.length === 12 && nums.every((n, i) => n === i + 1);
}));
check("privacy adds Irembo section + retention + admin-only access in each language",
  /Irembo/.test(langs[0].body) && /Abayobozi ba Inzira gusa/.test(langs[0].body) && /Ubusabe bwa Irembo/.test(langs[0].body)
  && /Irembo test-registration help/.test(langs[1].body) && /Only Inzira administrators can see/.test(langs[1].body) && /Irembo help requests:/.test(langs[1].body)
  && /Aide à l'inscription à l'examen sur Irembo/.test(langs[2].body) && /Seuls les administrateurs d'Inzira peuvent voir/.test(langs[2].body) && /Demandes d'aide Irembo :/.test(langs[2].body));
check("privacy no longer says National ID is never collected",
  !/We do not ask for a national ID/.test(privacy) && !/Ntitubaza nimero y'indangamuntu/.test(privacy) && !/demandons pas de numéro de carte d'identité/.test(privacy));
check("privacy updated date is 24 December 2026 in all languages",
  /24 Ukuboza 2026/.test(privacy) && /24 December 2026/.test(privacy) && /24 décembre 2026/.test(privacy));
check("privacy minors eligibility corrected (16 test / 18 licence)", /at least 16/.test(langs[1].body) && /must be 18/.test(langs[1].body)
  && /au moins 16 ans/.test(langs[2].body) && /doivent avoir 18 ans/.test(langs[2].body));
check("privacy never says vaccination certificate is collected", /never collect an ID photo|ne collectons jamais de photo/.test(privacy));

// 6. Cache bump.
const m = sw.match(/const CACHE = "inzira-v(\d+)";/);
check("service worker cache bumped to v87+", !!m && Number(m[1]) >= 87);

results.forEach(([name, res]) => console.log(`${res}  ${name}`));
console.log(`\n${results.length - failed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
