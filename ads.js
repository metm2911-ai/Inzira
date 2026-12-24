/* ============================================================================
   Inzira - advertising layer
   - Android app: Google AdMob through the native "InziraAds" Capacitor plugin
     (adaptive banner + optional rewarded ad to unlock one mock attempt).
   - Web/PWA: Google AdSense slots, opt-in through data/ads.config.js.
   Rules enforced here and in app.js:
     * only free-tier learners see ads; paid and school-seat learners never do;
     * never during a timed exam, on lessons, payment, Irembo or auth screens;
     * never offline;
     * no ad request is made before Google UMP consent allows it (Android).
   ========================================================================== */
(function () {
  "use strict";

  var config = window.INZIRA_ADS_CONFIG || {};
  var webCfg = config.web || {};
  var androidCfg = config.android || {};
  var Cap = window.Capacitor;
  var isNative = !!(Cap && typeof Cap.isNativePlatform === "function" && Cap.isNativePlatform());
  var plugin = isNative && Cap && Cap.Plugins ? Cap.Plugins.InziraAds : null;

  var ANDROID_BANNER_SCREENS = Array.isArray(androidCfg.bannerScreens)
    ? androidCfg.bannerScreens
    : ["home", "mocks", "stats", "result"];
  var REWARDED_ENABLED = androidCfg.rewarded !== false;

  var initStarted = false;
  var initPromise = null;
  var ready = false;
  var canRequestAds = false;
  var privacyRequired = false;
  var lastNativeKey = "";
  var online = typeof navigator.onLine === "boolean" ? navigator.onLine : true;
  var webScriptRequested = false;

  function screenName() {
    try {
      if (window.__inzira && window.__inzira.screen) return String(window.__inzira.screen);
    } catch (e) {}
    var v = document.getElementById("view");
    return (v && v.dataset && v.dataset.screen) || "";
  }

  function isFreeUser() {
    try {
      return !!(window.__inzira && typeof window.__inzira.adFree === "function" && !window.__inzira.adFree());
    } catch (e) { return false; }
  }

  /* ---------------------------------------------- native (Android AdMob) */

  function setBannerLayout(visible, height) {
    var h = Math.max(0, Number(height) || 0);
    var on = !!(visible && h > 0);
    try {
      document.documentElement.style.setProperty("--iz-ad-h", on ? h + "px" : "0px");
      document.body.classList.toggle("iz-ad-visible", on);
    } catch (e) {}
  }

  function status() {
    return {
      native: isNative,
      ready: ready,
      canRequestAds: canRequestAds,
      privacyOptionsRequired: privacyRequired,
      rewardedAvailable: rewardedAvailable(),
      webEnabled: webEnabled()
    };
  }

  function applyStatus(st) {
    if (!st) return;
    var wasReady = ready;
    ready = !!st.ready;
    canRequestAds = !!st.canRequestAds;
    privacyRequired = !!st.privacyOptionsRequired;
    if (typeof st.bannerVisible === "boolean") {
      setBannerLayout(st.bannerVisible, st.bannerVisible ? st.bannerHeight : 0);
    }
    if (wasReady !== ready) {
      try { console.info("[InziraAds] ready=" + ready + " canRequestAds=" + canRequestAds + " privacyOptionsRequired=" + privacyRequired); } catch (e) {}
      try { window.dispatchEvent(new CustomEvent("inzira:ads-state", { detail: status() })); } catch (e) {}
    }
  }

  function onBannerChanged(ev) {
    if (!ev) return;
    try { console.info("[InziraAds] banner visible=" + !!ev.visible + " height=" + (Number(ev.height) || 0)); } catch (e) {}
    setBannerLayout(!!ev.visible, ev.height);
  }

  function ensureInit() {
    if (!plugin) return Promise.resolve(false);
    if (initPromise) return initPromise;
    initPromise = Promise.resolve()
      .then(function () {
        // Register listeners without awaiting them: on native the keep-alive
        // listener call does not resolve like a normal request. Awaiting it
        // here would block initialize() forever.
        if (typeof plugin.addListener === "function") {
          try {
            var bl = plugin.addListener("bannerChanged", onBannerChanged);
            if (bl && typeof bl.catch === "function") bl.catch(function () {});
          } catch (e) {}
          try {
            var sl = plugin.addListener("adsStateChanged", function (s) { applyStatus(s); });
            if (sl && typeof sl.catch === "function") sl.catch(function () {});
          } catch (e) {}
        }
        return plugin.initialize();
      })
      .then(function (st) {
        applyStatus(st);
        return true;
      })
      .catch(function (err) {
        try { console.info("[InziraAds] init error: " + (err && err.message ? err.message : String(err))); } catch (e) {}
        ready = false;
        canRequestAds = false;
        initPromise = null;
        return false;
      });
    return initPromise;
  }

  function syncNative() {
    if (!plugin) return;
    if (!initStarted) return;
    if (!initPromise) {
      ensureInit().then(function (ok) { if (ok) { lastNativeKey = ""; sync(); } });
    }
    var screen = screenName();
    var allowed = ANDROID_BANNER_SCREENS.indexOf(screen) >= 0;
    var eligible = allowed && isFreeUser() && online;
    var key = (eligible ? "1" : "0") + "|" + screen + "|" + (ready ? "1" : "0") + "|" + (canRequestAds ? "1" : "0");
    if (key === lastNativeKey) return;
    lastNativeKey = key;
    if (!ready) return; // ensureInit() calls sync() again once it resolves
    try {
      plugin.setAdEligible({ eligible: eligible, screen: screen }).then(function (st) {
        applyStatus(st);
      }).catch(function () {});
    } catch (e) {}
  }

  /* -------------------------------------------------- web (AdSense) */

  function webSlot(screen) {
    var slots = webCfg.slots || {};
    var slot = slots[screen];
    return typeof slot === "string" && slot ? slot : "";
  }

  function webEnabled() {
    return webCfg.enabled === true &&
      typeof webCfg.client === "string" &&
      webCfg.client.indexOf("ca-pub-") === 0 &&
      webCfg.client.length > 10;
  }

  function removeWebAd() {
    var el = document.getElementById("iz-web-ad");
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function loadAdSenseScript(client) {
    if (webScriptRequested || document.getElementById("iz-adsense-script")) return;
    webScriptRequested = true;
    var s = document.createElement("script");
    s.id = "iz-adsense-script";
    s.async = true;
    s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(client);
    s.onerror = function () { webScriptRequested = false; };
    document.head.appendChild(s);
  }

  function syncWeb() {
    var screen = screenName();
    var slot = webSlot(screen);
    var blocked = screen === "exam" || screen === "paywall" || screen === "pay" ||
      screen === "exam-intro" || screen === "irembo" || screen === "account" || screen === "welcome";
    var allowed = webEnabled() && !!slot && online && isFreeUser() && !blocked;
    if (!allowed) {
      removeWebAd();
      return;
    }
    var client = webCfg.client;
    loadAdSenseScript(client);

    var host = document.getElementById("view");
    if (!host) return;
    var existing = document.getElementById("iz-web-ad");
    if (existing && existing.dataset.slot === slot && existing.dataset.screen === screen && existing.dataset.client === client) return;
    removeWebAd();

    var wrap = document.createElement("div");
    wrap.id = "iz-web-ad";
    wrap.className = "iz-web-ad";
    wrap.dataset.slot = slot;
    wrap.dataset.screen = screen;
    wrap.dataset.client = client;

    var ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.setAttribute("data-ad-client", client);
    ins.setAttribute("data-ad-slot", slot);
    ins.setAttribute("data-ad-format", "auto");
    ins.setAttribute("data-full-width-responsive", "true");
    wrap.appendChild(ins);
    host.appendChild(wrap);

    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      wrap.dataset.pushed = "1";
    } catch (e) {}
  }

  /* ----------------------------------------------------------- public */

  function sync() {
    if (isNative) syncNative();
    else syncWeb();
  }

  function rewardedAvailable() {
    if (!isNative || !plugin || !REWARDED_ENABLED) return false;
    if (!online || !ready || !canRequestAds) return false;
    return isFreeUser();
  }

  function showRewarded(options) {
    if (!isNative || !plugin) return Promise.resolve({ rewarded: false, reason: "unsupported" });
    if (!REWARDED_ENABLED || !isFreeUser()) return Promise.resolve({ rewarded: false, reason: "not_eligible" });
    if (!online) return Promise.resolve({ rewarded: false, reason: "offline" });
    var opts = options && typeof options === "object" ? options : {};
    var callOpts = {};
    if (typeof opts.userId === "string" && opts.userId) callOpts.userId = opts.userId;
    if (typeof opts.customData === "string" && opts.customData) callOpts.customData = opts.customData;
    return ensureInit().then(function () {
      if (!ready || !canRequestAds) return { rewarded: false, reason: "unavailable" };
      return plugin.showRewarded(callOpts);
    }).then(function (res) {
      try { console.info("[InziraAds] rewarded=" + !!(res && res.rewarded) + " reason=" + ((res && res.reason) || "")); } catch (e) {}
      return res;
    }).catch(function () {
      try { console.info("[InziraAds] rewarded=false reason=error"); } catch (e) {}
      return { rewarded: false, reason: "error" };
    });
  }

  function showPrivacyOptions() {
    if (!isNative || !plugin) return Promise.resolve(false);
    return ensureInit().then(function () {
      return plugin.showPrivacyOptions();
    }).then(function (st) {
      applyStatus(st);
      lastNativeKey = "";
      sync();
      return true;
    }).catch(function () { return false; });
  }

  window.INZIRA_ADS = {
    sync: sync,
    rewardedAvailable: rewardedAvailable,
    showRewarded: showRewarded,
    showPrivacyOptions: showPrivacyOptions,
    privacyOptionsRequired: function () { return !!privacyRequired; },
    status: status,
    isNative: isNative
  };

  window.addEventListener("online", function () { online = true; lastNativeKey = ""; sync(); });
  window.addEventListener("offline", function () { online = false; lastNativeKey = ""; sync(); });
  window.addEventListener("inzira:screen", sync);

  if (isNative && plugin) {
    // Let the shell paint first, then ask Google UMP for consent and prepare ads.
    setTimeout(function () {
      initStarted = true;
      ensureInit().then(function (ok) { if (ok) { lastNativeKey = ""; sync(); } });
    }, 800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { setTimeout(sync, 0); });
  } else {
    setTimeout(sync, 0);
  }
})();
