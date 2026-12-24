"use strict";

// Minimal Supabase REST client for the worker. The worker must use the
// service_role key from its server environment; never put this key in the
// browser app or commit it to the repository.
function normalizeConfig(input) {
  const url = String((input && input.url) || "").replace(/\/+$/, "");
  const key = String((input && input.key) || "");
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
  return { url, key };
}

async function rpc(cfg, name, args) {
  const res = await fetch(`${cfg.url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: cfg.key,
      Authorization: `Bearer ${cfg.key}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(args || {})
  });
  const text = await res.text();
  if (!res.ok) {
    const err = new Error(`Supabase RPC ${name} failed (${res.status}): ${text.slice(0, 240)}`);
    err.status = res.status;
    throw err;
  }
  if (!text) return null;
  try { return JSON.parse(text); } catch (e) { return text; }
}

function createQueue(input) {
  const cfg = normalizeConfig(input);
  return {
    async claimJob(workerId) {
      return rpc(cfg, "worker_claim_irembo_job", { p_worker_id: workerId });
    },
    async updateJob(jobId, workerId, payload) {
      const data = payload || {};
      return rpc(cfg, "worker_update_irembo_job", {
        p_job_id: jobId,
        p_worker_id: workerId,
        p_status: data.status,
        p_billing_ref: data.billing_ref || null,
        p_payment_instructions: data.payment_instructions || null,
        p_result: data.result || null,
        p_error_code: data.error_code || null,
        p_error_message: data.error_message || null
      });
    }
  };
}

module.exports = { createQueue, normalizeConfig, rpc };
