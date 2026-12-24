"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright-core");

class AutomationError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "AutomationError";
    this.code = code;
  }
}

function detectChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates = process.platform === "win32"
    ? [
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
        "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
        "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"
      ]
    : [
        "/usr/bin/google-chrome",
        "/usr/bin/google-chrome-stable",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser"
      ];
  return candidates.find((p) => { try { return fs.existsSync(p); } catch (e) { return false; } }) || undefined;
}

function template(value, ctx) {
  return String(value == null ? "" : value).replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
    const v = ctx[key];
    return v == null ? "" : String(v);
  });
}

function loadProfile(profileName, opts) {
  if (!profileName || !/^[a-z0-9_]+$/.test(profileName)) {
    throw new AutomationError("automation_profile_missing", "No automation profile is configured for this service.");
  }
  const selectorDir = (opts && opts.selectorDir) || process.env.IREMBO_SELECTOR_DIR || path.join(__dirname, "..", "selectors");
  const file = path.join(selectorDir, profileName + ".json");
  let raw;
  try { raw = fs.readFileSync(file, "utf8"); }
  catch (e) { throw new AutomationError("profile_not_found", "Selector profile file was not found."); }
  let profile;
  try { profile = JSON.parse(raw); }
  catch (e) { throw new AutomationError("profile_invalid", "Selector profile JSON is invalid."); }
  if (!profile || !Array.isArray(profile.steps)) {
    throw new AutomationError("profile_invalid", "Selector profile has no steps.");
  }
  return profile;
}

function assertCalibrated(profile, opts) {
  const allowUncalibrated = (opts && opts.allowUncalibrated) || process.env.IREMBO_ALLOW_UNCALIBRATED === "1";
  if (profile.calibrated !== true && !allowUncalibrated) {
    throw new AutomationError("selectors_not_calibrated", "Selector profile is not calibrated for the live Irembo site yet.");
  }
}

// Fail closed with a clear message when Irembo itself marks the service as
// suspended/maintenance before launching a browser or touching the form.
async function runPreflight(profile, ctx, opts) {
  if (opts && opts.skipPreflight) return;
  const p = profile.preflight;
  if (!p) return;
  if (p.type !== "irembo-service-group") {
    throw new AutomationError("preflight_invalid", "Unsupported preflight check.");
  }
  const url = template(p.url || "{{baseUrl}}/irembo/rest/public/service/group", ctx);
  let res;
  try {
    res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0", Accept: "application/json", groupCode: String(p.groupCode || "") }
    });
  } catch (e) {
    throw new AutomationError("irembo_unreachable", "Could not reach Irembo to check service availability.");
  }
  if (!res.ok) {
    throw new AutomationError("irembo_preflight_failed", "Irembo service availability check failed.");
  }
  let data;
  try { data = await res.json(); }
  catch (e) { throw new AutomationError("irembo_preflight_failed", "Irembo returned an invalid availability response."); }
  const items = Array.isArray(data && data.data) ? data.data : [];
  const codes = Array.isArray(p.applicationCodes) ? p.applicationCodes : [];
  const matching = items.filter((x) => x && codes.includes(x.applicationCode));
  if (!matching.length) {
    throw new AutomationError("irembo_service_not_found", "Irembo did not list this service.");
  }
  // Note: Irembo sets officerSuspended/partiallySuspended on this group even
  // while the actual service form is reachable via the group modal. Only block
  // when the service itself is suspended, discontinued or not ACTIVE; navigation
  // and the selector steps verify the real form if the flag is stale.
  const blocked = matching.find((x) => x.suspended || x.fullySuspended || x.discontinued || x.state !== "ACTIVE");
  if (blocked) {
    const detail = blocked.suspensionMessage ? " " + blocked.suspensionMessage : "";
    throw new AutomationError("irembo_service_suspended", "Irembo reports this service is unavailable." + detail);
  }

  const sched = profile.scheduleLocations;
  if (sched) {
    const mode = (ctx && ctx.test_mode) || "computer";
    const cfg = sched[mode] || sched.computer;
    if (cfg) {
      const u = new URL("/irembo/rest/public/police/v2/request/schedule-locations", ctx.baseUrl);
      u.searchParams.set("service", cfg.service || "");
      u.searchParams.set("category", cfg.category || "P");
      u.searchParams.set("beneficiaries", cfg.beneficiaries || "PrivateCandidate");
      let locRes;
      try {
        locRes = await fetch(u.toString(), {
          headers: {
            Accept: "application/json",
            "x-requested-with": "XMLHttpRequest",
            "x-irembo-service-code": cfg.serviceCode || "",
            nls: "Kinyarwanda",
            service: cfg.service || "",
            category: cfg.category || "P",
            beneficiaries: cfg.beneficiaries || "PrivateCandidate"
          }
        });
      } catch (e) {
        throw new AutomationError("irembo_unreachable", "Could not reach Irembo to check test locations.");
      }
      if (locRes.ok) {
        let locData = null;
        try { locData = await locRes.json(); } catch (e) { locData = null; }
        if (locData && locData.status === true && Array.isArray(locData.data) && locData.data.length === 0) {
          throw new AutomationError("irembo_no_schedule_locations", "Irembo currently returns no test locations (Akarere) for this service, so the form cannot proceed.");
        }
      }
    }
  }
}

