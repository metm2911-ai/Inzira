/* Static regression checks for the ads integration (AdMob + AdSense).
 * Run from the web repo root: node tools/test_ads.js
 * Android checks run when the sibling Inzira-Android-App folder is present.
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const ANDROID = path.resolve(ROOT, "..", "Inzira-Android-App");
let passed = 0;
let failed = 0;

function read(rel, base = ROOT) {
  return fs.readFileSync(path.join(base, rel), "utf8");
}
function check(name, cond) {
  if (cond) { passed++; return; }
  failed++;
  console.error("FAIL:", name);
}
function has(hay, needle, name) {
  check(name || `contains ${needle}`, hay.includes(needle));
}
function lacks(hay, needle, name) {
  check(name || `does not contain ${needle}`, !hay.includes(needle));
}

/* ------------------------------------------------------------ web files */
const webAds = read("ads.js");
const webCss = read("ads.css");
const webCfg = read("data/ads.config.js");
const webHtml = read("index.html");
const webSw = read("sw.js");
const webApp = read("app.js");

has(webHtml, 'href="ads.css"', "web index loads ads.css");
has(webHtml, 'src="data/ads.config.js"', "web index loads ads config");
has(webHtml, 'src="ads.js"', "web index loads ads.js");
has(webSw, '"ads.css"', "web SW precaches ads.css");
has(webSw, '"ads.js"', "web SW precaches ads.js");
has(webSw, '"data/ads.config.js"', "web SW precaches ads config");
has(webSw, 'const CACHE = "inzira-v111";', "web SW cache bumped to v110");

