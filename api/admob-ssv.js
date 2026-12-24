/* AdMob rewarded server-side verification (SSV) callback.
 *
 * Configure this URL in AdMob -> Rewarded ad unit -> Server-side verification:
 *   https://menyamategeko.vercel.app/api/admob-ssv
 *
 * Google calls this GET URL after a rewarded ad is completed. The signature
 * is verified here; the pending challenge is then marked granted. The mock
 * itself is NOT returned here - the app polls /api/mock-reward (claim), which
 * verifies the stored signed query again and releases the mock once.
 */
const { verifySsvQuery } = require("./_lib/ssv");
const { callRpc } = require("./_lib/supabase");
const { REWARDED_AD_UNIT_ID } = require("./_lib/config");

function send(res, code, body) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(body));
}

function adUnitMatches(adUnit) {
  if (!adUnit) return false;
  const full = REWARDED_AD_UNIT_ID || "";
  const numeric = full.split("/").pop();
  return adUnit === full || adUnit === numeric || (full && full.endsWith("/" + adUnit));
}

async function debugLog(rawQuery, reason) {
  try {
    await callRpc("ad_ssv_debug_log", { p_raw: String(rawQuery || "").slice(0, 3500), p_reason: String(reason || "").slice(0, 200) });
  } catch (e) { /* diagnostics must never break the callback */ }
}

module.exports = async function handler(req, res) {
  try {
    if (req.method !== "GET") return send(res, 405, { ok: false });
    const url = req.url || "";
    const qi = url.indexOf("?");
    const rawQuery = qi >= 0 ? url.slice(qi + 1) : "";
    const verified = await verifySsvQuery(rawQuery);
    if (!verified.ok) {
      if (verified.transient) {
        await debugLog(rawQuery, "keys_unavailable");
        return send(res, 503, { ok: false });
      }
      await debugLog(rawQuery, "bad_signature:" + verified.reason);
      return send(res, 400, { ok: false });
    }
    const p = verified.params || {};
    // AdMob console -> "Verify URL" sends a genuinely Google-signed test
    // callback with the placeholder ad_unit 1234567890 and dummy transaction
    // 123456789. Acknowledge it so the console can save the callback URL, but
    // never store a grant from it (the placeholder is not this app's unit).
    if (p.ad_unit === "1234567890") {
      await debugLog(rawQuery, "test_tool_ack");
      return send(res, 200, { ok: true, test: true, stored: false });
    }
    if (!p.custom_data || !p.user_id || !p.transaction_id) {
      await debugLog(rawQuery, "missing_fields custom=" + !!p.custom_data + " user=" + !!p.user_id + " tx=" + !!p.transaction_id + " ad_unit=" + (p.ad_unit || ""));
      return send(res, 400, { ok: false });
    }
    if (!adUnitMatches(p.ad_unit)) {
      console.warn("[admob-ssv] ad_unit mismatch");
      await debugLog(rawQuery, "ad_unit_mismatch:" + (p.ad_unit || "none"));
      return send(res, 400, { ok: false });
    }
    const amount = parseInt(p.reward_amount || "0", 10);
    const stored = await callRpc("ad_mock_reward_ssv_store", {
      p_nonce: p.custom_data,
      p_device: p.user_id,
      p_transaction_id: p.transaction_id,
      p_ad_unit: p.ad_unit || "",
      p_reward_amount: Number.isFinite(amount) ? amount : 0,
      p_reward_item: p.reward_item || "",
      p_ssv_query: rawQuery,
    });
    await debugLog(rawQuery, "ok stored=" + !!(stored && stored.ok));
    // 200 after a verified callback so Google does not keep retrying. If the
    // nonce was missing/expired, the app's claim will simply fail safely.
    return send(res, 200, { ok: true, stored: !!(stored && stored.ok) });
  } catch (e) {
    console.error("[admob-ssv] error", e && e.message ? e.message : e);
    await debugLog(req.url || "", "exception:" + (e && e.message ? e.message : ""));
    return send(res, 500, { ok: false });
  }
};
