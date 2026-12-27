# Ads and monetisation (AdMob + AdSense)

Status: **Android AdMob integrated; Phase 12 server-side reward verification
(SSV) is implemented in Android 1.4.3 (versionCode 17). Web AdSense code is
integrated with the owner's AdSense publisher ID (`pub-6633388352218563`)
with Home/Results Display unit slot IDs wired, but still disabled until
AdSense approves the site and Google CMP is published. Owner actions still open: add the SSV
callback URL in AdMob, complete AdMob app approval and publish the UMP message.**
Date: 2026-12-24.

## Business model implemented

| Learner | Ads | Paid content |
|---|---|---|
| Free | Banner on Home, Mocks, Stats, Results (Android/web where enabled); optional rewarded ad (online only) to unlock **one attempt at one chosen locked mock** after AdMob SSV | Mock 01, free sample, free lessons/signs |
| Paid plan (day/week/month/quarter) | **None** | Full bank, all mocks, all lessons/signs |
| Active school seat | **None** | School-seat access |
| Active referral trial (banked 40-min pass) | **None** (ad-free like paid) | Full bank, all mocks, all lessons/signs for the trial window only |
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
    no test unit IDs remain in app resources. (The Mobile Ads SDK itself may
    keep its internal test constants in DEX, but no test ad unit is requested.)
    If the owner's order was different (first Rewarded, second Banner), swap
    the two values in `admob.xml` and rebuild before release.
  - With production IDs the plugin status/log `testMode` is `false`. Do not
    click your own live ads or test real units on an emulator/own device
    outside AdMob's test-device setup - that creates invalid traffic.
- **Native bridge:** `rw.inzira.app.InziraAdsPlugin` (Capacitor plugin name
  `InziraAds`), registered in `MainActivity` before `super.onCreate`.
  - `initialize()` requests Google UMP consent info, loads/shows the consent
    form if required, then initializes MobileAds only if `canRequestAds()`.
  - `setAdEligible({ eligible, screen })` shows/hides the adaptive banner.
    The banner is an overlay on the Activity root, bottom-aligned above the
    system navigation bar; `bannerChanged` events report its height in CSS px.
    `ads.js` publishes `--iz-ad-h` and `body.iz-ad-visible`; `ads.css` lifts the
    fixed tab bar and adds bottom padding so content is never covered.
  - `showRewarded({ userId, customData })` shows the preloaded rewarded ad and
    resolves `{ rewarded, reason }`. Before `show()`, it attaches Google
    `ServerSideVerificationOptions` with `userId` = anonymous app device ID and
    `customData` = the server-issued challenge nonce. `userId`/`customData` are
    cleared after the ad closes.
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

### Rewarded ad behaviour (Phase 12: one ad = one verified attempt)

The earlier 1.4.0 test build stored a local pass (`inzira.adpass.v1`) and only
knew the 20 free questions, so a rewarded unlock of Mock 10/19 opened 7
questions from Mock 01. That local pass is removed. 1.4.3 uses AdMob SSV and
releases the chosen mock's real 20 questions only after Google's signed
callback is verified.

1. Free learner taps a locked mock -> paywall -> "Reba amatangazo make
   ufungure ikizamini kimwe" / "Watch a short ad to unlock one mock exam".
   The button only appears when the plugin is ready, `canRequestAds` is true,
   the learner is online and on the free tier.
2. App calls `POST /api/mock-reward { action:"start", mock, device }`. The
   server creates a random single-use nonce row in `ad_mock_rewards`
   (`pending`, 15-minute expiry) and returns the nonce.
3. App calls `window.INZIRA_ADS.showRewarded({ userId: device, customData:
   nonce })`; the native plugin loads/shows the rewarded ad with those SSV
   options.
4. On completion, Google calls `GET /api/admob-ssv` with the signed query. The
   API verifies the ECDSA P-256 signature against
   `https://gstatic.com/admob/reward/verifier-keys.json`, checks the rewarded ad
   unit (`5892852166`), and marks the row `granted` (10-minute grant expiry).
5. The app polls `POST /api/mock-reward { action:"claim", nonce, device, mock }`.
   The API re-verifies the stored SSV query, checks nonce/device/ad unit, then
   atomically consumes the grant (`granted` -> `claimed`) and returns the real
   20 questions for that exact mock from the server-only pack
   (`api/_data/mocks_pack.json`, mocks 2-19, built by
   `tools/build_mock_pack.py`).
6. The app validates that the returned IDs exactly match the chosen mock's 20
   IDs, stores the unlock in `inzira.adunlock.v1` (2 hours, max 4 pending
   mocks, images as data URLs) and opens the exam intro with 20 questions.