function resolveLocator(page, spec, ctx) {
  if (typeof spec === "string") return page.locator(template(spec, ctx || {}));
  if (!spec || typeof spec !== "object") throw new Error("Missing selector");
  const val = (v) => (typeof v === "string" ? template(v, ctx || {}) : v);
  if (spec.css) return page.locator(val(spec.css));
  if (spec.label) return page.getByLabel(val(spec.label), { exact: !!spec.exact });
  if (spec.role) return page.getByRole(val(spec.role), { name: val(spec.name), exact: !!spec.exact });
  if (spec.text) return page.getByText(val(spec.text), { exact: !!spec.exact });
  if (spec.placeholder) return page.getByPlaceholder(val(spec.placeholder), { exact: !!spec.exact });
  if (spec.testId) return page.getByTestId(val(spec.testId));
  throw new Error("Unsupported selector");
}

async function executeStep(page, step, ctx, results) {
  const timeout = Number(step.timeoutMs || 0) || undefined;
  const opts = timeout ? { timeout } : undefined;
  switch (step.action) {
    case "goto":
      await page.goto(template(step.url, ctx), { waitUntil: step.waitUntil || "domcontentloaded", timeout: opts && opts.timeout });
      return;
    case "waitFor":
      await resolveLocator(page, step.selector, ctx).first().waitFor({ state: "visible", timeout });
      return;
    case "waitForText":
      await page.getByText(template(step.text, ctx), { exact: !!step.exact }).first().waitFor({ state: "visible", timeout });
      return;
    case "click":
      await resolveLocator(page, step.selector, ctx).first().click(opts);
      return;
    case "fill":
      await resolveLocator(page, step.selector, ctx).first().fill(template(step.value, ctx), opts);
      return;
    case "select":
      await resolveLocator(page, step.selector, ctx).first().selectOption(template(step.value, ctx), opts);
      return;
    case "check":
      await resolveLocator(page, step.selector, ctx).first().check(opts);
      return;
    case "uncheck":
      await resolveLocator(page, step.selector, ctx).first().uncheck(opts);
      return;
    case "press":
      await resolveLocator(page, step.selector, ctx).first().press(template(step.key, ctx), opts);
      return;
    case "waitForUrl":
      await page.waitForURL((url) => String(url).includes(template(step.contains, ctx)), opts);
      return;
    case "set":
      results[step.saveAs] = template(step.value, ctx);
      return;
    case "extractText": {
      const text = await resolveLocator(page, step.selector, ctx).first().innerText(opts);
      results[step.saveAs] = text.trim();
      return;
    }
    case "extractPattern": {
      const source = step.selector ? await resolveLocator(page, step.selector, ctx).first().innerText(opts) : await page.locator("body").innerText(opts);
      const flags = step.flags || "";
      const m = source.match(new RegExp(step.pattern, flags));
      if (!m) throw new Error("Pattern not found for " + step.saveAs);
      results[step.saveAs] = String(m[1] != null ? m[1] : m[0]).trim();
      return;
    }
    default:
      throw new Error("Unsupported step action: " + step.action);
  }
}

async function runAutomation(job, opts) {
  opts = opts || {};
  if (job.adapter_mode !== "automation") {
    throw new AutomationError("adapter_not_implemented", "This worker profile only runs selector automation.");
  }
  const profile = loadProfile(job.profile, opts);
  const baseUrl = String(opts.baseUrl || process.env.IREMBO_BASE_URL || "https://irembo.gov.rw").replace(/\/+$/, "");
  const ctx = Object.assign({}, job.request || {}, {
    baseUrl,
    job_ref: job.request && job.request.ref
  });
  if (profile.startUrls) {
    const mode = (job.request && job.request.test_mode) || "computer";
    const tpl = profile.startUrls[mode] || profile.startUrls.computer || "";
    if (tpl) ctx.startUrl = template(tpl, ctx);
  }
  if (profile.modeOptions) {
    const mode = (job.request && job.request.test_mode) || "computer";
    ctx.mode_option = profile.modeOptions[mode] || profile.modeOptions.computer || "";
  }
  await runPreflight(profile, ctx, opts);
  assertCalibrated(profile, opts);

  const launchOpts = { headless: opts.headless !== false, args: ["--no-sandbox", "--disable-dev-shm-usage"] };
  const chromePath = opts.chromePath || process.env.CHROME_PATH || detectChrome();
  if (chromePath) launchOpts.executablePath = chromePath;

  let browser;
  try { browser = await chromium.launch(launchOpts); }
  catch (e) { throw new AutomationError("browser_launch_failed", "Could not start the automation browser."); }

  const results = {};
  try {
    const context = await browser.newContext({
      locale: opts.locale || "en-RW",
      timezoneId: "Africa/Kigali",
      viewport: { width: 1280, height: 900 }
    });
    const page = await context.newPage();
    page.setDefaultTimeout(Number(opts.timeoutMs || profile.timeoutMs || 15000));
    for (let i = 0; i < profile.steps.length; i++) {
      const step = profile.steps[i];
      try {
        await executeStep(page, step, ctx, results);
      } catch (e) {
        const err = new AutomationError(e.code === "needs_learner" ? "needs_learner" : "step_failed",
          `Step ${i + 1} (${step.action}) failed: ${e.message}`);
        err.step = i + 1;
        throw err;
      }
    }
    const success = profile.success || {};
    const keys = Array.isArray(success.resultKeys) ? success.resultKeys : ["billing_ref"];
    const result = {};
    keys.forEach((k) => { if (results[k] != null && results[k] !== "") result[k] = results[k]; });
    return {
      status: success.status || "awaiting_payment",
      billing_ref: results.billing_ref || null,
      payment_instructions: results.payment_instructions || null,
      result
    };
  } finally {
    if (browser) { try { await browser.close(); } catch (e) { /* ignore */ } }
  }
}

module.exports = { AutomationError, assertCalibrated, detectChrome, executeStep, loadProfile, resolveLocator, runAutomation, runPreflight, template };
