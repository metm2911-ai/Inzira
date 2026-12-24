"use strict";

// Queue clients for the worker.
//
// Production option: Supabase REST + service_role key (server-only).
// Local/self-hosted option: direct Postgres with a dedicated login role that
// has EXECUTE on the two worker RPCs and no table privileges. Both paths call
// the same security-definer functions, so the queue contract is identical.

function normalizeConfig(input) {
  const url = String((input && input.url) || "").replace(/\/+$/, "");
  const key = String((input && input.key) || "");
  if (!url || !key) throw new Error("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required (or set DATABASE_URL)");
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

function createRestQueue(input) {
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
    },
    async close() {}
  };
}

function createPgQueue(databaseUrl) {
  if (!databaseUrl) throw new Error("DATABASE_URL is required");
  let Client;
  try { ({ Client } = require("pg")); }
  catch (e) { throw new Error("Install the 'pg' package to use DATABASE_URL queue mode"); }
  const client = new Client({ connectionString: databaseUrl, ssl: { rejectUnauthorized: false } });
  let connected = null;
  function connect() {
    if (!connected) connected = client.connect();
    return connected;
  }
  client.on("error", (e) => { console.error("[worker] postgres client error:", e.message); connected = null; });
  return {
    async claimJob(workerId) {
      await connect();
      const r = await client.query("select public.worker_claim_irembo_job($1) as job", [workerId]);
      return r.rows[0] ? r.rows[0].job : null;
    },
    async updateJob(jobId, workerId, payload) {
      await connect();
      const data = payload || {};
      await client.query(
        "select public.worker_update_irembo_job($1,$2,$3,$4,$5,$6::jsonb,$7,$8)",
        [
          jobId, workerId, data.status,
          data.billing_ref || null,
          data.payment_instructions || null,
          data.result ? JSON.stringify(data.result) : null,
          data.error_code || null,
          data.error_message || null
        ]
      );
    },
    async close() {
      if (connected) { try { await connected; await client.end(); } catch (e) { /* ignore */ } }
    }
  };
}

function createQueue(input) {
  if (input && input.databaseUrl) return createPgQueue(input.databaseUrl);
  return createRestQueue(input || {});
}

module.exports = { createQueue, createPgQueue, createRestQueue, normalizeConfig, rpc };
