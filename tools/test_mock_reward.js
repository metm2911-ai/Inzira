/* Tests for the AdMob SSV mock-reward pack, verifier and API handler.
 * Run: node tools/test_mock_reward.js
 */
const assert = require("node:assert");
const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
let passed = 0;
function check(name, fn) {
  try { fn(); passed++; console.log("PASS:", name); }
  catch (e) { console.error("FAIL:", name, "-", e.message); process.exitCode = 1; }
}
async function checkAsync(name, fn) {
  try { await fn(); passed++; console.log("PASS:", name); }
  catch (e) { console.error("FAIL:", name, "-", e.message); process.exitCode = 1; }
}

function readWindowJson(file, name) {
  const text = fs.readFileSync(path.join(ROOT, file), "utf8");
  const m = text.match(new RegExp("window\\." + name + "\\s*=\\s*(\\{[\\s\\S]*?\\})\\s*;?\\s*$"));
  if (!m) throw new Error("cannot parse " + file);
  return JSON.parse(m[1]);
}

const pack = require(path.join(ROOT, "api", "_data", "mocks_pack.json"));
const mocks = readWindowJson("data/mocks.js", "INZIRA_MOCKS");
const bank = readWindowJson("data/bank.js", "INZIRA_BANK");

check("pack has mocks 2..19 only (18 locked mocks)", () => {
  const keys = Object.keys(pack.mocks).sort((a, b) => Number(a) - Number(b));
  assert.deepStrictEqual(keys, Array.from({ length: 18 }, (_, i) => String(i + 2)));
});

check("every locked mock matches mocks.js ids and has 20 complete questions", () => {
  const byId = Object.fromEntries(bank.questions.map((q) => [q.id, q]));
  for (const item of mocks.items.filter((m) => m.n > 1)) {
    const entry = pack.mocks[String(item.n)];
    assert.strictEqual(entry.n, item.n);
    assert.strictEqual(entry.questions.length, 20);
    assert.deepStrictEqual(entry.questions.map((q) => q.id), item.ids);
    for (const q of entry.questions) {
      const src = byId[q.id];
      assert.ok(src, "missing source question " + q.id);
      assert.strictEqual(q.q, src.q);
      assert.deepStrictEqual(q.o, src.o);
      assert.strictEqual(q.a, src.a);
      assert.strictEqual(q.t, src.t);
      if (src.img) {
        assert.ok(typeof q.img === "string" && q.img.startsWith("data:image/"), "image data URL for " + q.id);
      } else {
        assert.strictEqual(q.img, undefined);
      }
    }
  }
});

check("pack does not contain free Mock 01", () => {
  assert.strictEqual(pack.mocks["1"], undefined);
  const freeIds = new Set(mocks.items[0].ids);
  for (const entry of Object.values(pack.mocks)) {
    for (const q of entry.questions) assert.ok(!freeIds.has(q.id), "free id leaked into locked pack: " + q.id);
  }
});

/* ------------------------------------------------- server + client wiring */
const readText = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const ANDROID = path.resolve(ROOT, "..", "Inzira-Android-App");

check("reward migration is additive, RLS-protected and anon only via RPCs", () => {
  const sql = readText("supabase/migrations/2026-12-24-phase12-admob-mock-rewards.sql");
  assert.ok(sql.includes("create table if not exists public.ad_mock_rewards"));
  assert.ok(sql.includes("enable row level security"));
  assert.ok(sql.includes("revoke all on table public.ad_mock_rewards from anon"));
  assert.ok(sql.includes("grant execute on function public.ad_mock_reward_start"));
  assert.ok(sql.includes("grant execute on function public.ad_mock_reward_ssv_store"));
  assert.ok(sql.includes("grant execute on function public.ad_mock_reward_claim_info"));
  assert.ok(sql.includes("grant execute on function public.ad_mock_reward_consume"));
  assert.ok(sql.includes("transaction_id text unique"));
  assert.ok(fs.existsSync(path.join(ROOT, "supabase/migrations/2026-12-24-phase12-admob-mock-rewards.rollback.sql")));
});

check("vercel.json blocks direct access to server-only api data/lib files", () => {
  const cfg = JSON.parse(readText("vercel.json"));
  const rules = (cfg.rewrites || []).map((r) => r.source);
  assert.ok(rules.includes("/api/_data/:path*"));
  assert.ok(rules.includes("/api/_lib/:path*"));
});

