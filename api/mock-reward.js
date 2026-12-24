/* Rewarded-ad mock unlock API (one ad = one attempt).
 *
 * POST { action: "start", mock: 2..19, device }
 *   -> { ok: true, nonce, expiresIn }
 * POST { action: "claim", nonce, device, mock }
 *   -> { ok: true, mock: { n, questions: [...] } } once AdMob SSV verified
 *   -> { ok: false, status: "pending" } while waiting for the SSV callback
 *
 * Only this function holds api/_data/mocks_pack.json; the DB stores reward
 * state, not the mock content. CORS is open because the Android WebView calls
 * it from https://localhost and no cookies/auth are used.
 */
const crypto = require("node:crypto");
const { callRpc } = require("./_lib/supabase");
const { verifySsvQuery } = require("./_lib/ssv");
const { REWARDED_AD_UNIT_ID } = require("./_lib/config");
const MOCK_PACK = require("./_data/mocks_pack.json");

const DEVICE_RE = /^[A-Za-z0-9_-]{8,80}$/;
const NONCE_RE = /^[A-Za-z0-9_-]{20,64}$/;
const CLAIM_TIMEOUT_MS = 30000;
const POLL_MS = 1500;

function setCors(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Max-Age", "86400");
}

function send(res, code, body) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function readBody(req) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch (e) { return null; }
  }
  if (Buffer.isBuffer(req.body)) {
    try { return JSON.parse(req.body.toString("utf8")); } catch (e) { return null; }
  }
  return null;
}

function mockFromPack(mock) {
  if (!Number.isInteger(mock) || mock < 2 || mock > 19) return null;
  const entry = MOCK_PACK && MOCK_PACK.mocks ? MOCK_PACK.mocks[String(mock)] : null;
  if (!entry || !Array.isArray(entry.questions) || entry.questions.length !== 20) return null;
  return entry;
}

function adUnitMatches(adUnit) {
  if (!adUnit) return false;
  const full = REWARDED_AD_UNIT_ID || "";
  const numeric = full.split("/").pop();
  return adUnit === full || adUnit === numeric;
}

async function start(body, res) {
  const device = typeof body.device === "string" ? body.device : "";
  const mock = Number(body.mock);
  if (!DEVICE_RE.test(device)) return send(res, 400, { ok: false, error: "bad_device" });
  if (!mockFromPack(mock)) return send(res, 400, { ok: false, error: "bad_mock" });

  const nonce = crypto.randomBytes(24).toString("base64url");
  await callRpc("ad_mock_reward_start", { p_device: device, p_mock: mock, p_nonce: nonce });
  return send(res, 200, { ok: true, nonce, expiresIn: 900, mock });
}

async function claim(body, res) {
  const nonce = typeof body.nonce === "string" ? body.nonce : "";
  const device = typeof body.device === "string" ? body.device : "";
  const mock = Number(body.mock);
  if (!NONCE_RE.test(nonce) || !DEVICE_RE.test(device) || !mockFromPack(mock)) {
    return send(res, 400, { ok: false, error: "bad_request" });
  }

  const info = await callRpc("ad_mock_reward_claim_info", {
    p_nonce: nonce,
    p_device: device,
    p_mock: mock,
  });
  const status = info && info.status;
  if (status === "missing") return send(res, 404, { ok: false, status: "missing" });
  if (status === "pending") return send(res, 200, { ok: false, status: "pending" });
  if (status === "expired") return send(res, 410, { ok: false, status: "expired" });
  if (status === "claimed") return send(res, 409, { ok: false, status: "claimed" });
  if (status !== "granted") return send(res, 409, { ok: false, status: "invalid" });

  const ssvQuery = typeof info.ssvQuery === "string" ? info.ssvQuery : "";
  if (!ssvQuery) return send(res, 403, { ok: false, status: "unverified" });

  const verified = await verifySsvQuery(ssvQuery);
  if (!verified.ok) {
    if (verified.transient) return send(res, 503, { ok: false, status: "pending" });
    console.warn("[mock-reward] stored SSV rejected:", verified.reason);
    return send(res, 403, { ok: false, status: "unverified" });
  }
  const p = verified.params || {};
  if (
    p.custom_data !== nonce ||
    p.user_id !== device ||
    !p.transaction_id ||
    !adUnitMatches(p.ad_unit) ||
    (info.transactionId && info.transactionId !== p.transaction_id)
  ) {
    return send(res, 403, { ok: false, status: "unverified" });
  }

  const consumed = await callRpc("ad_mock_reward_consume", {
    p_nonce: nonce,
    p_device: device,
    p_mock: mock,
  });
  if (!consumed) return send(res, 409, { ok: false, status: "claimed" });

  const entry = mockFromPack(mock);
  return send(res, 200, {
    ok: true,
    status: "granted",
    mock: { n: entry.n, questions: entry.questions },
  });
}

module.exports = async function handler(req, res) {
  setCors(res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "POST") return send(res, 405, { ok: false, error: "method_not_allowed" });
  const body = readBody(req);
  if (!body || typeof body !== "object") return send(res, 400, { ok: false, error: "bad_json" });
  const action = typeof body.action === "string" ? body.action : "";
  try {
    if (action === "start") return await start(body, res);
    if (action === "claim") return await claim(body, res);
    return send(res, 400, { ok: false, error: "bad_action" });
  } catch (e) {
    console.error("[mock-reward]", action || "unknown", e && e.message ? e.message : e);
    return send(res, 500, { ok: false, error: "server_error" });
  }
};

module.exports._test = {
  mockFromPack,
  adUnitMatches,
  readBody,
  CLAIM_TIMEOUT_MS,
  POLL_MS,
};
