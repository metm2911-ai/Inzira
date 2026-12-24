"use strict";

const { runAutomation } = require("./automation");

function scrub(text, request) {
  let out = String(text || "Automation failed");
  const secrets = [request && request.national_id, request && request.contact_phone, request && request.contact_email].filter(Boolean);
  secrets.forEach((value) => {
    out = out.split(String(value)).join("[redacted]");
    const digits = String(value).replace(/\D/g, "");
    if (digits.length >= 6) out = out.split(digits).join("[redacted]");
  });
  return out.replace(/\s+/g, " ").trim().slice(0, 500);
}

// Process one claimed job and report the sanitized result to the queue.
// Adapter upgrade point: when a service switches from 'automation' to 'api',
// dispatch it to the API adapter here (same job/queue contract).
async function processJob(job, opts) {
  opts = opts || {};
  const queue = opts.queue;
  const workerId = opts.workerId;
  try {
    if (job.adapter_mode !== "automation") {
      const err = new Error("Adapter mode " + job.adapter_mode + " is not implemented by the automation worker.");
      err.code = "adapter_not_implemented";
      throw err;
    }
    const out = await runAutomation(job, opts);
    await queue.updateJob(job.job_id, workerId, {
      status: out.status,
      billing_ref: out.billing_ref,
      payment_instructions: out.payment_instructions,
      result: out.result
    });
    return out;
  } catch (e) {
    const status = e.code === "needs_learner" || e.code === "captcha_required" ? "awaiting_learner" : "failed";
    const payload = {
      status,
      error_code: String(e.code || "automation_error").slice(0, 80),
      error_message: scrub(e.message, job.request || {})
    };
    try { await queue.updateJob(job.job_id, workerId, payload); }
    catch (updateErr) { console.error("[worker] could not report job failure:", updateErr.message); }
    return payload;
  }
}

module.exports = { processJob, scrub };
