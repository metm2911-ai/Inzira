# Ads and monetisation (AdMob + AdSense)

Status: **Android AdMob integrated in 1.4.0 with the owner's production Banner
and Rewarded ad units. Web AdSense code is integrated but disabled until the
owner supplies the AdSense publisher ID + slot IDs and configures Google CMP.
AdMob app approval and the UMP message are still owner actions.** Date:
2026-12-24.

## Business model implemented

| Learner | Ads | Paid content |
|---|---|---|
| Free | Banner on Home, Mocks, Stats, Results (Android/web where enabled); optional rewarded ad to unlock **one** locked mock attempt | Mock 01, free sample, free lessons/signs |
| Paid plan (day/week/month/quarter) | **None** | Full bank, all mocks, all lessons/signs |
| Active school seat | **None** | School-seat access |
| Any learner on exam, exam intro, paywall/pay, Irembo, auth/welcome, lessons, sign detail, settings | **None** | - |
| Offline | **None** (ads never block learning) | Offline learning works |

Entitlement is checked through `window.__inzira.adFree()` which returns
`entitlementActive()`. If entitlement is unknown, ads fail closed (not shown).
Ads are served by Google, not by Inzira; Inzira charges nothing extra for ads.

## Android (Google AdMob)

- **App ID:** `ca-app-pub-3427481903584171~8643313595` in
  `android/app/src/main/AndroidManifest.xml`
  (`com.google.android.gms.ads.APPLICATION_ID`).
- **SDK:** `com.google.android.gms:play-services-ads:25.6.0` and
  `com.google.android.ump:user-messaging-platform:4.0.0`.
- **Ad units:** `android/app/src/main/res/values/admob.xml`.
  - Production units created in AdMob and supplied by the owner on 2026-12-24
    (mapped in the order given: first Banner, second Rewarded):
    - Banner adaptive: `ca-app-pub-3427481903584171/1462652561`
    - Rewarded: `ca-app-pub-3427481903584171/5892852166`
  - These replaced Google's sample test IDs (`ca-app-pub-3940256099942544/...`);
    no test unit IDs remain in the build. If the owner's order was different
    (first Rewarded, second Banner), swap the two values in `admob.xml` and
    rebuild before release.
  - With production IDs the plugin status/log `testMode` is `false`. Do not
    click your own live ads or test real units on an emulator/own device
    outside AdMob's test-device setup - that creates invalid traffic. The
    prior emulator verification was done with Google test units.
- **Native bridge:** `rw.inzira.app.InziraAdsPlugin` (Capacitor plugin name
  `InziraAds`), registered in `MainActivity` before `super.onCreate`.
  - `initialize()` requests Google UMP consent info, loads/shows the consent
    form if required, then initializes MobileAds only if `canRequestAds()`.
  - `setAdEligible({ eligible, screen })` shows/hides the adaptive banner.
    The banner is an overlay on the Activity root, bottom-aligned above the
    system navigation bar; `bannerChanged` events report its height in CSS px.
    `ads.js` publishes `--iz-ad-h` and `body.iz-ad-visible`; `ads.css` lifts the
    fixed tab bar and adds bottom padding so content is never covered.
  - `showRewarded()` loads/shows a rewarded ad and resolves
    `{ rewarded, reason }`; preloaded after init and after dismissal.
  - `showPrivacyOptions()` opens the UMP privacy options form and returns the
    updated status. Settings shows "Ad privacy choices" only when UMP returns
    `PrivacyOptionsRequirementStatus.REQUIRED`.
  - Banner reloads respect a 20-second retry gap after a load failure; banner
    is paused/resumed with the Activity lifecycle and destroyed on plugin
    destroy. No banner request is made before consent allows it.
- **Manifest permission:** `com.google.android.gms.permission.AD_ID` and
  `android.permission.ACCESS_NETWORK_STATE`.
- **`app-ads.txt`:** `inzira/app-ads.txt` contains
  `google.com, pub-3427481903584171, DIRECT, f08c47fec0942fa0`. It must be
  served at the root of the Play developer website domain listed in Play
  Console (`https://menyamategeko.vercel.app/app-ads.txt` if that is the
  developer website).

### Rewarded ad behaviour