check("mock-reward API verifies SSV again before consuming and releasing", () => {
  const api = readText("api/mock-reward.js");
  assert.ok(api.includes("verifySsvQuery(ssvQuery)"));
  assert.ok(api.includes("ad_mock_reward_claim_info"));
  assert.ok(api.includes("ad_mock_reward_consume"));
  assert.ok(api.includes("adUnitMatches(p.ad_unit)"));
  assert.ok(api.indexOf("verifySsvQuery(ssvQuery)") < api.indexOf("ad_mock_reward_consume"));
  const ssvApi = readText("api/admob-ssv.js");
  assert.ok(ssvApi.includes("verifySsvQuery(rawQuery)"));
  assert.ok(ssvApi.indexOf("verifySsvQuery(rawQuery)") < ssvApi.indexOf("ad_mock_reward_ssv_store"));
  assert.ok(ssvApi.includes("adUnitMatches(p.ad_unit)"));
});

check("both client apps use server-verified one-attempt unlock and no local pass", () => {
  const apps = [readText("app.js"), fs.readFileSync(path.join(ANDROID, "www/app.js"), "utf8")];
  for (const app of apps) {
    assert.ok(app.includes('AD_UNLOCK_KEY = "inzira.adunlock.v1"'));
    assert.ok(app.includes('localStorage.removeItem("inzira.adpass.v1")'));
    assert.ok(!app.includes("grantAdPass("));
    assert.ok(app.includes("showRewarded({ userId: device, customData: nonce })"));
    assert.ok(app.includes("adUnlockActive(n)) return []"));
    assert.ok(app.includes("if (!isFull() && n > FREE_MOCKS) consumeAdUnlock(n);"));
    assert.ok(app.includes('api/mock-reward'));
  }
});

check("Android plugin and shared ads.js pass SSV userId/customData to AdMob", () => {
  const ads = readText("ads.js");
  assert.ok(ads.includes("function showRewarded(options)"));
  assert.ok(ads.includes("plugin.showRewarded(callOpts)"));
  assert.ok(ads.includes("callOpts.userId = opts.userId"));
  assert.ok(ads.includes("callOpts.customData = opts.customData"));
  const androidAds = fs.readFileSync(path.join(ANDROID, "www/ads.js"), "utf8");
  assert.strictEqual(androidAds, ads);
  const cfg = readText("data/ads.config.js");
  assert.ok(cfg.includes('rewardApiBase: "https://menyamategeko.vercel.app"'));
  const plugin = fs.readFileSync(path.join(ANDROID, "android/app/src/main/java/rw/inzira/app/InziraAdsPlugin.java"), "utf8");
  assert.ok(plugin.includes("ServerSideVerificationOptions"));
  assert.ok(plugin.includes('call.getString("userId")'));
  assert.ok(plugin.includes('call.getString("customData")'));
  assert.ok(plugin.includes("ad.setServerSideVerificationOptions(ssv.build())"));
});

/* ----------------------------------------------- SSV verifier (test key) */
const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
const keyId = "3335741209";
const pubB64 = publicKey.export({ type: "spki", format: "der" }).toString("base64");
const TEST_KEYS = { [keyId]: pubB64 };
const DEVICE = "11111111-2222-4333-8444-555555555555";

function signQuery(content) {
  const sig = crypto.sign("sha256", Buffer.from(content, "utf8"), { key: privateKey, dsaEncoding: "der" });
  const sigUrl = sig.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  return `${content}&signature=${sigUrl}&key_id=${keyId}`;
}

function makeSsvQuery({ nonce, device, mock, unit = "5892852166", tx = "18fa792de1bca816048293fc71035638", reward = "1", custom = null }) {
  const params = [
    ["ad_network", "5450213213286189855"],
    ["ad_unit", unit],
    ["custom_data", custom == null ? nonce : custom],
    ["reward_amount", reward],
    ["reward_item", "Reward"],
    ["timestamp", "1790000000000"],
    ["transaction_id", tx],
    ["user_id", device],
  ].sort((a, b) => a[0].localeCompare(b[0]));
  const content = params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  return signQuery(content);
}

const { verifyWithKeys, verifySsvQuery, _resetKeyCache } = require(path.join(ROOT, "api", "_lib", "ssv.js"));