7. `startExam` consumes the unlock after building the paper and before the
   exam starts. Quitting, reloading or retrying requires watching another ad
   (new nonce) or a paid plan. There is no local pass grant path; the legacy
   `inzira.adpass.v1` key is removed on load.

Failure behaviour:
- If the ad fails, is dismissed early, the app is offline during claim, or SSV
  cannot be verified, no unlock is stored and the learner stays on the paywall.
- If SSV is delayed, the pending claim is kept for 2 minutes so the next tap
  can claim without watching a second ad; after that a new ad is needed.
- Locked mocks never fall back to the free bank: `buildExamQuestions(n)` for a
  free learner returns `[]` unless a verified unlock for that exact mock exists.
  This prevents a wrong/short paper even if the unlock state is corrupt.
- The 20 questions are real for the chosen mock (`data/mocks.js` IDs) and
  include that mock's embedded images. Paid/full learners still use the
  encrypted premium bundle as before.

### Database (Phase 12, additive)

Migration: `supabase/migrations/2026-12-24-phase12-admob-mock-rewards.sql`
(rollback: `...rollback.sql`). Applied to production on 2026-12-24 after a
rollback-in-transaction test.

- Table `public.ad_mock_rewards` (RLS enabled; no anon/authenticated table
  grants; only `service_role` has table grants):
  `nonce` PK, `device_id`, `mock_id` 2-19, `status`
  (`pending`/`granted`/`claimed`/`expired`), unique `transaction_id`, `ad_unit`,
  `reward_amount`, `reward_item`, `ssv_query`, timestamps/expiries.
- Security-definer RPCs granted to `anon` (the API uses the public anon key; no
  service-role key is deployed in the API):
  `ad_mock_reward_start`, `ad_mock_reward_ssv_store`,
  `ad_mock_reward_claim_info`, `ad_mock_reward_consume`.
- Reward rows are deleted opportunistically after 30 days; only one pending row
  per device is kept. Mock content is never stored in this table.
- A forged `ssv_query` written through the public RPC cannot release a mock:
  `claim` verifies Google's signature and the nonce/device/unit binding before
  calling `consume`.

## API endpoints (Vercel serverless, same project as the web app)

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/mock-reward` | `POST` JSON (`start` / `claim`) | Create a challenge or claim the verified real mock (one time) |
| `/api/admob-ssv` | `GET` (Google callback) | Verify AdMob SSV signature and mark the challenge granted |

- `api/_lib/ssv.js`: fetches/caches Google verifier keys (24 h) and verifies
  `&signature=<base64url>&key_id=<id>` over the raw query string.
- `api/_lib/supabase.js`: calls Supabase PostgREST RPCs with the public anon
  key and an 8 s timeout.
- `api/_lib/config.js`: Supabase URL/anon key (public client key, same as
  `data/cloud.config.js`), rewarded unit ID (override with
  `ADMOB_REWARDED_UNIT_ID`), Google keys URL.
- `vercel.json` rewrites `/api/_data/:path*` and `/api/_lib/:path*` to a
  non-existent endpoint to block direct access to the server-only pack/helpers.
  Verify after deploy that `/api/_data/mocks_pack.json` returns 404.

### SSV callback configuration (owner action, AdMob console)

1. Deploy the web project so `https://menyamategeko.vercel.app/api/admob-ssv`
   is live (see verification below).
2. In AdMob -> Apps -> Inzira -> Ad units -> **Rewarded**
   (`ca-app-pub-3427481903584171/5892852166`) -> Server-side verification,
   enable and set the callback URL to:
   `https://menyamategeko.vercel.app/api/admob-ssv`
3. Use AdMob's SSV test tool / app-ads.txt and then a physical-device test with
   a test ad to confirm `pending -> granted -> claimed` and that the chosen
   mock opens with 20 real questions.
4. Do not click live ads on your own device outside AdMob test-device setup.

## UMP / consent configuration (owner action)

1. In AdMob -> Privacy & messaging, create and publish the relevant message
   (GDPR/EEA/UK/Swiss message if targeting those regions; US states message if
   applicable; general privacy message otherwise).
2. Ensure the message is linked to the `rw.inzira.app` App ID.
3. AdMob approval status was "Requires review" at the last check; UMP may
   return `NOT_REQUIRED` until the account/app is approved.
4. Test with a test device (emulators are test devices by default in UMP
   >= 2.2.0); the privacy options entry point in Settings should appear when
   UMP says it is required.

## Web/PWA (Google AdSense)

- Code lives in `ads.js`, `ads.css` and `data/ads.config.js`.
- **Disabled by default**: `web.enabled: false`, with owner IDs already wired:
  `web.client: "ca-pub-6633388352218563"` (publisher
  `pub-6633388352218563`), Home slot `4429037730` (`Inzira - Home`), Results
  slot `9727622565` (`Inzira - Results`). Web `ads.txt` is live at
  `https://menyamategeko.vercel.app/ads.txt`. Auto ads stay OFF.