- On Android, a free learner who taps a locked mock exam sees the paywall with
  a second button: "Reba amatangazo make ufungure ikizamini kimwe" (RW) /
  "Watch a short ad to unlock one mock exam" (EN) / "Regarder une courte
  publicité pour débloquer un examen blanc" (FR).
- The button only appears when the plugin is ready, `canRequestAds` is true,
  the learner is online and the learner is on the free tier.
- If the learner earns the reward, a pass is stored locally in
  `inzira.adpass.v1` for 2 hours and the exam intro opens immediately.
- The pass is consumed when that exam attempt starts (`startExam`), so one ad
  equals one attempt. Quitting before starting leaves the pass usable; closing
  or retaking after starting requires another ad or a paid plan.
- If the ad fails, is dismissed early or is unavailable, no pass is granted and
  the learner stays on the paywall.

### UMP / consent configuration (owner action)

1. In AdMob → Privacy & messaging, create and publish the relevant message
   (GDPR/EEA/UK/Swiss message if targeting those regions; US states message if
   applicable; general privacy message otherwise).
2. Ensure the message is linked to the `rw.inzira.app` App ID.
3. AdMob approval status is currently "Requires review"; UMP may return
   `NOT_REQUIRED` until the account/app is approved.
4. Test with a test device (emulators are test devices by default in UMP
   >= 2.2.0); the privacy options entry point in Settings should appear when
   UMP says it is required.

## Web/PWA (Google AdSense)

- Code lives in `ads.js`, `ads.css` and `data/ads.config.js`.
- **Disabled by default**: `web.enabled: false`, empty `client` and slots.
- **Owner action to enable:**
  1. In AdSense, add site `menyamategeko.vercel.app` (or the custom domain used)
     and wait for approval.
  2. Create two **Display** ad units (responsive) for Home and Results.
  3. Put the AdSense publisher ID (`ca-pub-...`) in `web.client` and the two
     slot IDs in `web.slots.home` / `web.slots.result`.
  4. Configure Google's consent management (CMP / Privacy & messaging) in
     AdSense for EEA/UK/Swiss visitors.
  5. Set `web.enabled: true`, run the static tests, deploy and verify with
     AdSense's own diagnostics.
- Behaviour when enabled: only free-tier learners, only online, only on
  `home`/`result` (slots configured), never on exam/paywall/pay/Irembo/auth/
  welcome; an `<ins class="adsbygoogle">` block is appended at the end of
  `#view`; the script is loaded only on first eligible render.
- AdSense approval and CMP setup cannot be done from code; do not enable the
  config before those exist.

## Files

| File | Purpose |
|---|---|
| `Inzira-Android-App/android/app/src/main/java/rw/inzira/app/InziraAdsPlugin.java` | Native AdMob + UMP + banner + rewarded bridge |
| `Inzira-Android-App/android/app/src/main/res/values/admob.xml` | Banner + rewarded ad unit IDs (test IDs now) |
| `Inzira-Android-App/android/app/src/main/AndroidManifest.xml` | AdMob App ID + AD_ID permission |
| `Inzira-Android-App/android/app/build.gradle` | Play Services Ads + UMP dependencies; version 1.4.0 (14) |
| `www/ads.js`, `inzira/ads.js` | Shared ad eligibility, screen routing, rewarded flow, web AdSense slot injection |
| `www/ads.css`, `inzira/ads.css` | Banner/tabbar spacing + web slot layout |
| `www/data/ads.config.js`, `inzira/data/ads.config.js` | Ad config (web disabled; Android banner screens + rewarded flag) |
| `www/app.js`, `inzira/app.js` | Rewarded pass, paywall button, Settings privacy choices, render-time sync, `__inzira.adFree()` |
| `www/index.html`, `inzira/index.html` | Loads `ads.css`, config and `ads.js` |
| `www/sw.js` (`inzira-v87`), `inzira/sw.js` (`inzira-v89`) | Precaches ads assets; web cache bumped |
| `inzira/privacy/index.html` | Trilingual advertising disclosure + UMP choices + Google sharing |
| `inzira/app-ads.txt` | AdMob authorised sellers file |

## Privacy / Play compliance

- Public privacy notice updated (RW/EN/FR) on 2026-12-24: ads on free tier
  only; paid/school ad-free; Google may receive advertising ID (Android), IP,
  device/app info, approximate location from IP and ad interactions; UMP
  consent; Settings privacy choices; no ads in timed mock exams/payment/Irembo;
  Google added to sharing; previous "no advertising trackers" claim removed.
