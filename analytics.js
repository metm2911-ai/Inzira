/* Inzira — first-party product metrics.
 *
 * Offline-first: events are queued in localStorage and flushed in small batches
 * when the network is available. No PII: the server allow-lists the event names
 * and sanitises properties. The whole module is best-effort and never blocks the
 * app; any failure leaves the queue in place.
 *
 * Public API (window.INZIRA_METRICS):
 *   track(name, props?)  -> queue one event
 *   flush()              -> try to send the queue now
 */
(function () {
  const KEY = "inzira.events.v1";
  const ANON = "inzira.anon.v1";
  const MAX = 400;     // keep the queue small
  const BATCH = 50;    // server cap per call

  function read() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  }
  function write(q) {
    try { localStorage.setItem(KEY, JSON.stringify(q.slice(-MAX))); } catch (e) { /* full/private */ }
  }
  function anonId() {
    let a = null;
    try { a = localStorage.getItem(ANON); } catch (e) {}
    if (!a) {
      a = (window.crypto && crypto.randomUUID && crypto.randomUUID()) ||
          ("a_" + Math.random().toString(36).slice(2) + Date.now().toString(36));
      try { localStorage.setItem(ANON, a); } catch (e) {}
    }
    return a;
  }
  function appVersion() {
    try { return (window.INZIRA_BANK && window.INZIRA_BANK.version) || ""; } catch (e) { return ""; }
  }
  function platform() {
    try {
      if (window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()) return "android";
      return (navigator.standalone || (window.matchMedia && matchMedia("(display-mode: standalone)").matches)) ? "pwa" : "web";
    } catch (e) { return "web"; }
  }

  let timer = null;
  function schedule() {
    if (timer) return;
    timer = setTimeout(() => { timer = null; flush(); }, 6000);
  }

  function track(name, props) {
    if (!name) return;
    const q = read();
    q.push({ n: String(name).slice(0, 40), p: props || {}, t: Date.now() });
    write(q);
    schedule();
  }

  async function flush() {
    const q = read();
    if (!q.length) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    const S = window.INZIRA_SYNC;
    if (!S || typeof S.recordEvents !== "function") return;
    if (typeof S.available === "function" && !S.available()) return;

    const batch = q.slice(0, BATCH).map((e) => ({
      n: e.n, p: e.p, t: e.t, anon: anonId(), platform: platform(), v: appVersion()
    }));
    try {
      await S.recordEvents(batch);
      write(read().slice(batch.length));
      if (read().length) schedule();
    } catch (e) { /* keep the queue and retry later */ }
  }

  window.addEventListener("online", () => flush());
  window.addEventListener("load", () => setTimeout(flush, 1500));
  setInterval(() => { if (read().length) flush(); }, 60000);

  window.INZIRA_METRICS = { track, flush, anonId };
})();
