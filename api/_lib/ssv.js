/* Google AdMob rewarded server-side verification (SSV) verifier.
 *
 * AdMob appends "&signature=<base64url>&key_id=<id>" as the last two query
 * parameters. The ECDSA P-256 / SHA-256 (DER) signature covers the exact raw
 * query string before "&signature=". Keys are fetched from
 * https://gstatic.com/admob/reward/verifier-keys.json and cached for <= 24h.
 */
const crypto = require("node:crypto");
const { SSV_KEYS_URL } = require("./config");

const KEY_TTL_MS = 24 * 60 * 60 * 1000;
let cachedKeys = null;
let cachedAt = 0;

async function fetchGoogleKeys(force) {
  if (!force && cachedKeys && Date.now() - cachedAt < KEY_TTL_MS) return cachedKeys;
  const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => { try { controller.abort(); } catch (e) {} }, 8000) : null;
  try {
    const res = await fetch(SSV_KEYS_URL, {
      headers: { "User-Agent": "Inzira/1.0" },
      ...(controller ? { signal: controller.signal } : {}),
    });
    if (!res.ok) throw new Error("ssv_keys_http_" + res.status);
    const data = await res.json();
    const keys = {};
    for (const k of (data && data.keys) || []) {
      if (k && k.keyId != null && k.base64) keys[String(k.keyId)] = String(k.base64);
    }
    if (!Object.keys(keys).length) throw new Error("ssv_keys_empty");
    cachedKeys = keys;
    cachedAt = Date.now();
    return keys;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function verifyWithKeys(rawQuery, keys) {
  if (typeof rawQuery !== "string" || rawQuery.length < 20 || rawQuery.length > 4096) {
    return { ok: false, reason: "bad_query" };
  }
  const sigMark = "&signature=";
  const keyMark = "&key_id=";
  const sigIdx = rawQuery.lastIndexOf(sigMark);
  if (sigIdx < 0) return { ok: false, reason: "no_signature" };
  const keyIdx = rawQuery.indexOf(keyMark, sigIdx + sigMark.length);
  if (keyIdx < 0) return { ok: false, reason: "no_key_id" };

  const content = rawQuery.slice(0, sigIdx);
  const sigRaw = rawQuery.slice(sigIdx + sigMark.length, keyIdx);
  const keyId = rawQuery.slice(keyIdx + keyMark.length);
  if (!sigRaw || !/^[A-Za-z0-9_\-+/=]+$/.test(sigRaw) || !/^\d+$/.test(keyId)) {
    return { ok: false, reason: "bad_signature_format" };
  }
  const keyB64 = keys && keys[String(keyId)];
  if (!keyB64) return { ok: false, reason: "unknown_key" };

  let valid = false;
  try {
    const pub = crypto.createPublicKey({
      key: Buffer.from(keyB64, "base64"),
      format: "der",
      type: "spki",
    });
    const sig = Buffer.from(sigRaw.replace(/-/g, "+").replace(/_/g, "/"), "base64");
    valid = crypto.verify(
      "sha256",
      Buffer.from(content, "utf8"),
      { key: pub, dsaEncoding: "der" },
      sig
    );
  } catch (e) {
    valid = false;
  }
  if (!valid) return { ok: false, reason: "bad_signature" };

  const params = {};
  for (const [k, v] of new URLSearchParams(content)) params[k] = v;
  return { ok: true, params };
}

async function verifySsvQuery(rawQuery, opts) {
  try {
    const keys = opts && opts.keys ? opts.keys : await fetchGoogleKeys(opts && opts.forceKeys);
    return verifyWithKeys(rawQuery, keys);
  } catch (e) {
    return { ok: false, reason: "keys_unavailable", transient: true };
  }
}

module.exports = {
  verifySsvQuery,
  verifyWithKeys,
  fetchGoogleKeys,
  _resetKeyCache: () => { cachedKeys = null; cachedAt = 0; },
};