- **Owner action to enable:**
  1. In AdSense, add site `menyamategeko.vercel.app` (or the custom domain used)
     and wait for approval.
  2. Create two **Display** ad units (responsive) for Home and Results.
  3. [x] Publisher ID in `web.client`; `ads.txt` added and site review
     requested; Home slot `4429037730` and Results slot `9727622565` wired.
     Still needed: AdSense site approval + published Google CMP before
     `web.enabled: true`.
  4. Configure Google's consent management (CMP / Privacy & messaging) in
     AdSense for EEA/UK/Swiss visitors.
  5. Set `web.enabled: true`, run the static tests, deploy and verify with
     AdSense's own diagnostics.
- Behaviour when enabled: only free-tier learners, only online, only on
  `home`/`result` (slots configured), never on exam/paywall/pay/Irembo/auth/
  welcome; an `<ins class="adsbygoogle">` block is appended at the end of
  `#view`; the script is loaded only on first eligible render. Web has no
  rewarded-ad flow (`rewardedAvailable()` is Android-only at runtime).
- AdSense approval and CMP setup cannot be done from code; do not enable the
  config before those exist.

## Files

| File | Purpose |
|---|---|
| `Inzira-Android-App/android/app/src/main/java/rw/inzira/app/InziraAdsPlugin.java` | Native AdMob + UMP + banner + rewarded + SSV options bridge |
| `Inzira-Android-App/android/app/src/main/res/values/admob.xml` | Banner + rewarded ad unit IDs (production) |
| `Inzira-Android-App/android/app/src/main/AndroidManifest.xml` | AdMob App ID + AD_ID permission |
| `Inzira-Android-App/android/app/build.gradle` | Play Services Ads + UMP dependencies; version 1.4.3 (16) |
| `api/mock-reward.js`, `api/admob-ssv.js` | Reward challenge/claim API and AdMob SSV callback |
| `api/_lib/config.js`, `api/_lib/supabase.js`, `api/_lib/ssv.js` | Server config, RPC client, SSV signature verifier |
| `api/_data/mocks_pack.json` | Server-only pack: locked mocks 2-19 with 20 questions + images each |
| `tools/build_mock_pack.py` | Rebuilds `mocks_pack.json` from `data/bank.js`, `data/mocks.js` and `assets/q/` |
| `tools/test_mock_reward.js` | Pack, SSV verifier, API handlers and client wiring tests |
| `supabase/migrations/2026-12-24-phase12-admob-mock-rewards.sql` (+ rollback) | Reward table + RPCs |
| `www/ads.js`, `inzira/ads.js` | Shared ad eligibility, screen routing, rewarded SSV options, web AdSense slot injection |
| `www/ads.css`, `inzira/ads.css` | Banner/tabbar spacing + web slot layout |
| `www/data/ads.config.js`, `inzira/data/ads.config.js` | Ad config (`rewardApiBase`, web disabled, Android banner screens + rewarded flag) |
| `www/app.js`, `inzira/app.js` | Server-verified unlock flow, locked-mock negative guard, paywall button, Settings privacy choices, render-time sync, `__inzira.adFree()` |
| `inzira/sw.js` (`inzira-v96`), Android `www/sw.js` (`inzira-v89`) | Precaches ads assets/app code; caches bumped |
| `inzira/privacy/index.html` | Trilingual advertising + reward-verification disclosure + UMP choices + Google sharing |
| `inzira/app-ads.txt` | AdMob authorised sellers file (apps) |
| `inzira/ads.txt` | AdSense authorised seller file for the web domain |

## Privacy / Play compliance

- Public privacy notice updated (RW/EN/FR) on 2026-12-24: ads on free tier
  only; paid/school ad-free; Google may receive advertising ID (Android), IP,
  device/app info, approximate location from IP and ad interactions; UMP
  consent; Settings privacy choices; no ads in timed mock exams/payment/Irembo;
  rewarded-ad verification uses an anonymous app device ID + Google's callback
  (ad unit, transaction ID, reward amount), reward records kept up to 30 days;
  Google added to sharing; previous "no advertising trackers" claim removed.
- Play Data safety draft updated in `docs/38-google-play-listing.md`:
  contains ads; advertising ID; advertising/marketing purpose; Google sharing;
  anonymous device ID/reward verification; no sale of personal data.
- Play listing must tick **Contains ads**. The production ad unit IDs are in
  1.4.1; confirm AdMob app approval and publish the UMP message before relying
  on ads in production.
- Ads are not shown to children-directed contexts differently than the general
  audience; app target audience remains 16+ (not under-16). Review Play Families
  policy only if the target audience changes.

