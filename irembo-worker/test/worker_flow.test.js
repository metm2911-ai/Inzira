"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { startMockIrembo } = require("./mock_irembo_server");
const { processJob, scrub } = require("../lib/runner");
const { runAutomation } = require("../lib/automation");

const NID = "1199080012345678";
const job = {
  job_id: "job-test-1",
  request_id: "req-test-1",
  service_code: "theory_test_registration",
  adapter_mode: "automation",
  profile: "dlt_provisional_test",
  attempts: 1,
  request: {
    ref: "INZ-TEST01",
    national_id: NID,
    exam_language: "en",
    test_mode: "paper",
    district: "Gasabo",
    test_center: "Busanza",
    preferred_date: "2027-01-15",
    preferred_time: "morning",
    alt_date: "2027-01-20",
    contact_phone: "0788111222",
    contact_email: "e2e@example.com",
    notes: "mock flow"
  }
};

(async () => {
  const mock = await startMockIrembo();
  try {
    // 1. Selector execution against a local mock page produces a sanitized payment reference.
    const out = await runAutomation(job, {
      baseUrl: mock.baseUrl,
      selectorDir: path.join(__dirname, "selectors")
    });
    assert.equal(out.status, "awaiting_payment");
    assert.equal(out.billing_ref, "88.1234567890");
    assert.match(out.payment_instructions, /Pay RWF 5,000/);
    assert.equal(out.result.billing_ref, "88.1234567890");
    assert.ok(!JSON.stringify(out).includes(NID), "result must not contain the National ID");
    console.log("PASS  selector automation against mock Irembo returns billing reference");

    // 2. Runner reports the result to the queue.
    const updates = [];
    const queue = { async updateJob(id, workerId, payload) { updates.push({ id, workerId, payload }); } };
    const res = await processJob(job, { baseUrl: mock.baseUrl, selectorDir: path.join(__dirname, "selectors"), queue, workerId: "test-worker" });
    assert.equal(res.status, "awaiting_payment");
    assert.equal(updates.length, 1);
    assert.equal(updates[0].id, "job-test-1");
    assert.equal(updates[0].workerId, "test-worker");
    assert.equal(updates[0].payload.status, "awaiting_payment");
    assert.equal(updates[0].payload.billing_ref, "88.1234567890");
    assert.ok(!JSON.stringify(updates[0]).includes(NID));
    console.log("PASS  runner sends awaiting_payment result to queue");

    // 3. Uncalibrated production selectors fail closed before launching a browser.
    const blockedUpdates = [];
    const blockedQueue = { async updateJob(id, workerId, payload) { blockedUpdates.push(payload); } };
    const blocked = await processJob(Object.assign({}, job, { job_id: "job-test-2" }), {
      baseUrl: mock.baseUrl, selectorDir: path.join(__dirname, "..", "selectors"), queue: blockedQueue, workerId: "test-worker", skipPreflight: true
    });
    assert.equal(blocked.status, "failed");
    assert.equal(blocked.error_code, "selectors_not_calibrated");
    assert.equal(blockedUpdates[0].status, "failed");
    console.log("PASS  uncalibrated live selector profile fails closed");

    // 4. API adapter mode is refused by the selector worker (upgrade will implement it).
    const apiUpdates = [];
    const api = await processJob(Object.assign({}, job, { job_id: "job-test-3", adapter_mode: "api" }), {
      baseUrl: mock.baseUrl, selectorDir: path.join(__dirname, "selectors"),
      queue: { async updateJob(id, workerId, payload) { apiUpdates.push(payload); } }, workerId: "test-worker"
    });
    assert.equal(api.status, "failed");
    assert.equal(api.error_code, "adapter_not_implemented");
    console.log("PASS  api adapter mode is isolated behind the worker dispatch boundary");

    // 5. Error scrubber removes personal values.
    const msg = scrub("Timeout for " + NID + " / 0788111222 / e2e@example.com", job.request);
    assert.ok(!msg.includes(NID) && !msg.includes("0788111222") && !msg.includes("e2e@example.com"));
    assert.match(msg, /redacted/);
    console.log("PASS  error message scrubbing removes National ID, phone and email");

    // 6. Missing selectors fail cleanly and are reported.
    const missingUpdates = [];
    const missing = await processJob(Object.assign({}, job, { job_id: "job-test-4", profile: "missing_profile" }), {
      baseUrl: mock.baseUrl, selectorDir: path.join(__dirname, "selectors"),
      queue: { async updateJob(id, workerId, payload) { missingUpdates.push(payload); } }, workerId: "test-worker"
    });
    assert.equal(missing.status, "failed");
    assert.equal(missing.error_code, "profile_not_found");
    console.log("PASS  missing selector profile fails cleanly");

    console.log("\nAll Irembo worker tests passed.");
  } finally {
    await new Promise((resolve) => mock.server.close(resolve));
  }
})().catch((e) => { console.error(e); process.exit(1); });