- Play Data safety draft updated in `docs/38-google-play-listing.md`:
  contains ads; advertising ID; advertising/marketing purpose; Google sharing;
  no sale of personal data.
- Play listing must tick **Contains ads**. The production ad unit IDs are now
  in the 1.4.0 build; confirm AdMob app approval and publish the UMP message
  before relying on ads in production.
- Ads are not shown to children-directed contexts differently than the general
  audience; app target audience remains 16+ (not under-16). Review Play Families
  policy only if the target audience changes.

## Verification (2026-12-24)

- **Android 1.4.0 (debug build, Google test ad units) on an API 34 Google APIs
  emulator:**
  - UMP consent flow initialised; since no Privacy & messaging message is
    configured yet, UMP logged a publisher-misconfiguration warning and
    returned `canRequestAds=true`; MobileAds initialised and the JS bridge
    reported `ready=true canRequestAds=true privacyOptionsRequired=false
    testMode=true`.
  - Banner loaded on Home and Mocks (reported height 64 CSS px); the tab bar
    moved above the banner and content scrolled clear of it.
  - No banner on Welcome, Paywall, Exam Intro or Exam screens (each
    `setAdEligible eligible=false`).
  - Paywall for a locked mock showed the rewarded button; the Google test
    rewarded ad played, reported `rewarded=true reason=earned`, and opened
    Mock 02 as "Byafunguwe" (unlocked). Starting the exam consumed the pass;
    after quitting, tapping Mock 02 again returned to the paywall, and the
    banner reappeared on Home.
  - `privacyOptionsRequired` was false, so the Settings privacy-options row
    was not shown; it will show once AdMob has a published message that
    requires the entry point.
- **Production-ID Android 1.4.0 artifacts (rebuilt 2026-12-24):**
  `Inzira-Android-App/dist/Inzira-1.4.0-debug.apk`,
  `Inzira-1.4.0-release.apk`, `Inzira-1.4.0-release.aab`. Release APK verifies
  with the same Inzira release certificate as 1.3.9 (SHA-256
  `1aa185c5…`), reports version 1.4.0 (versionCode 14), contains AdMob App ID
  `ca-app-pub-3427481903584171~8643313595`, Banner unit
  `ca-app-pub-3427481903584171/1462652561`, Rewarded unit
  `ca-app-pub-3427481903584171/5892852166`, and contains no
  `ca-app-pub-3940256099942544` test unit IDs. The artifacts were checked
  statically; the real units were not requested from the emulator to avoid
  invalid-traffic risk. The public `/download/` page still serves 1.3.9 (no
  ads) until the owner approves switching it to 1.4.0.
- **Web (headless Edge, local static server):**
  - Default config: zero requests to AdSense/ad networks, no ad slot, no
    script tag, no page errors.
  - Dummy enabled config (real ad network blocked): Home slot rendered with
    configured client/slot, removed on Mocks and Paywall and offline, removed
    when `adFree()` returned true, and restored for free tier.
  - Real AdSense IDs, domain approval and Google CMP are still owner actions.

## Open items

- [x] Owner: create AdMob Banner + Rewarded units; IDs placed in `admob.xml`
      (Banner `1462652561`, Rewarded `5892852166`, mapped in the order given).
- [x] Rebuild 1.4.0 AAB/APK with production IDs and verify no test IDs remain.
- [ ] Owner: complete AdMob app review/approval; publish the UMP Privacy &
      messaging message (the earlier emulator run logged "no forms configured").
- [ ] Confirm the supplied ID order: first Banner, second Rewarded. If swapped,
      exchange the two values in `admob.xml` and rebuild.
- [ ] Physical-device test of UMP form, banner above tab bar, rewarded unlock,
      paid/school ad-free state, offline behaviour and settings privacy options.
      Do not tap live ads; register the phone as an AdMob test device if
      clicking through the flow is needed.
- [ ] Decide when to publish 1.4.0 on `/download/` (currently still serves
      1.3.9 without ads).
- [ ] Owner: AdSense publisher ID + Home/Results display slot IDs; approve site
      and configure CMP; then enable `data/ads.config.js`.