has(webCfg, "window.INZIRA_ADS_CONFIG", "web config global present");
check("web AdSense disabled by default", /web:\s*\{\s*enabled:\s*false/m.test(webCfg));
check("web client has owner AdSense publisher ID", /client:\s*"ca-pub-6633388352218563"/.test(webCfg));
check("web slots have owner Home and Results Display unit IDs", /home:\s*"4429037730"/.test(webCfg) && /result:\s*"9727622565"/.test(webCfg));
lacks(webCfg, "ca-pub-3427481903584171", "web config does not assume the AdMob publisher as AdSense client");

has(webAds, "window.INZIRA_ADS", "ads.js exposes public API");
has(webAds, "window.__inzira.adFree", "ads.js checks entitlement");
has(webAds, "plugin.initialize()", "native init calls UMP/MobileAds init");
has(webAds, "canRequestAds", "native gating on consent");
has(webAds, "plugin.showPrivacyOptions()", "privacy options bridge");
has(webAds, "function showRewarded(options)", "showRewarded accepts SSV options");
has(webAds, "plugin.showRewarded(callOpts)", "passes SSV options to native plugin");
has(webCfg, 'rewardApiBase: "https://menyamategeko.vercel.app"', "config points rewarded API at production");
has(webAds, "pagead2.googlesyndication.com/pagead/js/adsbygoogle.js", "AdSense script URL");
has(webAds, 'screen === "exam"', "web blocks exam screen");
has(webAds, 'screen === "paywall"', "web blocks paywall");
has(webAds, 'screen === "pay"', "web blocks pay screen");
has(webAds, 'screen === "irembo"', "web blocks Irembo");
lacks(webAds, "ca-pub-3427481903584171", "web ads code contains no hard-coded publisher ID");

check("ads.css reserves banner height variable", webCss.includes("--iz-ad-h"));
check("ads.css lifts tab bar", /body\.iz-ad-visible \.tabbar\s*\{\s*bottom:\s*var\(--iz-ad-h\)/.test(webCss));
check("ads.css protects result focus layout", webCss.includes("body.iz-ad-visible.focus-mode #view[data-screen=\"result\"]"));
has(webApp, "adFree() { return entitlementActive(); }", "web app exposes entitlement to ads");
has(webApp, "window.INZIRA_ADS.sync()", "web app syncs ads on render/paywall");
has(webApp, "startRewardedMock", "web app includes rewarded flow (native-only at runtime)");
has(webApp, "function accessPending()", "web app detects active plan with premium not loaded");
has(webApp, 'if (accessPending()) { retryPremiumAccess(n); return; }', "web app never sends an active plan to paywall while content loads");
has(webApp, 'data-act="retry-premium"', "web app offers retry for premium content loading");
has(webApp, 'AD_UNLOCK_KEY = "inzira.adunlock.v1"', "server-verified ad unlock key present");
has(webApp, 'localStorage.removeItem("inzira.adpass.v1")', "legacy local rewarded pass removed");
lacks(webApp, "grantAdPass(", "web app has no local ad pass grant");
has(webApp, 'api/mock-reward', "web app calls mock-reward API");
has(webApp, 'showRewarded({ userId: device, customData: nonce })', "web app sends SSV userId + customData");
has(webApp, 'adUnlockActive(n)) return []', "web app blocks locked mock fallback to free bank");
has(webApp, 'if (!isFull() && n > FREE_MOCKS) consumeAdUnlock(n);', "web app consumes unlock on attempt start");
lacks(webApp, "adRewardBtn: undefined", "web app has rewarded strings");

/* i18n keys in all three languages */
for (const key of ["adRewardBtn", "adRewardLoading", "adRewardFail", "adRewardDone", "adRewardPending", "adRewardUnverified", "adPrivacyOptions", "adPrivacySub"]) {
  const re = new RegExp(`\\b${key}:\\s*"[^"]+"`, "g");
  const count = (webApp.match(re) || []).length;
  check(`web app i18n ${key} present in RW/EN/FR (found ${count})`, count === 3);
}

/* --------------------------------------------------------- privacy page */
const privacy = read("privacy/index.html");
has(privacy, "Amatangazo ku rwego rw'ubuntu", "privacy RW ad section");
has(privacy, "Advertising on the free tier", "privacy EN ad section");
has(privacy, "Publicités pour l'offre gratuite", "privacy FR ad section");
has(privacy, "Google AdMob", "privacy mentions AdMob");
has(privacy, "Google AdSense", "privacy mentions AdSense");
has(privacy, "UMP", "privacy mentions UMP consent");
check("privacy mentions paid/school learners ad-free (EN)", /Paid and school-seat learners do not see ads/.test(privacy));
check("privacy mentions paid/school learners ad-free (RW)", /Abishyuye n'abiga bari mu mwanya w'ishuri ntibabona amatangazo/.test(privacy));
check("privacy mentions paid/school learners ad-free (FR)", /Les apprenants payants et ceux qui occupent une place d'école ne voient pas de publicités/.test(privacy));
lacks(privacy, "We do not use advertising trackers", "old EN no-ad-tracker claim removed");
lacks(privacy, "Ntitukoresha ibikoresho by'amatangazo", "old RW no-ad-tracker claim removed");
lacks(privacy, "Nous n'utilisons pas de traceurs publicitaires", "old FR no-ad-tracker claim removed");

const appAds = read("app-ads.txt");
check("app-ads.txt exact publisher line", appAds.trim() === "google.com, pub-3427481903584171, DIRECT, f08c47fec0942fa0");
const webAdsTxt = read("ads.txt");
check("ads.txt exact AdSense publisher line", webAdsTxt.trim() === "google.com, pub-6633388352218563, DIRECT, f08c47fec0942fa0");

/* ------------------------------------------------------------- docs */
const playDoc = read("docs/38-google-play-listing.md");
has(playDoc, "Contains ads", "Play doc declares Contains ads");
lacks(playDoc, "no\n  advertising/tracking", "Play doc old no-advertising claim removed");
lacks(playDoc, "Ads: **No**", "Play doc no longer says Ads: No");
has(playDoc, "advertising ID", "Play doc mentions advertising ID");
has(playDoc, "admob.xml", "Play doc points to admob.xml");

const privacyDoc = read("docs/37-privacy-faq-copy.md");
has(privacyDoc, "explicit advertising section", "privacy doc has ads update log");
has(privacyDoc, "AdMob", "privacy doc mentions AdMob");

/* ------------------------------------------------------------ Android */
if (fs.existsSync(ANDROID)) {
  const manifest = read("android/app/src/main/AndroidManifest.xml", ANDROID);
  has(manifest, "ca-app-pub-3427481903584171~8643313595", "manifest has owner AdMob App ID");
  has(manifest, "com.google.android.gms.ads.APPLICATION_ID", "manifest AdMob meta-data name");
  has(manifest, "com.google.android.gms.permission.AD_ID", "manifest AD_ID permission");

  const admob = read("android/app/src/main/res/values/admob.xml", ANDROID);
  const bannerId = (admob.match(/name="admob_banner_unit_id"[^>]*>([^<]+)</) || [])[1];
  const rewardedId = (admob.match(/name="admob_rewarded_unit_id"[^>]*>([^<]+)</) || [])[1];
  check("banner uses owner's Banner unit ID (first ID supplied)", (bannerId || "").trim() === "ca-app-pub-3427481903584171/1462652561");
  check("rewarded uses owner's Rewarded unit ID (second ID supplied)", (rewardedId || "").trim() === "ca-app-pub-3427481903584171/5892852166");
  check("no Google test ad unit IDs remain", !admob.includes("ca-app-pub-3940256099942544"));

  const gradle = read("android/app/build.gradle", ANDROID);
  has(gradle, "versionCode 31", "Android versionCode 31");
  has(gradle, 'versionName "1.4.17"', "Android versionName 1.4.17");
  has(gradle, "com.google.android.gms:play-services-ads:25.6.0", "Play Services Ads dependency");
  has(gradle, "com.google.android.ump:user-messaging-platform:4.0.0", "UMP dependency");

  const main = read("android/app/src/main/java/rw/inzira/app/MainActivity.java", ANDROID);
  has(main, "registerPlugin(InziraAdsPlugin.class);", "MainActivity registers ad plugin");
  check("registerPlugin called before super.onCreate", main.indexOf("registerPlugin(InziraAdsPlugin.class)") < main.indexOf("super.onCreate(savedInstanceState)"));

  const plugin = read("android/app/src/main/java/rw/inzira/app/InziraAdsPlugin.java", ANDROID);
  has(plugin, '@CapacitorPlugin(name = "InziraAds")', "plugin name InziraAds");
  has(plugin, "getConsentInformation", "plugin gets UMP consent info");
  has(plugin, "requestConsentInfoUpdate", "plugin requests consent update");
  has(plugin, "loadAndShowConsentFormIfRequired", "plugin shows consent form if required");
  has(plugin, "consentInformation.canRequestAds()", "plugin gates on canRequestAds");
  has(plugin, "showPrivacyOptionsForm", "plugin shows privacy options form");
  has(plugin, "MobileAds.initialize", "plugin initializes MobileAds");
  has(plugin, "getCurrentOrientationAnchoredAdaptiveBannerAdSize", "adaptive banner");
  has(plugin, "RewardedAd.load", "rewarded load");
  has(plugin, "onUserEarnedReward", "reward callback");
  has(plugin, "ServerSideVerificationOptions", "rewarded SSV options supported");
  has(plugin, 'call.getString("userId")', "plugin reads SSV userId");
  has(plugin, 'call.getString("customData")', "plugin reads SSV customData");
  has(plugin, "setServerSideVerificationOptions", "plugin binds SSV options to rewarded ad");
  has(plugin, "setCustomData", "plugin sets SSV customData");
  has(plugin, "setUserId", "plugin sets SSV userId");
  has(plugin, "notifyListeners(\"bannerChanged\"", "banner height event");
  has(plugin, "setAdEligible", "setAdEligible method");
  has(plugin, "showRewarded", "showRewarded method");
  has(plugin, "showPrivacyOptions", "showPrivacyOptions method");

  const wwwHtml = read("www/index.html", ANDROID);
  has(wwwHtml, 'href="ads.css"', "Android www index loads ads.css");
  has(wwwHtml, 'src="data/ads.config.js"', "Android www index loads ads config");
  has(wwwHtml, 'src="ads.js"', "Android www index loads ads.js");
  const wwwCfg = read("www/data/ads.config.js", ANDROID);
  check("Android www web AdSense disabled", /web:\s*\{\s*enabled:\s*false/m.test(wwwCfg));
  const wwwSw = read("www/sw.js", ANDROID);
  has(wwwSw, 'const CACHE = "inzira-v111";', "Android www SW cache bumped to v111");
  has(wwwSw, '"ads.js"', "Android www SW precaches ads.js");
  const wwwApp = read("www/app.js", ANDROID);
  has(wwwApp, "adFree() { return entitlementActive(); }", "Android app exposes entitlement to ads");
  has(wwwApp, "startRewardedMock", "Android app has rewarded flow");
  has(wwwApp, 'AD_UNLOCK_KEY = "inzira.adunlock.v1"', "Android app uses server-verified ad unlock");
  has(wwwApp, 'localStorage.removeItem("inzira.adpass.v1")', "Android app removes legacy local pass");
  lacks(wwwApp, "grantAdPass(", "Android app has no local ad pass grant");
  has(wwwApp, 'api/mock-reward', "Android app calls mock-reward API");
  has(wwwApp, 'showRewarded({ userId: device, customData: nonce })', "Android app sends SSV userId + customData");
  has(wwwApp, 'adUnlockActive(n)) return []', "Android app blocks locked mock fallback to free bank");
  has(wwwApp, 'if (!isFull() && n > FREE_MOCKS) consumeAdUnlock(n);', "Android app consumes unlock on attempt start");
  has(wwwApp, "function accessPending()", "Android app detects active plan with premium not loaded");
  has(wwwApp, 'if (accessPending()) { retryPremiumAccess(n); return; }', "Android app never sends an active plan to paywall while content loads");
  has(wwwApp, 'data-act="retry-premium"', "Android app offers retry for premium content loading");
  for (const key of ["adRewardBtn", "adRewardLoading", "adRewardFail", "adRewardDone", "adRewardPending", "adRewardUnverified", "adPrivacyOptions", "adPrivacySub"]) {
    const re = new RegExp(`\\b${key}:\\s*"[^"]+"`, "g");
    const count = (wwwApp.match(re) || []).length;
    check(`Android app i18n ${key} present in RW/EN/FR (found ${count})`, count === 3);
  }
} else {
  console.warn("SKIP Android checks: sibling Inzira-Android-App folder not found");
}

if (failed) {
  console.error(`\nAds checks: ${passed} passed, ${failed} failed`);
  process.exit(1);
}
console.log(`Ads checks: ${passed} passed, ${failed} failed`);