## Verification

- **Phase 12 local tests (2026-12-24):**
  - `node tools/test_mock_reward.js`: 23/23 passed - pack has only mocks 2-19,
    each 20 questions matching `mocks.js` IDs and images; SSV verifier accepts
    a test-key ECDSA P-256 signature and rejects tampering/wrong key; API
    `start`/`claim` rejects forged or mis-bound SSV; valid grant returns real
    Mock 10 once and second claim is `claimed`; SSV callback endpoint validates
    unit/signature/binding; static checks cover migration/RLS/rewrites/client.
  - `node tools/test_ads.js`: 123/123 passed (web/Android ads, SSV wiring,
    privacy text, production IDs, 1.4.1/15, SW cache versions).
  - Headless Edge flow against the real API handlers with an in-memory RPC and
    simulated Google SSV callback using a test EC key: free learner opened
    Mock 10 -> paywall -> rewarded ad with `userId` + nonce -> real Mock 10's
    20 IDs stored -> exam intro 20 -> started 1/20 with a real Mock 10 question
    and unlock consumed -> reload showed Mock 10 locked again -> second ad for
    Mock 19 stored real Mock 19 IDs (fresh nonce) -> un-unlocked Mock 02 stayed
    on paywall, never opening the 7-question Mock 01 fallback. No page errors.
  - Production DB migration: rollback-in-transaction check passed; applied
    additively; table RLS enabled, only `service_role` table grants, four RPCs
    executable by `anon`; direct anon table access returned 401. Public anon RPC
    flow tested (`start` -> `pending` -> `ssv_store` -> `granted` -> consume
    true/false -> `claimed`) and temporary test row deleted.
  - Android 1.4.3 (versionCode 17) built with `assembleDebug`, `assembleRelease`,
    `bundleRelease`; artifacts copied to `Inzira-Android-App/dist/`
    (`Inzira-1.4.3-debug.apk`, `Inzira-1.4.3-release.apk`,
    `Inzira-1.4.3-release.aab`, `READ-ME-1.4.3.txt`). Static checks: version
    1.4.3/17; same release certificate SHA-256 `1aa185c5...` as 1.3.9;
    production Banner/Rewarded IDs in resources; no test unit IDs in resources;
    `ServerSideVerificationOptions`/`setServerSideVerificationOptions` in DEX;
    bundled `assets/public/app.js` has no `AD_PASS_KEY`/`grantAdPass`, has the
    unlock key/API/guard/consume logic.
  - Deployed to production (commit `005febb`, SW `inzira-v90`) and verified live
    on 2026-12-24: `GET /api/mock-reward` -> 405 with CORS `*`; `OPTIONS` -> 204;
    `POST start` for Mock 19 -> 200 with nonce; `start` for Mock 1 -> 400
    `bad_mock`; `claim` before SSV -> `pending`; a forged SSV stored through the
    public anon RPC was rejected by live `claim` with 403 `unverified` and was
    not consumed; `/api/admob-ssv` rejected a malformed signature with 400 after
    fetching Google's live verifier keys; `/api/_data/mocks_pack.json`,
    `/api/_lib/config.js`, `/api/_lib/ssv.js` and `/api/_lib/supabase.js` all
    returned 404. Temporary test reward rows were cleaned up.
  - Real AdMob console verification (2026-12-24): the owner added the callback
    URL `https://menyamategeko.vercel.app/api/admob-ssv` to the Rewarded unit
    (`5892852166`). AdMob's **Verify URL** test tool first returned 400 because
    it sends a genuinely Google-signed test callback with placeholder
    `ad_unit=1234567890` and dummy `transaction_id=123456789`; diagnostics
    confirmed the ECDSA signature was valid and only the ad-unit check failed.
    Fixed in `64a14c7`: the endpoint acknowledges `ad_unit=1234567890` with
    HTTP 200 `{ok:true,test:true,stored:false}` (never stores a grant), while
    real callbacks still require the production rewarded unit. Replaying the
    captured signed test callback against production returned 200. Temporary
    diagnostics table/RPC were dropped in `f8b1dfe`.
  - Real Android emulator run (1.4.1 debug, production ad units, 2026-12-24):
    installed on `MyTasks_API34`; onboarding and Mock 10 paywall worked; the
    reward button created a real production challenge (`/api/mock-reward start`)
    and called native `showRewarded` with `userId` + nonce. The Google Mobile
    Ads SDK logged "This request is sent from a test device" but the ad server
    returned HTTP 400 / error code 3 (no fill) for both Banner and Rewarded
    (`adtest=on`, correct `client`/`slotname`), so no production ad played and
    no real ad-completion SSV callback arrived yet. Owner confirmed AdMob ad
    unit mapping: Banner `1462652561`, Rewarded `5892852166` with SSV URL saved.
    The likely cause is AdMob app readiness ("Requires review") / new-unit and
    account setup (store listing, payments, app-ads.txt) withholding fill; this
    must be resolved in AdMob/Play Console before live ads and real SSV fire.
  - Full Android UI flow with Google's test rewarded ad + local-only SSV
    simulator (real `api/mock-reward.js`, `api/admob-ssv.js` handlers and real
    `mocks_pack.json`; no production data touched): paywall -> test rewarded ad
    showed "Test Ad" / "Reward granted" -> native returned earned -> app claimed
    -> simulated signed SSV stored -> Mock 10 opened as "Byafunguwe" with 20
    questions -> started exam "#10" at 1/20 -> after force-stop/relaunch Mock 10
    was locked again and showed the reward button. Temporary test ad units,
    localhost API config and debug overlay were removed; Android assets
    restored and verified byte-identical to production; emulator test build
    was replaced with the production debug APK.