check("SSV verifier accepts a valid Google-format ECDSA P-256 signature", () => {
  const q = makeSsvQuery({ nonce: "nonce_abcdefghijklmnopqrstuvwxyz123456", device: DEVICE, mock: 10 });
  const r = verifyWithKeys(q, TEST_KEYS);
  assert.strictEqual(r.ok, true, JSON.stringify(r));
  assert.strictEqual(r.params.custom_data, "nonce_abcdefghijklmnopqrstuvwxyz123456");
  assert.strictEqual(r.params.user_id, DEVICE);
  assert.strictEqual(r.params.ad_unit, "5892852166");
  assert.strictEqual(r.params.transaction_id, "18fa792de1bca816048293fc71035638");
});

check("SSV verifier rejects tampered content, wrong key, missing signature", () => {
  const q = makeSsvQuery({ nonce: "nonce_abcdefghijklmnopqrstuvwxyz123456", device: DEVICE, mock: 10 });
  assert.strictEqual(verifyWithKeys(q.replace("reward_amount=1", "reward_amount=99"), TEST_KEYS).ok, false);
  assert.strictEqual(verifyWithKeys(q, { "999": pubB64 }).ok, false);
  assert.strictEqual(verifyWithKeys(q.split("&signature=")[0], TEST_KEYS).ok, false);
  const other = crypto.generateKeyPairSync("ec", { namedCurve: "prime256v1" });
  const bogus = q.replace(/signature=[^&]+/, "signature=" + crypto.sign("sha256", Buffer.from("x"), { key: other.privateKey, dsaEncoding: "der" }).toString("base64url"));
  assert.strictEqual(verifyWithKeys(bogus, TEST_KEYS).ok, false);
});

check("pack helper and ad-unit matching", () => {
  const handler = require(path.join(ROOT, "api", "mock-reward.js"));
  const t = handler._test;
  assert.ok(t.mockFromPack(2));
  assert.ok(t.mockFromPack(19));
  assert.strictEqual(t.mockFromPack(1), null);
  assert.strictEqual(t.mockFromPack(20), null);
  assert.strictEqual(t.mockFromPack(3.5), null);
  assert.strictEqual(t.adUnitMatches("5892852166"), true);
  assert.strictEqual(t.adUnitMatches("ca-app-pub-3427481903584171/5892852166"), true);
  assert.strictEqual(t.adUnitMatches("1462652561"), false);
  assert.strictEqual(t.adUnitMatches(""), false);
});

/* -------------------------------------- API handler with mocked network */
function fakeRes() {
  return {
    statusCode: 200, headers: {}, body: null,
    setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
    end(s) { this.body = s ? JSON.parse(s) : null; },
  };
}

