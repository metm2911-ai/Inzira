/* Inzira accounts.
 *
 * One small module with two backends behind the same API:
 *   - local  : device-only accounts (default; offline; $0)
 *   - cloud  : Supabase GoTrue auth (switches on when data/cloud.config.js is filled)
 *
 * Identity can be an email OR a phone number, always paired with a password, so
 * there are no SMS costs. Phone is also kept as contact info for Mobile Money.
 *
 * Public API (window.INZIRA_AUTH):
 *   mode()                       -> "local" | "cloud"
 *   current()                    -> user object or null
 *   signUp({name,email,phone,password})  -> {ok, user?, error?}
 *   signIn({identifier,password})        -> {ok, user?, error?}
 *   signOut()
 *   update(patch)                -> {ok, user?, error?}
 *   onChange(fn)                 -> unsubscribe
 */
(function () {
  const USERS_KEY = "inzira.users.v1";
  const SESSION_KEY = "inzira.session.v1";

  const cfg = window.INZIRA_CLOUD || {};
  const cloudOn = !!(cfg.url && cfg.anonKey);
  const TABLE = cfg.profilesTable || "profiles";

  /* ------------------------------------------------------------- helpers */
  function readJSON(key, fallback) {
    try { const v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode */ }
  }
  function normalizeEmail(s) { return (s || "").trim().toLowerCase(); }
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  function normalizePhone(s) { return (s || "").replace(/[^\d+]/g, ""); }
  function rid() {
    return (crypto.randomUUID && crypto.randomUUID()) || ("u_" + Math.random().toString(36).slice(2) + Date.now().toString(36));
  }
  async function hashPassword(password, salt) {
    const bytes = new TextEncoder().encode(salt + ":" + password);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function publicUser(u) {
    if (!u) return null;
    return {
      id: u.id, name: u.name || "", email: u.email || "", phone: u.phone || "",
      plan: u.plan || "free", createdAt: u.createdAt || null
    };
  }

  /* --------------------------------------------------------- local store */
  function loadUsers() { return readJSON(USERS_KEY, []); }
  function saveUsers(list) { writeJSON(USERS_KEY, list); }
  function findUser(list, identifier) {
    const email = normalizeEmail(identifier);
    const phone = normalizePhone(identifier);
    return list.find((u) =>
      (email && u.email === email) || (phone && u.phone && u.phone === phone)
    );
  }
  function readSession() { return readJSON(SESSION_KEY, null); }
  function writeSession(s) { if (s) writeJSON(SESSION_KEY, s); else localStorage.removeItem(SESSION_KEY); }

  // A recovery link lands with #access_token=...&type=recovery. Consume it once,
  // keep the token in the session, and clear the hash. The app then shows the
  // "set a new password" screen.
  function consumeRecovery() {
    if (!cloudOn) return false;
    try {
      const h = String(location.hash || "").replace(/^#/, "");
      if (!h) return false;
      const p = new URLSearchParams(h);
      if (p.get("type") !== "recovery" || !p.get("access_token")) return false;
      writeSession({ accessToken: p.get("access_token"), refreshToken: p.get("refresh_token") || null, user: null });
      history.replaceState(null, "", location.pathname + location.search);
      return true;
    } catch (e) { return false; }
  }
  let recoveryMode = consumeRecovery();

  /* ------------------------------------------------------------ listeners */
  let listeners = [];
  function emit() { listeners.forEach((fn) => { try { fn(current()); } catch (e) {} }); }
  function onChange(fn) { listeners.push(fn); return () => { listeners = listeners.filter((x) => x !== fn); }; }

  /* --------------------------------------------------------- cloud (GoTrue) */
  function cloudHeaders(withAuth) {
    const h = { "apikey": cfg.anonKey, "Content-Type": "application/json" };
    const s = readSession();
    if (withAuth && s && s.accessToken) h["Authorization"] = "Bearer " + s.accessToken;
    return h;
  }
  async function cloudFetch(path, opts) {
    const res = await fetch(cfg.url.replace(/\/$/, "") + path, opts);
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (e) { data = { raw: text }; }
    if (!res.ok) {
      const msg = (data && (data.error_description || data.msg || data.message || data.error)) || ("HTTP " + res.status);
      const err = new Error(msg);
      err.code = (data && (data.error_code || data.code)) || null;
      err.status = res.status;
      throw err;
    }
    return data;
  }
  // Turn a transport or GoTrue failure into a stable code the UI can translate,
  // so an unreachable server never masquerades as "wrong password".
  function authErr(e) {
    const code = (e && e.code) || "";
    if (code === "email_not_confirmed") return "email_not_confirmed";
    if (code === "invalid_credentials") return "invalid_credentials";
    if (code === "user_already_exists" || code === "email_exists") return "exists";
    if (code === "weak_password") return "weak_password";
    if (code === "over_request_rate_limit" || code === "over_email_send_rate_limit") return "rate_limit";
    const msg = String((e && e.message) || e || "");
    if (/failed to fetch|networkerror|network request failed|load failed|fetch failed|err_/i.test(msg)) return "network";
    return "server:" + msg;
  }
  async function cloudProfile(accessToken, user) {
    const meta = (user && user.user_metadata) || {};
    return {
      id: user.id,
      name: meta.name || (user.email || "").split("@")[0] || "",
      email: normalizeEmail(user.email),
      phone: normalizePhone(meta.phone || user.phone || ""),
      plan: meta.plan || "free",
      createdAt: user.created_at || null
    };
  }

  // Access tokens expire after about an hour. Exchange the stored refresh
  // token for a fresh pair before it lapses, so a long-lived or reopened app
  // (PWA / Android WebView) keeps cloud sync and paid-entitlement refresh
  // working without asking the learner to sign in again.
  let refreshPromise = null;
  function jwtExpMs(token) {
    try {
      const part = String(token || "").split(".")[1];
      if (!part) return 0;
      const b = part.replace(/-/g, "+").replace(/_/g, "/");
      const p = JSON.parse(atob(b + "===".slice((b.length + 3) % 4)));
      return (Number(p.exp) || 0) * 1000;
    } catch (e) { return 0; }
  }
  function refreshSession() {
    if (!cloudOn) return Promise.resolve(false);
    if (refreshPromise) return refreshPromise;
    const s = readSession();
    if (!s || !s.refreshToken) return Promise.resolve(false);
    refreshPromise = (async () => {
      try {
        const data = await cloudFetch("/auth/v1/token?grant_type=refresh_token", {
          method: "POST", headers: cloudHeaders(false),
          body: JSON.stringify({ refresh_token: s.refreshToken })
        });
        if (!data || !data.access_token) return false;
        const prof = data.user ? await cloudProfile(data.access_token, data.user) : (s.user || null);
        writeSession({ accessToken: data.access_token, refreshToken: data.refresh_token || s.refreshToken, user: prof });
        emit();
        return true;
      } catch (e) { return false; }
      finally { refreshPromise = null; }
    })();
    return refreshPromise;
  }
  // True when the session can be used right now; refreshes first when the
  // access token is missing, expired or within marginSec of expiry. The
  // shared promise means parallel REST calls trigger a single refresh.
  async function ensureSession(marginSec) {
    if (!cloudOn) return true;
    const s = readSession();
    if (!s) return false;
    const margin = (Number(marginSec) || 0) * 1000;
    const exp = jwtExpMs(s.accessToken);
    if (s.user && exp && Date.now() + margin < exp) return true;
    if (s.refreshToken) {
      const ok = await refreshSession();
      if (ok) return true;
    }
    if (!s.user) return false;
    return !exp || Date.now() < exp;
  }

  /* -------------------------------------------------------------- public */
  function mode() { return cloudOn ? "cloud" : "local"; }

  function current() {
    const s = readSession();
    if (!s) return null;
    if (cloudOn) return s.user ? publicUser(s.user) : null;
    const u = loadUsers().find((x) => x.id === s.userId);
    return publicUser(u);
  }

  async function signUp({ name, email, phone, password }) {
    email = normalizeEmail(email);
    phone = normalizePhone(phone);
    name = (name || "").trim();
    if (!email && !phone) return { ok: false, error: "no_identity" };
    if (!password || password.length < 6) return { ok: false, error: "weak_password" };

    if (cloudOn) {
      // Cloud (GoTrue) accounts are email-based: the password grant cannot sign
      // in a phone-only account and there is no SMS/OTP provider yet.
      if (!email) return { ok: false, error: "need_email" };
      if (!EMAIL_RE.test(email)) return { ok: false, error: "bad_email" };
      try {
        const data = await cloudFetch("/auth/v1/signup", {
          method: "POST", headers: cloudHeaders(false),
          body: JSON.stringify({ email, password, data: { name, phone } })
        });
        // Email confirmation may be on; if a session came back, use it.
        if (data && data.access_token) {
          writeSession({ accessToken: data.access_token, refreshToken: data.refresh_token, user: data.user });
          return { ok: true, user: current() };
        }
        return { ok: true, user: null, pending: true };
      } catch (e) { return { ok: false, error: authErr(e) }; }
    }

    // local
    const list = loadUsers();
    if (findUser(list, email || phone)) return { ok: false, error: "exists" };
    const salt = rid();
    const user = {
      id: rid(), name, email, phone, salt,
      hash: await hashPassword(password, salt),
      plan: "free", createdAt: new Date().toISOString()
    };
    list.push(user);
    saveUsers(list);
    writeSession({ userId: user.id });
    emit();
    return { ok: true, user: publicUser(user) };
  }

  async function signIn({ identifier, password }) {
    identifier = (identifier || "").trim();
    if (!identifier || !password) return { ok: false, error: "missing" };

    if (cloudOn) {
      // Supabase password grant is email-based; require an email identifier.
      if (identifier.indexOf("@") < 0) return { ok: false, error: "use_email" };
      const email = normalizeEmail(identifier);
      try {
        const data = await cloudFetch("/auth/v1/token?grant_type=password", {
          method: "POST", headers: cloudHeaders(false),
          body: JSON.stringify({ email, password })
        });
        const user = await cloudProfile(data.access_token, data.user);
        writeSession({ accessToken: data.access_token, refreshToken: data.refresh_token, user });
        emit();
        return { ok: true, user: publicUser(user) };
      } catch (e) { return { ok: false, error: authErr(e) }; }
    }

    // local
    const list = loadUsers();
    const u = findUser(list, identifier);
    if (!u) return { ok: false, error: "no_user" };
    const h = await hashPassword(password, u.salt);
    if (h !== u.hash) return { ok: false, error: "bad_password" };
    writeSession({ userId: u.id });
    emit();
    return { ok: true, user: publicUser(u) };
  }

  function signOut() { recoveryMode = false; writeSession(null); emit(); }

  // Used by the sync engine to talk to PostgREST as the signed-in user.
  function session() {
    const s = readSession();
    if (!s) return null;
    return { accessToken: s.accessToken || null, userId: (s.user && s.user.id) || s.userId || null };
  }

  async function update(patch) {
    const s = readSession();
    if (!s) return { ok: false, error: "no_session" };
    if (cloudOn) {
      const merged = Object.assign({}, s.user, patch);
      return { ok: true, user: publicUser(merged) };
    }
    const list = loadUsers();
    const u = list.find((x) => x.id === s.userId);
    if (!u) return { ok: false, error: "no_user" };
    Object.assign(u, patch);
    saveUsers(list);
    emit();
    return { ok: true, user: publicUser(u) };
  }

  async function requestPasswordReset(email) {
    email = normalizeEmail(email);
    if (!cloudOn) return { ok: false, error: "cloud_only" };
    if (!email) return { ok: false, error: "need_email" };
    try {
      const redirect = encodeURIComponent(location.origin + location.pathname);
      await cloudFetch("/auth/v1/recover?redirect_to=" + redirect, {
        method: "POST", headers: cloudHeaders(false), body: JSON.stringify({ email })
      });
      return { ok: true };
    } catch (e) { return { ok: false, error: authErr(e) }; }
  }

  async function updatePassword(password) {
    if (!cloudOn) return { ok: false, error: "cloud_only" };
    if (!password || password.length < 6) return { ok: false, error: "weak_password" };
    const s = readSession();
    if (!s || !s.accessToken) return { ok: false, error: "no_session" };
    try {
      await ensureSession(30);
      await cloudFetch("/auth/v1/user", {
        method: "PUT", headers: cloudHeaders(true), body: JSON.stringify({ password })
      });
      const user = await cloudFetch("/auth/v1/user", { headers: cloudHeaders(true) });
      const prof = await cloudProfile(s.accessToken, user);
      writeSession({ accessToken: s.accessToken, refreshToken: s.refreshToken || null, user: prof });
      recoveryMode = false;
      emit();
      return { ok: true, user: publicUser(prof) };
    } catch (e) { return { ok: false, error: authErr(e) }; }
  }

  function recoveryPending() { return recoveryMode; }

  /* ------------------------------------------------------- google (OAuth) */
  // Legitimate Google OAuth through Supabase GoTrue, PKCE flow, no SDK and no
  // secret in the client. Role stays server-assigned: this only creates/opens
  // a normal account.
  function b64url(bytes) {
    let s = "";
    for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function newVerifier() {
    const a = new Uint8Array(32);
    crypto.getRandomValues(a);
    return b64url(a);
  }
  async function challengeFor(verifier) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
    return b64url(new Uint8Array(digest));
  }

  function isNativePlatform() {
    try { return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); }
    catch (e) { return false; }
  }
  // Native Android uses a hosted HTTPS return page that hands the PKCE code
  // back to the app via an Android App Link (or the rw.inzira.app:// fallback
  // handled by native-auth.html). Supabase must allow this redirect URL.
  const NATIVE_OAUTH_RETURN = "https://menyamategeko.vercel.app/native-auth.html";

  async function signInWithGoogle() {
    if (!cloudOn) return { ok: false, error: "cloud_only" };
    try {
      oauthHandled = false;
      const verifier = newVerifier();
      try { localStorage.setItem("inzira.oauth.verifier", verifier); } catch (e) {}
      const challenge = await challengeFor(verifier);
      const native = isNativePlatform();
      const redirect = native ? NATIVE_OAUTH_RETURN : location.origin + location.pathname;
      const url = cfg.url.replace(/\/$/, "") + "/auth/v1/authorize?provider=google" +
        "&redirect_to=" + encodeURIComponent(redirect) +
        "&code_challenge=" + encodeURIComponent(challenge) +
        "&code_challenge_method=s256";
      const browser = native && window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
      if (browser && browser.open) {
        // Google refuses OAuth inside embedded WebViews; use the system browser.
        await browser.open({ url });
        return { ok: true, redirecting: true };
      }
      if (native) {
        // Fallback if the Browser plugin is unavailable: external window.
        const w = window.open(url, "_system");
        if (w) return { ok: true, redirecting: true };
      }
      location.assign(url);
      return { ok: true, redirecting: true };
    } catch (e) { return { ok: false, error: String(e.message || e) }; }
  }

  let oauthHandled = false;
  // Completes the PKCE exchange when the browser (or Android deep link)
  // returns from Google. `urlOverride` is used by native appUrlOpen handling.
  async function consumeOAuth(urlOverride) {
    if (!cloudOn || oauthHandled) return null;
    let params;
    try {
      if (urlOverride) params = new URL(String(urlOverride)).searchParams;
      else params = new URLSearchParams(location.search);
    } catch (e) { return null; }
    const code = params.get("code");
    const error = params.get("error") || params.get("error_description");
    if (!code && !error) return null;
    oauthHandled = true;
    if (!urlOverride) {
      try { history.replaceState(null, "", location.pathname); } catch (e) {}
    }
    if (error) {
      try { localStorage.removeItem("inzira.oauth.verifier"); } catch (e) {}
      return { error: "cancelled_or_failed" };
    }
    let verifier = null;
    try { verifier = localStorage.getItem("inzira.oauth.verifier"); } catch (e) {}
    if (!verifier) return { error: "missing_verifier" };
    try {
      const data = await cloudFetch("/auth/v1/token?grant_type=pkce", {
        method: "POST", headers: cloudHeaders(false),
        body: JSON.stringify({ auth_code: code, code_verifier: verifier })
      });
      const user = await cloudProfile(data.access_token, data.user);
      writeSession({ accessToken: data.access_token, refreshToken: data.refresh_token, user });
      try { localStorage.removeItem("inzira.oauth.verifier"); } catch (e) {}
      emit();
      return { ok: true, user: publicUser(user) };
    } catch (e) {
      oauthHandled = false;
      return { error: String(e.message || e) };
    }
  }

  window.INZIRA_AUTH = { mode, current, signUp, signIn, signOut, update, onChange, session,
    refreshSession, ensureSession,
    requestPasswordReset, updatePassword, recoveryPending, signInWithGoogle, consumeOAuth };
})();