- **Earlier Android 1.4.0 emulator verification (Google test units, old local
  pass flow; historical):** UMP/MobileAds initialised, banner 64 CSS px on
  Home/Mocks, hidden on Welcome/Paywall/Exam Intro/Exam; test rewarded ad
  earned. That build's local pass was superseded by 1.4.1 Phase 12 and must
  not be published.
- **Web (headless Edge, local static server):**
  - Default config: zero requests to AdSense/ad networks, no ad slot, no
    script tag, no page errors.
  - Dummy enabled config (real ad network blocked): Home slot rendered with
    configured client/slot, removed on Mocks and Paywall and offline, removed
    when `adFree()` returned true, and restored for free tier.
  - AdSense publisher ID and `ads.txt` are in place; Display slot IDs, domain
  approval and Google CMP are still owner actions, so web ads remain disabled.

## Open items

- [x] Owner: create AdMob Banner + Rewarded units; IDs placed in `admob.xml`
      (Banner `1462652561`, Rewarded `5892852166`, mapped in the order given).
- [x] Phase 12 migration applied to production; reward RPCs verified via anon.
- [x] API endpoints and Android 1.4.1 build with native SSV options.
- [x] Web + API deployed live and production start/pending/forged-claim/
      server-only-data checks passed (SW `inzira-v90`, commit `005febb`).
- [x] Owner: added SSV callback URL
      `https://menyamategeko.vercel.app/api/admob-ssv` to Rewarded unit
      `5892852166`; AdMob Verify URL succeeded (after `64a14c7`).
- [x] Confirmed ad unit labels in AdMob: Banner `1462652561`, Rewarded
      `5892852166` (order matches `admob.xml`; no swap needed).
- [ ] Owner: resolve AdMob ad serving/readiness ("Requires review") and account
      setup (payments/billing, app-ads.txt verification, supported-store
      listing). Current production ad requests return HTTP 400 / error 3
      (no fill) even from an emulator test device, so no real rewarded ad plays
      and no real ad-completion SSV callback can be tested yet.
- [ ] Owner: complete AdMob app approval; publish the UMP Privacy & messaging
      message (emulator logs still report no form configured).
- [ ] After AdMob serves ads: physical-device test of UMP form, banner above
      tab bar, rewarded SSV unlock of Mock 10/19 with 20 real questions, retry
      needing a new ad, paid/school ad-free state, offline behaviour and
      settings privacy options. Do not tap live ads; use test ads/test device.
- [x] Publish Android 1.4.5 on `/download/` (2026-12-24, `Inzira-1.4.5.apk`,
      versionCode 19, 39.2 MB) with AdMob units, the HD image library and the
      active-plan loading guard; `vercel.json` attachment header updated and
      older APKs (1.3.9/1.4.4) removed.
- [x] Active-plan loading guard: paid/school users whose premium bundle is
      still downloading or failed to load now see an "active plan / content
      loading" notice with Retry / Reopen app instead of the payment screen;
      rewarded-ad button hidden for active plans. (Web SW `inzira-v98`; old
      installed APKs <=1.4.3 expected `bundle-0.27.0-pilot` and must be
      updated to 1.4.5; on web a reload refreshes the cached manifest.)
- [x] HD image integration (2026-12-24, bundle `bundle-0.28.0-hd`, key
      `content-bundle-0.28.0-hd`, SW `inzira-v98`): 20 teaching signs use
      faithful 1024px PNGs; 49 exam signs + 75 question pictures replaced by
      clean upscales/redraws of the original references (give-way signs
      redrawn red-outline/white interior; road photos kept as clean upscales,
      no AI additions); 18 clean SVG diagrams unchanged; free bundle images
      refreshed; Android 1.4.5 (code 19) rebuilt and signed with the same
      certificate.
