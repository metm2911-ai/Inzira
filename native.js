/* ============================================================================
   Inzira — native shell layer (Capacitor)
   Adds the things that make a wrapped app feel like a real Android app:
   haptics, hardware back button, status bar theming, splash handling,
   an offline banner, animated numbers and a share action. Everything is
   defensive: if a plugin is missing (e.g. in a browser) it silently no-ops.
   ============================================================================ */
(function () {
  "use strict";

  var Cap = window.Capacitor;
  var isNative = !!(Cap && typeof Cap.isNativePlatform === "function" && Cap.isNativePlatform());
  var P = (Cap && Cap.Plugins) || {};
  var root = document.documentElement;

  try { root.classList.toggle("native", isNative); } catch (e) {}

  // Low-end device heuristic: fewer cores or little RAM → lighter effects.
  try {
    var cores = navigator.hardwareConcurrency || 8;
    var mem = navigator.deviceMemory || 8;
    if (cores <= 4 || mem <= 4) root.classList.add("perf-low");
  } catch (e) {}

  function safe(fn) { return function () { try { return fn.apply(null, arguments); } catch (e) {} }; }

  /* ------------------------------------------------------------- haptics */
  function haptic(kind) {
    if (!isNative || !P.Haptics) return;
    try {
      if (kind === "success") return P.Haptics.notification({ type: "SUCCESS" });
      if (kind === "error") return P.Haptics.notification({ type: "ERROR" });
      if (kind === "medium") return P.Haptics.impact({ style: "MEDIUM" });
      return P.Haptics.impact({ style: "LIGHT" });
    } catch (e) {}
  }
  window.__inziraHaptic = haptic;

  /* ------------------------------------------------------ status bar */
  function prefersDark() {
    var t = root.getAttribute("data-theme") || "auto";
    if (t === "dark") return true;
    if (t === "light") return false;
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function applyStatusBar() {
    if (!isNative || !P.StatusBar) return;
    try { P.StatusBar.setOverlaysWebView({ overlay: true }); } catch (e) {}
    try { P.StatusBar.setStyle({ style: prefersDark() ? "LIGHT" : "DARK" }); } catch (e) {}
  }
  applyStatusBar();
  // Re-apply whenever the theme attribute changes (auto/light/dark switch).
  try {
    new MutationObserver(applyStatusBar).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  } catch (e) {}

  /* -------------------------------------------------------------- splash */
  function hideSplash() { if (isNative && P.SplashScreen) { try { P.SplashScreen.hide(); } catch (e) {} } }
  if (document.readyState === "complete") setTimeout(hideSplash, 350);
  else window.addEventListener("load", function () { setTimeout(hideSplash, 350); });

  /* --------------------------------------------------------------- ripple */
  var RIPPLE_SEL = ".btn,.option,.tab,.quick,.topic,.sign-card,.mock-card,.lesson-item,.next-card,.pay-cta,.icon-btn,.chip,.seg button,.side-item";
  document.addEventListener("pointerdown", function (ev) {
    var el = ev.target && ev.target.closest && ev.target.closest(RIPPLE_SEL);
    if (!el) return;
    try {
      var rect = el.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var span = document.createElement("span");
      span.className = "ripple";
      span.style.width = span.style.height = size + "px";
      span.style.left = (ev.clientX - rect.left - size / 2) + "px";
      span.style.top = (ev.clientY - rect.top - size / 2) + "px";
      el.appendChild(span);
      setTimeout(function () { if (span.parentNode) span.parentNode.removeChild(span); }, 650);
    } catch (e) {}
  }, { capture: true, passive: true });

  /* --------------------------------------------------- tap haptics */
  document.addEventListener("click", function (ev) {
    if (!isNative) return;
    var t = ev.target;
    if (!t || !t.closest) return;
    if (t.closest(".option")) { haptic("light"); return; }
    if (t.closest("[data-act='next-q'],[data-act='next-practice'],[data-act='begin-exam'],[data-act='submit-exam'],[data-act='auth-submit'],[data-act='save-profile']")) { haptic("medium"); return; }
    if (t.closest(".tab,.side-item,.quick,.topic,.sign-card,.lesson-item,.mock-card,.next-card,.pay-cta")) { haptic("light"); return; }
  }, { passive: true });

  /* ------------------------------------------------- hardware back button */
  function goBack() {
    try {
      if (window.__inzira && typeof window.__inzira.back === "function") return window.__inzira.back();
    } catch (e) {}
    return false;
  }
  if (isNative && P.App && P.App.addListener) {
    P.App.addListener("backButton", function () {
      var handled = goBack();
      if (!handled && P.App.exitApp) { try { P.App.exitApp(); } catch (e) {} }
    });
  }

  /* ------------------------------------------- Google OAuth deep-link return */
  function handleOAuthUrl(url) {
    if (!url || !window.INZIRA_AUTH || typeof window.INZIRA_AUTH.consumeOAuth !== "function") return;
    var s = String(url);
    if (s.indexOf("code=") < 0 && s.indexOf("error=") < 0) return;
    window.INZIRA_AUTH.consumeOAuth(s).then(function (r) {
      if (!r) return;
      if (r.ok && P.Browser && P.Browser.close) { try { P.Browser.close(); } catch (e) {} }
      try {
        if (window.__inzira && typeof window.__inzira.oauthResult === "function") window.__inzira.oauthResult(r);
      } catch (e) {}
    }).catch(function () {});
  }
  if (isNative && P.App) {
    if (P.App.addListener) {
      P.App.addListener("appUrlOpen", function (ev) { handleOAuthUrl(ev && ev.url); });
    }
    if (P.App.getLaunchUrl) {
      P.App.getLaunchUrl().then(function (ev) { if (ev && ev.url) handleOAuthUrl(ev.url); }).catch(function () {});
    }
  }

  /* ------------------------------------------------------- offline banner */
  function makeBanner() {
    var el = document.getElementById("iz-offline");
    if (!el) {
      el = document.createElement("div");
      el.id = "iz-offline";
      el.hidden = true;
      el.innerHTML = '<span aria-hidden="true">⚡</span><span>Offline — your learning still works</span>';
      document.body.appendChild(el);
    }
    return el;
  }
  function setOffline(offline) {
    if (!isNative) return;
    var el = makeBanner();
    el.hidden = !offline;
  }
  if (isNative && P.Network && P.Network.addListener) {
    try {
      P.Network.getStatus().then(function (s) { setOffline(!(s && s.connected)); }).catch(function () {});
      P.Network.addListener("networkStatusChange", function (s) { setOffline(!(s && s.connected)); });
    } catch (e) {}
  }

  /* -------------------------------------------------------- count-up fx */
  function animateNumber(el) {
    if (!el || el.dataset.izCounted === "1") return;
    var text = (el.textContent || "").trim();
    var m = text.match(/(\d+)/);
    if (!m) return;
    var target = parseInt(m[1], 10);
    if (!target) return;
    el.dataset.izCounted = "1";
    var suffix = text.slice(m.index + m[1].length);
    var prefix = text.slice(0, m.index);
    var start = null, dur = 800;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------- share */
  var SHARE_I18N = {
    rw: {
      btn: "Sangiza amanota",
      intro: "Nitegura ikizamini cya provisoire mu Rwanda nkoresheje Inzira 🚗",
      scored: "Nabonye {s} ku kizamini cy'imyitozo cya Inzira 🚗. Gerageza nawe:",
      dialog: "Sangiza Inzira"
    },
    en: {
      btn: "Share my score",
      intro: "I'm preparing for Rwanda's driving theory exam with Inzira 🚗",
      scored: "I scored {s} on an Inzira mock exam 🚗. Try it:",
      dialog: "Share Inzira"
    },
    fr: {
      btn: "Partager mon score",
      intro: "Je prépare l'examen théorique du permis de conduire provisoire au Rwanda avec Inzira 🚗",
      scored: "J'ai obtenu {s} à un examen blanc Inzira 🚗. Essayez :",
      dialog: "Partager Inzira"
    }
  };
  function shareLang() {
    try {
      var l = String(JSON.parse(localStorage.getItem("inzira.v1") || "{}").lang || "rw").slice(0, 2);
      return SHARE_I18N[l] ? l : "rw";
    } catch (e) { return "rw"; }
  }
  function shareResult() {
    var L = SHARE_I18N[shareLang()];
    var score = document.querySelector(".result-score");
    var grade = document.querySelector(".score-hero .grade strong");
    var text = L.intro;
    if (score) {
      var num = ((score.querySelector(".rs-num") || {}).textContent || "").trim();
      var tot = ((score.querySelector(".rs-total") || {}).textContent || "").trim();
      if (num) text = L.scored.replace("{s}", num + tot);
    } else if (grade) {
      text = L.scored.replace("{s}", grade.textContent.trim());
    }
    var url = "https://menyamategeko.vercel.app";
    if (isNative && P.Share) {
      try { P.Share.share({ title: "Inzira", text: text, url: url, dialogTitle: L.dialog }); return; } catch (e) {}
    }
    if (navigator.share) { try { navigator.share({ title: "Inzira", text: text, url: url }); } catch (e) {} }
  }

  /* ------------------------------------------------- export/save files */
  // Blob downloads (receipts, certificates, CSV exports) do not work in an
  // Android WebView. When running natively we write the file to the app cache
  // and open the system share sheet, so the learner can save or send it.
  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var res = String(reader.result || "");
        var comma = res.indexOf(",");
        resolve(comma >= 0 ? res.slice(comma + 1) : res);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  window.__inziraSaveBlob = function (blob, name) {
    if (!isNative || !P.Filesystem || !P.Share) return Promise.resolve(false);
    return blobToBase64(blob)
      .then(function (b64) {
        return P.Filesystem.writeFile({ path: name, data: b64, directory: "CACHE", recursive: true });
      })
      .then(function (res) {
        var opts = { title: name, dialogTitle: name };
        if (res && res.uri) opts.files = [res.uri];
        return P.Share.share(opts).then(function () { return true; });
      })
      .catch(function () { return false; });
  };

  // Catch blob downloads generically. app.js uses <a download> with blob: URLs
  // for receipts, certificates and CSV exports; a WebView cannot save those,
  // so intercept the click and hand the file to the share sheet instead.
  document.addEventListener("click", function (ev) {
    var el = ev.target;
    while (el && el !== document && !(el.tagName === "A" && el.hasAttribute("download"))) el = el.parentNode;
    if (!el || el === document) return;
    var href = el.getAttribute("href") || "";
    if (href.indexOf("blob:") !== 0) return;
    if (!isNative || !P.Filesystem || !P.Share) return;
    ev.preventDefault();
    var name = el.getAttribute("download") || "inzira-file";
    fetch(href)
      .then(function (r) { return r.blob(); })
      .then(function (b) { return window.__inziraSaveBlob(b, name); })
      .catch(function () {});
  }, true);

  function injectResultShare() {
    var view = document.getElementById("view");
    if (!view || view.dataset.screen !== "result") return;
    var hero = view.querySelector(".result-hero") || view.querySelector(".score-hero");
    if (!hero || hero.parentNode.querySelector(".iz-share-row")) return;
    var row = document.createElement("div");
    row.className = "iz-share-row";
    var btn = document.createElement("button");
    btn.className = "btn btn-soft";
    btn.type = "button";
    btn.textContent = SHARE_I18N[shareLang()].btn;
    btn.addEventListener("click", shareResult);
    row.appendChild(btn);
    hero.parentNode.insertBefore(row, hero.nextSibling);
  }

  /* ------------------------------------------------------- enhance pass */
  function enhance() {
    try { injectResultShare(); } catch (e) {}
    try {
      var g = document.querySelector(".score-hero .grade strong");
      if (g) animateNumber(g);
      var r = document.querySelector(".ring .val strong");
      if (r) animateNumber(r);
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      var view = document.getElementById("view");
      if (view) {
        try { new MutationObserver(enhance).observe(view, { childList: true }); } catch (e) {}
      }
      enhance();
    });
  } else {
    var view = document.getElementById("view");
    if (view) { try { new MutationObserver(enhance).observe(view, { childList: true }); } catch (e) {} }
    enhance();
  }
})();
