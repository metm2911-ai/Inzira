"use strict";

const os = require("node:os");
const { createQueue } = require("./lib/supabase");
const { processJob } = require("./lib/runner");

const POLL_MS = Math.max(1000, Number(process.env.POLL_MS) || 5000);

function sleep(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

async function tick(queue, opts) {
  const job = await queue.claimJob(opts.workerId);
  if (!job) return null;
  console.log(`[worker] claimed job=${job.job_id} profile=${job.profile || "none"} attempt=${job.attempts}`);
  const out = await processJob(job, opts);
  console.log(`[worker] job=${job.job_id} result=${out.status}${out.error_code ? " code=" + out.error_code : ""}`);
  return out;
}

async function main() {
  const workerId = process.env.WORKER_ID || `inzira-worker-${os.hostname()}-${process.pid}`;
  const queue = createQueue(process.env.DATABASE_URL
    ? { databaseUrl: process.env.DATABASE_URL }
    : { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_SERVICE_ROLE_KEY });
  const opts = {
    queue,
    workerId,
    headless: process.env.HEADLESS !== "false",
    allowUncalibrated: process.env.IREMBO_ALLOW_UNCALIBRATED === "1",
    baseUrl: process.env.IREMBO_BASE_URL || undefined,
    chromePath: process.env.CHROME_PATH || undefined
  };
  let running = true;
  process.on("SIGINT", () => { running = false; });
  process.on("SIGTERM", () => { running = false; });
  console.log(`[worker] started ${workerId}; poll=${POLL_MS}ms`);
  while (running) {
    try {
      const done = await tick(queue, opts);
      if (!done) await sleep(POLL_MS);
    } catch (e) {
      console.error("[worker] poll error:", e.message);
      await sleep(POLL_MS);
    }
  }
  console.log("[worker] stopped");
}

if (require.main === module) {
  main().catch((e) => { console.error("[worker] fatal:", e.message); process.exit(1); });
}

module.exports = { main, tick };