- [x] Mixed question-image integration (2026-12-25, bundle
      `bundle-0.29.0-hd`, key `content-bundle-0.29.0-hd`, SW `inzira-v99`):
      83 of the 102 generated question-image candidates were accepted after
      side-by-side QA against their references (1024x1024 256-colour PNGs in
      `assets/q/`, 17.8 MB total); 19 that changed shapes, colours, symbols,
      text or road layout were rejected and keep the previous faithful
      upscales/redraws; 18 clean SVGs unchanged. The 19 rejected references
      have an enhancement-only Flow Automator prompt pack (sharpen/clean only,
      no redesigns) at
      `C:\Users\User\Downloads\Talse_312\Images\inzira-hd-enhance-1\`.
      Android 1.4.6 (code 20, 44.6 MB APK) rebuilt with the same certificate
      and published on `/download/`; old 1.4.5 APK removed. Installed APKs
      <=1.4.5 expect `bundle-0.28.0-hd` and must update to 1.4.6.
- [x] Enhancement round 1 QA (2026-12-25, returns in
      `batch_2026-12-25_08-26-12`): 19 outputs audited against their
      references. 1 ACCEPT: `2-003` -> `assets/q/268.png` (folded warning
      triangle, faithful 1024x1024 256-colour PNG replacing the earlier
      upscale). 18 REJECT (changed shapes, colours, symbols or composition;
      e.g. `2-000` missing red slash, `2-010` triangle aspect 2.35 -> 1.32,
      `2-012` 1.23 -> 1.00, `2-013` 1.32 -> 1.12) keep their previous
      faithful upscales/redraws; verdicts in `enh_qa/verdicts_enh.csv`.
      Bundle rotated to `bundle-0.30.0-hd` (key
      `content-bundle-0.30.0-hd`, 30,180,704 bytes, iv
      `dhlnrS5V/E/H24BN`), web SW `inzira-v100`; Android 1.4.7 (code 21,
      44.8 MB APK) rebuilt with the same certificate and published on
      `/download/` (1.4.6 APK removed). Installed APKs <=1.4.6 expect
      `bundle-0.29.0-hd` and must update to 1.4.7. New enhancement-only
      prompt pack for the 18 rejects (18 prompts `#3-000`...`#3-017`) at
      `C:\Users\User\Downloads\Talse_312\Images\inzira-hd-enhance-2\`.
- [x] Enhancement round 2 QA (2026-12-25/26, returns in
      `batch_2026-12-25_14-09-00`): 18 outputs audited against their
      references. 10 ACCEPT: `3-000` -> `assets/q/008.png`, `3-001` ->
      `assets/q/244.png`, `3-003` -> `assets/q/269.png`, `3-004` ->
      `assets/q/273.png`, `3-005` -> `assets/q/275.png`, `3-007` ->
      `assets/q/280.png`, `3-008` -> `assets/q/281.png`, `3-010` ->
      `assets/q/303.png`, `3-011` -> `assets/q/403.png`, `3-013` ->
      `assets/q/426.png` (all faithful 1024x1024 256-colour PNGs).
      8 REJECT (`3-002` scene re-rendered, `3-006` green corner blob and
      arrow/corner drift, `3-009` wide triangle still collapsed, `3-012`
      give-way triangle still narrow/thin, `3-014`-`3-017` perspective
      roads still redrawn top-down) keep their previous faithful
      upscales/redraws; verdicts in `enh_qa2/verdicts_enh2.csv`.
      Bundle rotated to `bundle-0.31.0-hd` (key
      `content-bundle-0.31.0-hd`, 30,920,448 bytes, iv
      `nIscesxtdWylZ91E`), web SW `inzira-v101`; Android 1.4.8 (code 22,
      45.5 MB APK) rebuilt with the same certificate and published on
      `/download/` (1.4.7 APK removed). Installed APKs <=1.4.7 expect
      `bundle-0.30.0-hd` and must update to 1.4.8. New enhancement-only
      prompt pack for the 8 rejects at
      `C:\Users\User\Downloads\Talse_312\Images\inzira-hd-enhance-3\`.
- [x] Enhancement round 3 QA (2026-12-26, returns in
      `batch_2026-12-26_11-57-48`): 8 outputs audited against their
      references. 7 ACCEPT: `4-001` -> `assets/q/279.png`, `4-002` ->
      `assets/q/286.png`, `4-003` -> `assets/q/423.png`, `4-004` ->
      `assets/q/430.png`, `4-005` -> `assets/q/431.png`, `4-006` ->
      `assets/q/432.png`, `4-007` -> `assets/q/433.png` (all faithful
      1024x1024 256-colour PNGs). 1 REJECT (`4-000` junction scene
      re-rendered full-bleed square again, near-identical to rejected
      `3-002`) keeps its previous faithful upscale `261.png`; verdicts
      in `enh_qa3/verdicts_enh3.csv`. Bundle rotated to
      `bundle-0.32.0-hd` (key `content-bundle-0.32.0-hd`, 31,054,536
      bytes, iv `+FUVpIoWeozBkP+G`), web SW `inzira-v102`; Android 1.4.9
      (code 23, 45.7 MB APK) rebuilt with the same certificate and
      published on `/download/` (1.4.8 APK removed). Installed APKs
      <=1.4.8 expect earlier bundles and must update to 1.4.9. New
      enhancement-only prompt pack for the remaining reject (`4-000`) at
      `C:\Users\User\Downloads\Talse_312\Images\inzira-hd-enhance-4\`
      (`#5-000` @ref-261 -> `assets/q/261.png`).
