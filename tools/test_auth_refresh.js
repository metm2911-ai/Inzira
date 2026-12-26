/* Regression checks for automatic Supabase access-token refresh.
 *
 * Access tokens live about an hour. Before this fix a reopened PWA kept a
 * stale session: cloud sync and paid-entitlement refresh failed with
 * "JWT expired", so after a content-bundle rotation a paying learner saw
 * "Your plan is active, but the premium content has not loaded yet".
 *
 * Run: node tools/test_auth_refresh.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.dirname(__dirname);
const authSrc = fs.readFileSync(path.join(root, "auth.js"), "utf8");
const syncSrc = fs.readFileSync(path.join(root, "sync.js"), "utf8");

let failed = 0;
const results = [];
function check(name, cond) {
  results.push([name, cond ? "PASS" : "FAIL"]);
  if (!cond) failed++;
}

// Static wiring checks.
check("auth.js exposes refreshSession + ensureSession",
  authSrc.indexOf("refreshSession, ensureSession") >= 0 &&
  authSrc.indexOf("async function ensureSession") >= 0 &&
  authSrc.indexOf("function refreshSession") >= 0);
check("auth.js refreshes with grant_type=refresh_token",
  authSrc.indexOf("/auth/v1/token?grant_type=refresh_token") >= 0);
check("sync.js api awaits ensureSession for authenticated calls",
  syncSrc.indexOf("await auth().ensureSession(120)") >= 0);
check("sync.js api replays once after a 401 refresh",
  syncSrc.indexOf("res.status === 401 && withAuth && !retried") >= 0 &&
  syncSrc.indexOf("refreshSession()") >= 0);

const b64url = (o) => Buffer.from(JSON.stringify(o)).toString("base64")
  .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function jwt(expSec, sub) {
  return b64url({ alg: "HS256", typ: "JWT" }) + "." +
    b64url({ sub: sub || "u1", exp: expSec, iat: expSec - 3600 }) + ".sig";
}

function makeEnv(opts) {
  const nowSec = Math.floor(Date.now() / 1000);
  const store = new Map();
  const oldToken = opts.oldExpired ? jwt(nowSec - 7200) : jwt(nowSec + 3600);
  const newToken = jwt(nowSec + 3600, "u1");
  store.set("inzira.session.v1", JSON.stringify({
    accessToken: oldToken, refreshToken: "r-old",
    user: { id: "u1", name: "Test", email: "t@example.test", phone: "0788000000", plan: "full", createdAt: "2026-12-01T00:00:00Z" }
  }));
  const calls = { token: 0, rest: [], tokenBodies: [], authHeaders: [] };
  const mockFetch = async (url, init) => {
    const u = String(url);
    if (u.indexOf("/auth/v1/token?grant_type=refresh_token") >= 0) {
      calls.token++;
      calls.tokenBodies.push(JSON.parse(init.body));
      calls.authHeaders.push((init.headers && init.headers.apikey) || null);
      await new Promise((r) => setTimeout(r, 15));
      if (opts.tokenFails) {
        return { ok: false, status: 400, text: async () => JSON.stringify({ error: "invalid_grant", error_description: "Invalid Refresh Token" }) };
      }
      return {
        ok: true, status: 200,
        text: async () => JSON.stringify({
          access_token: newToken, refresh_token: "r-new",
          user: { id: "u1", email: "t@example.test", user_metadata: { name: "Test", phone: "0788000000" }, created_at: "2026-12-01T00:00:00Z" }
        })
      };
    }
    const authz = (init && init.headers && init.headers.Authorization) || null;
    calls.rest.push({ url: u, authz });
    if (opts.rejectOnce && authz === "Bearer " + oldToken && !calls.replayDone) {
      calls.replayDone = true;
      return { ok: false, status: 401, text: async () => JSON.stringify({ message: "JWT expired" }) };
    }
    if (authz !== "Bearer " + newToken && authz !== "Bearer " + oldToken) {
      return { ok: false, status: 401, text: async () => JSON.stringify({ message: "JWT expired" }) };
    }
    if (opts.oldExpired && authz === "Bearer " + oldToken) {
      return { ok: false, status: 401, text: async () => JSON.stringify({ message: "JWT expired" }) };
    }
    if (opts.rejectAll) {
      return { ok: false, status: 401, text: async () => JSON.stringify({ message: "JWT expired" }) };
    }
    return {
      ok: true, status: 200,
      text: async () => JSON.stringify([{ plan: "full", name: "Test", phone: "0788000000", school_code: null, plan_expires: "2027-03-03", role: "learner" }])
    };
  };
  const sandbox = {
    console, fetch: mockFetch, setTimeout, clearTimeout, URLSearchParams,
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
      removeItem: (k) => { store.delete(k); }
    },
    btoa: (s) => Buffer.from(String(s), "binary").toString("base64"),
    atob: (s) => Buffer.from(String(s), "base64").toString("binary"),
    location: { hash: "", origin: "https://example.test", pathname: "/", search: "", assign() {} },
    history: { replaceState() {} },
    crypto: { randomUUID: () => "uuid-" + Math.random().toString(36).slice(2) },
    INZIRA_CLOUD: { url: "https://sb.example", anonKey: "anon-key" }
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(authSrc, sandbox, { filename: "auth.js" });
  vm.runInContext(syncSrc, sandbox, { filename: "sync.js" });
  const readSession = () => JSON.parse(store.get("inzira.session.v1") || "null");
  return { sandbox, calls, oldToken, newToken, readSession };
}

(async () => {
  // 1. Valid token: no refresh request is made.
  {
    const env = makeEnv({});
    const ok = await env.sandbox.INZIRA_AUTH.ensureSession(120);
    check("valid token: ensureSession true without network", ok === true && env.calls.token === 0);
  }

  // 2. Expired token: sync call refreshes first, stores the new pair, then uses it.
  {
    const env = makeEnv({ oldExpired: true });
    let emitted = 0;
    env.sandbox.INZIRA_AUTH.onChange(() => { emitted++; });
    const row = await env.sandbox.INZIRA_SYNC.loadProfile();
    const s = env.readSession();
    check("expired token: one refresh request with stored refresh token",
      env.calls.token === 1 && env.calls.tokenBodies[0].refresh_token === "r-old" &&
      env.calls.authHeaders[0] === "anon-key");
    check("expired token: new access + rotated refresh token stored",
      s.accessToken === env.newToken && s.refreshToken === "r-new" && s.user && s.user.id === "u1");
    check("expired token: REST call carries the fresh bearer token",
      env.calls.rest.length === 1 && env.calls.rest[0].authz === "Bearer " + env.newToken);
    check("expired token: profile loaded and auth change emitted",
      row && row.plan === "full" && emitted === 1);
  }

  // 3. Parallel calls share a single refresh exchange.
  {
    const env = makeEnv({ oldExpired: true });
    const [a, b] = await Promise.all([
      env.sandbox.INZIRA_SYNC.loadProfile(),
      env.sandbox.INZIRA_SYNC.loadProfile()
    ]);
    check("parallel calls: single refresh, both use the fresh token",
      env.calls.token === 1 && a && b &&
      env.calls.rest.length === 2 &&
      env.calls.rest.every((c) => c.authz === "Bearer " + env.newToken));
  }

  // 4. A 401 from the REST API triggers one refresh and a replay of the request.
  {
    const env = makeEnv({ rejectOnce: true });
    const row = await env.sandbox.INZIRA_SYNC.loadProfile();
    check("401 replay: refresh once then replay succeeds",
      env.calls.token === 1 && env.calls.rest.length === 2 && row && row.plan === "full");
    check("401 replay: replayed call carries the refreshed token",
      env.calls.rest[1].authz === "Bearer " + env.newToken);
  }

  // 5. Refresh failure keeps the session untouched and the sync call fails honestly.
  {
    const env = makeEnv({ oldExpired: true, tokenFails: true });
    let threw = false;
    try { await env.sandbox.INZIRA_SYNC.loadProfile(); } catch (e) { threw = true; }
    const s = env.readSession();
    check("refresh failure: single refresh attempt, no replay loop, session untouched",
      env.calls.token === 1 && env.calls.rest.length === 1 && threw === true &&
      s.accessToken === env.oldToken && s.refreshToken === "r-old");
  }

  // 6. Persistently rejected token: one refresh, one replay, then fail honestly.
  {
    const env = makeEnv({ rejectAll: true });
    let threw = false;
    try { await env.sandbox.INZIRA_SYNC.loadProfile(); } catch (e) { threw = true; }
    check("persistent 401: refreshed once and replayed once (no loop)",
      env.calls.token === 1 && env.calls.rest.length === 2 && threw === true);
  }

  // 6b. Only a missing-column error walks the profile column list down.
  {
    const env = makeEnv({});
    let n = 0;
    const realFetch = env.sandbox.fetch;
    env.sandbox.fetch = async (url, init) => {
      n++;
      if (n === 1) return { ok: false, status: 400, text: async () => JSON.stringify({ message: "column profiles.role does not exist" }) };
      return realFetch(url, init);
    };
    const row = await env.sandbox.INZIRA_SYNC.loadProfile();
    check("missing column: profile select steps down once and succeeds",
      n === 2 && row && row.plan === "full" && env.calls.token === 0);
  }

  // 7. Signed out: no refresh is attempted.
  {
    const env = makeEnv({ oldExpired: true });
    env.sandbox.INZIRA_AUTH.signOut();
    const ok = await env.sandbox.INZIRA_AUTH.ensureSession(120);
    check("signed out: ensureSession false, no refresh", ok === false && env.calls.token === 0);
  }

  const width = Math.max(...results.map((r) => r[0].length));
  for (const [name, st] of results) console.log((st === "PASS" ? "PASS " : "FAIL ") + name.padEnd(width) + "  " + st);
  console.log("\n" + (results.length - failed) + " passed, " + failed + " failed");
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