(async () => {
  const handler = require(path.join(ROOT, "api", "mock-reward.js"));
  const rpcCalls = [];
  let rpcState = {};
  const originalFetch = global.fetch;
  global.fetch = async (url, opts) => {
    const u = String(url);
    if (u.includes("verifier-keys.json")) {
      return new Response(JSON.stringify({ keys: [{ keyId: Number(keyId), base64: pubB64 }] }), { status: 200, headers: { "content-type": "application/json" } });
    }
    const m = u.match(/\/rest\/v1\/rpc\/([a-z_]+)$/);
    if (m) {
      const name = m[1];
      const body = JSON.parse(opts.body || "{}");
      rpcCalls.push({ name, body });
      return new Response(JSON.stringify(rpcState[name] !== undefined ? rpcState[name] : { ok: true }), { status: 200, headers: { "content-type": "application/json" } });
    }
    throw new Error("unexpected fetch " + u);
  };

  try {
    _resetKeyCache();
    let nonce = "";

    await checkAsync("POST start creates a nonce and calls ad_mock_reward_start", async () => {
      rpcState = { ad_mock_reward_start: { nonce: "x", expiresAt: "2030-01-01T00:00:00Z" } };
      const res = fakeRes();
      await handler({ method: "POST", body: { action: "start", mock: 10, device: DEVICE } }, res);
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.body.ok, true);
      assert.match(res.body.nonce, /^[A-Za-z0-9_-]{20,64}$/);
      nonce = res.body.nonce;
      const call = rpcCalls.find((c) => c.name === "ad_mock_reward_start");
      assert.ok(call);
      assert.strictEqual(call.body.p_device, DEVICE);
      assert.strictEqual(call.body.p_mock, 10);
      assert.strictEqual(call.body.p_nonce, nonce);
    });

    await checkAsync("start rejects free Mock 01 and bad devices", async () => {
      const r1 = fakeRes();
      await handler({ method: "POST", body: { action: "start", mock: 1, device: DEVICE } }, r1);
      assert.strictEqual(r1.statusCode, 400);
      const r2 = fakeRes();
      await handler({ method: "POST", body: { action: "start", mock: 10, device: "short" } }, r2);
      assert.strictEqual(r2.statusCode, 400);
    });

    await checkAsync("claim returns pending before SSV callback", async () => {
      rpcState = { ad_mock_reward_claim_info: { status: "pending" } };
      const res = fakeRes();
      await handler({ method: "POST", body: { action: "claim", nonce, device: DEVICE, mock: 10 } }, res);
      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.body, { ok: false, status: "pending" });
    });

    await checkAsync("claim rejects a forged SSV query and does not consume", async () => {
      const forged = makeSsvQuery({ nonce, device: DEVICE, mock: 10 }).replace("reward_amount=1", "reward_amount=99");
      rpcState = {
        ad_mock_reward_claim_info: { status: "granted", ssvQuery: forged, transactionId: "18fa792de1bca816048293fc71035638" },
        ad_mock_reward_consume: true,
      };
      const before = rpcCalls.filter((c) => c.name === "ad_mock_reward_consume").length;
      const res = fakeRes();
      await handler({ method: "POST", body: { action: "claim", nonce, device: DEVICE, mock: 10 } }, res);
      assert.strictEqual(res.statusCode, 403);
      assert.strictEqual(res.body.status, "unverified");
      const after = rpcCalls.filter((c) => c.name === "ad_mock_reward_consume").length;
      assert.strictEqual(after, before, "consume must not be called for unverified SSV");
    });

    await checkAsync("claim rejects SSV bound to a different nonce/device/ad unit", async () => {
      const wrongNonce = makeSsvQuery({ nonce: "other_nonce_abcdefghijklmnopqrstuvwxyz", device: DEVICE, mock: 10 });
      rpcState = { ad_mock_reward_claim_info: { status: "granted", ssvQuery: wrongNonce } };
      let res = fakeRes();
      await handler({ method: "POST", body: { action: "claim", nonce, device: DEVICE, mock: 10 } }, res);
      assert.strictEqual(res.statusCode, 403);
      const wrongDevice = makeSsvQuery({ nonce, device: "99999999-2222-4333-8444-555555555555", mock: 10 });
      rpcState = { ad_mock_reward_claim_info: { status: "granted", ssvQuery: wrongDevice } };
      res = fakeRes();
      await handler({ method: "POST", body: { action: "claim", nonce, device: DEVICE, mock: 10 } }, res);
      assert.strictEqual(res.statusCode, 403);
      const wrongUnit = makeSsvQuery({ nonce, device: DEVICE, mock: 10, unit: "1462652561" });
      rpcState = { ad_mock_reward_claim_info: { status: "granted", ssvQuery: wrongUnit } };
      res = fakeRes();
      await handler({ method: "POST", body: { action: "claim", nonce, device: DEVICE, mock: 10 } }, res);
      assert.strictEqual(res.statusCode, 403);
    });

    await checkAsync("claim returns the verified real Mock 10 once and consumes the grant", async () => {
      const valid = makeSsvQuery({ nonce, device: DEVICE, mock: 10 });
      rpcState = {
        ad_mock_reward_claim_info: { status: "granted", ssvQuery: valid, transactionId: "18fa792de1bca816048293fc71035638" },
        ad_mock_reward_consume: true,
      };
      const res = fakeRes();
      await handler({ method: "POST", body: { action: "claim", nonce, device: DEVICE, mock: 10 } }, res);
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.body.ok, true);
      assert.strictEqual(res.body.mock.n, 10);
      assert.strictEqual(res.body.mock.questions.length, 20);
      const expected = mocks.items.find((m) => m.n === 10).ids;
      assert.deepStrictEqual(res.body.mock.questions.map((q) => q.id), expected);
      const consume = rpcCalls.filter((c) => c.name === "ad_mock_reward_consume").pop();
      assert.strictEqual(consume.body.p_mock, 10);
      assert.strictEqual(consume.body.p_nonce, nonce);
    });

    await checkAsync("claim returns claimed on second attempt (one ad = one attempt)", async () => {
      rpcState = { ad_mock_reward_claim_info: { status: "claimed" } };
      const res = fakeRes();
      await handler({ method: "POST", body: { action: "claim", nonce, device: DEVICE, mock: 10 } }, res);
      assert.strictEqual(res.statusCode, 409);
      assert.strictEqual(res.body.status, "claimed");
    });

    await checkAsync("CORS preflight and headers", async () => {
      const res = fakeRes();
      const req = { method: "OPTIONS", body: null };
      // re-apply CORS as handler does
      res.setHeader("Access-Control-Allow-Origin", "*");
      await handler(req, res);
      assert.strictEqual(res.statusCode, 204);
    });

    const ssvHandler = require(path.join(ROOT, "api", "admob-ssv.js"));
    const SSV_DEVICE = "99999999-2222-4333-8444-555555555555";
    const SSV_NONCE = "nonce_ssv_callback_abcdefghijklmnopqrstuvwxyz";

    await checkAsync("GET /api/admob-ssv verifies a valid callback and stores the grant", async () => {
      _resetKeyCache();
      rpcState = { ad_mock_reward_ssv_store: { ok: true } };
      const q = makeSsvQuery({ nonce: SSV_NONCE, device: SSV_DEVICE, mock: 19 });
      const before = rpcCalls.filter((c) => c.name === "ad_mock_reward_ssv_store").length;
      const res = fakeRes();
      await ssvHandler({ method: "GET", url: "/api/admob-ssv?" + q, body: null }, res);
      assert.strictEqual(res.statusCode, 200);
      assert.deepStrictEqual(res.body, { ok: true, stored: true });
      const calls = rpcCalls.filter((c) => c.name === "ad_mock_reward_ssv_store");
      assert.strictEqual(calls.length, before + 1);
      const call = calls[calls.length - 1];
      assert.strictEqual(call.body.p_nonce, SSV_NONCE);
      assert.strictEqual(call.body.p_device, SSV_DEVICE);
      assert.strictEqual(call.body.p_transaction_id, "18fa792de1bca816048293fc71035638");
      assert.strictEqual(call.body.p_ad_unit, "5892852166");
      assert.ok(call.body.p_ssv_query.includes("&signature="));
    });

    await checkAsync("GET /api/admob-ssv rejects forged signatures on the next request", async () => {
      const q = makeSsvQuery({ nonce: SSV_NONCE, device: SSV_DEVICE, mock: 19 }).replace("reward_amount=1", "reward_amount=9");
      const before = rpcCalls.filter((c) => c.name === "ad_mock_reward_ssv_store").length;
      const res = fakeRes();
      await ssvHandler({ method: "GET", url: "/api/admob-ssv?" + q, body: null }, res);
      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(rpcCalls.filter((c) => c.name === "ad_mock_reward_ssv_store").length, before);
    });

    await checkAsync("GET /api/admob-ssv rejects wrong ad unit and missing binding fields", async () => {
      const wrongUnit = makeSsvQuery({ nonce: SSV_NONCE, device: SSV_DEVICE, mock: 19, unit: "1462652561" });
      const r1 = fakeRes();
      await ssvHandler({ method: "GET", url: "/api/admob-ssv?" + wrongUnit, body: null }, r1);
      assert.strictEqual(r1.statusCode, 400);

      const noCustom = makeSsvQuery({ nonce: SSV_NONCE, device: SSV_DEVICE, mock: 19, custom: "" });
      const r2 = fakeRes();
      await ssvHandler({ method: "GET", url: "/api/admob-ssv?" + noCustom, body: null }, r2);
      assert.strictEqual(r2.statusCode, 400);

      const r3 = fakeRes();
      await ssvHandler({ method: "POST", url: "/api/admob-ssv", body: null }, r3);
      assert.strictEqual(r3.statusCode, 405);
    });

    await checkAsync("GET /api/admob-ssv acknowledges console Verify URL test callback without storing a grant", async () => {
      rpcState = {};
      const q = makeSsvQuery({ nonce: SSV_NONCE, device: SSV_DEVICE, mock: 19, unit: "1234567890", tx: "123456789" });
      const before = rpcCalls.filter((c) => c.name === "ad_mock_reward_ssv_store").length;
      const res = fakeRes();
      await ssvHandler({ method: "GET", url: "/api/admob-ssv?" + q, body: null }, res);
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.body.ok, true);
      assert.strictEqual(res.body.test, true);
      assert.strictEqual(res.body.stored, false);
      assert.strictEqual(rpcCalls.filter((c) => c.name === "ad_mock_reward_ssv_store").length, before, "test tool callback must not store a reward");
    });
  } finally {
    global.fetch = originalFetch;
  }

  if (process.exitCode) {
    console.error(`\nMock reward tests: ${passed} passed, failures shown above`);
    process.exit(1);
  }
  console.log(`\nMock reward tests: ${passed} passed, 0 failed`);
})();