- [x] Real-device live test (2026-12-26): round-3 images verified on the
      live site in Mock exams and result review cards, byte-identical
      (SHA-256) to the integrated PNGs. The test exposed a session bug:
      after the 1-hour Supabase access token expired, a reloaded PWA kept
      the stale session and every cloud call failed with `JWT expired`,
      so the cached lease (older bundle) could not refresh and paid mocks
      showed "premium content has not loaded yet". Fixed in `auth.js`
      (`refreshSession`/`ensureSession` via `grant_type=refresh_token`)
      and `sync.js` (refresh before authenticated calls, single 401
      replay, missing-column-only profile step-down); covered by
      `tools/test_auth_refresh.js` (16 checks). SW `inzira-v103`; Android
      1.4.10 (code 24, 45.7 MB APK) rebuilt with the same certificate and
      published on `/download/` (1.4.9 APK removed); bundle unchanged
      `bundle-0.32.0-hd`.
- [x] Larger question images (2026-12-26): owner reported the images
      looked small in the live walkthrough. Cause: fixed CSS caps
      (`max-height: 300px`/`320px` for `.qimg img`, `170px`/`180px` for
      `.qimg.small img`) kept 1024x1024 images at ~278 px on desktop.
      Updated `styles.css` and `theme-v3.css` to responsive caps
      (`min(62vh, 520px)` in questions, `min(38vh, 300px)` in review
      cards, with 440/240 px fallbacks; width/height auto so small legacy
      images are never upscaled). SW `inzira-v104`; Android 1.4.11
      (code 25, 45.7 MB APK) rebuilt with the same certificate and
      published on `/download/` (1.4.10 APK removed); bundle unchanged
      `bundle-0.32.0-hd`.
- [x] Signs HD pass 1 (2026-12-26): owner reported that some ibyapa/signs
      still looked unsharp. Audit: all 20 teaching cards were already
      1024x1024 HD; 10 of the 49 exam signs were old 103-260 px scans
      (`229,253,254,255,369,371,374,414,420,421.png`). Enhancement-only
      pack `inzira-hd-signs-1` (tags `6-000`..`6-009`), QA
      `temp/opencode/signs_qa1/verdicts_signs1.csv`: 5 ACCEPT
      (229, 253, 369, 374, 420 -> 1024x1024 256-colour PNGs) and 5
      REJECT kept on the old scans (254 housing corners rounded + amber
      lamp drift; 255 housing 40% wider; 371 triangle 30% wider/rounded;
      414 added black outer ring outline; 421 added thin black outline).
      Bundle rotated to `bundle-0.33.0-hd` (31,889,088 bytes, iv
      PHDwxh36Cb/0PEMr; 148 images, 0 missing, 0 embedded!=disk);
      SW `inzira-v105`; Android 1.4.12 (code 26, 46.5 MB APK, SHA-256
      52DE9954...A36C674) rebuilt with the same certificate and published
      on `/download/` (1.4.11 APK removed).
- [x] Owner: AdSense publisher ID supplied (`pub-6633388352218563`) and wired
      as `ca-pub-6633388352218563` in `data/ads.config.js`; web `ads.txt` added.
- [x] Owner: AdSense publisher ID, Home (`4429037730`) and Results
      (`9727622565`) Display slots supplied and wired; `ads.txt` live; site
      review requested.
- [ ] Owner: AdSense site approval and published Google CMP message; then set
      `web.enabled: true`, test and deploy.
- [x] AI image fidelity audit (2026-12-26): all 101 AI question images
      compared against pre-AI originals; 86 accepted unchanged, 15 REJECTED
      and restored to faithful pre-AI originals (`214,246,258,271,274,276,
      288,312,318,395,408,423,424,428,429.png`; `assets/free/288.png` copy
      updated). Rejects: colourised B/W photo (288), cleared night glare/haze
      (312), recoloured/desaturated signs (246,258,271,274,276,408,423,424,
      428,429), lime->dark green blocks (318), vector redraw (395), added 4th
      lamp/portrait redraw (214). Retry packs: `inzira-hd-enhance-5`
      (8-000..8-014) and signs `inzira-hd-signs-2` (7-000..7-004). Bundle
      rotated to `bundle-0.34.0-hd` (28,343,844 bytes, iv 5uiLsbDmQJL1aqKq;
      394 q / 24 lessons / 69 signs / 148 images, 0 missing, 0 embedded!=disk);
      SW `inzira-v106`; Android 1.4.13 (code 27, 42.5 MB APK, SHA-256
      90819FDB...71CC86) rebuilt with the same certificate and published on
      `/download/` (1.4.12 APK removed). Audit files: `temp/opencode/ai_audit/`.
- [x] Image fidelity pass 2 (2026-12-26): owner retry batches 19-55-04 (enhance-5)
      and 19-58-53 (signs-2) QA'd -> 11 ACCEPTED as faithful enhancement-only HD
      (1024x1024 P PNGs): question images 246, 258, 274 (white padding trimmed +
      full-height refit), 288 (+ assets/free/288.png updated), 312, 318, 408, 423,
      424, 428 and sign 421. Still on faithful original scans (9): 214, 271, 276,
      395, 429 (retry pack `inzira-hd-enhance-6`, tags 10-000..10-004) and signs
      254, 255, 371, 414 (retry pack `inzira-hd-signs-3`, tags 9-000..9-003).
      Bundle rotated to `bundle-0.35.0-hd` (30,596,076 bytes, iv bDcZ752Q11kgr850,
      sha256 4b1fa349...215f156; 394 q / 24 lessons / 69 signs / 148 images, 0
      missing, 0 embedded!=disk); SW `inzira-v107`; Android 1.4.14 (code 28, 45.1 MB
      APK SHA-256 501993B9...EA4C75C; AAB 44.8 MB) rebuilt with same certificate
      and published on `/download/` (1.4.13 APK removed). QA files:
      `temp/opencode/qa_retry2/`.
- [x] Image fidelity pass 3 (2026-12-26): owner batch 20-26-15 (enhance-6, 5 question
      images) QA'd -> 3 ACCEPTED as faithful enhancement-only HD (1024x1024 P PNGs):
      214 (3 lamps / yellow arrow; aspect 1.772 vs 1.685 +5.2%), 276 (ring
      thickness/outer 0.149 exact, red dE 0.8; outer padding trimmed + full-frame
      refit, no redraw), 429 (pure ultramarine blue 0,5,244 vs 0,0,254). Still on
      faithful original scans (2): 271 (near-square rounded diamond + double outline)
      and 395 (still zoomed-out/recomposed, aspect 1.482 vs 2.023); no new retry pack
      issued per owner's 'use them as they are'. Bundle rotated to
      `bundle-0.36.0-hd` (31,202,204 bytes, iv fdYHhtvyPIcJrnSs, sha256
      98e4fca5...b3244; 394 q / 24 lessons / 69 signs / 148 images, 0 missing,
      0 embedded!=disk); SW `inzira-v108`; Android 1.4.15 (code 29, 45.7 MB APK
      SHA-256 EC253474...F09E23D; AAB 45.4 MB) rebuilt with same certificate and
      published on `/download/` (1.4.14 APK removed). QA files:
      `temp/opencode/qa_retry3/`.
- [x] Image fidelity pass 4 (2026-12-26): owner batch 20-32-47 (signs-3, 4 signs)
      QA'd -> 3 ACCEPTED as faithful enhancement-only HD (1024x1024 P PNGs):
      254 (sharp square corners, 3 lamps, yellow lit; housing +8.4% wider and
      yellow dE 14.9 minor notes), 255 (green dE 2.3, housing +3.5%, lamps -2.3%),
      414 (red dE ~2, clean circle; ring -11% thinner and truck +9.5% larger minor
      notes). Still on faithful original scan (1): 371 (triangle still 21% too wide
      and rounded). No new retry pack issued per owner request. Bundle rotated to
      `bundle-0.37.0-hd` (31,529,688 bytes, iv dlaVKADSCfZbiPnU, sha256
      b954c0c4...a8fa480; 394 q / 24 lessons / 69 signs / 148 images, 0 missing,
      0 embedded!=disk); SW `inzira-v109`; Android 1.4.16 (code 30, 46.1 MB APK
      SHA-256 5087250D...19C4734; AAB 45.7 MB) rebuilt with same certificate and
      published on `/download/` (1.4.15 APK removed). QA files:
      `temp/opencode/qa_retry4/`.
