# Google Play listing pack - Inzira 1.4.2

Status: **prepared, not submitted.** Publishing needs the Play Console account
(USD 25 one-time fee), a developer contact email, and a physical-device smoke
test. Do not invent a contact email; use the account owner's approved email.

## Core listing facts

- App name: **Inzira: Provisional Licence** (alt: `Inzira`)
- Package: `rw.inzira.app`
- Version: **1.4.2 (versionCode 16)**
- AAB to upload: `Inzira-Android-App/dist/Inzira-1.4.2-release.aab`
- Category: **Education**
- Privacy policy URL: `https://menyamategeko.vercel.app/privacy/`
- Website: `https://menyamategeko.vercel.app/`
- Free app with paid content / subscriptions? **Yes** (1 day, 7 days, 30 days,
  90 days; school seat code via school owner approval).
- Ads: **Yes - contains ads.** Google AdMob banner on free-tier Home, Mocks,
  Stats and Results screens, plus an optional rewarded ad a free learner can
  choose to watch to unlock one attempt at one chosen locked mock, verified by Google AdMob server-side verification (SSV) before that mock's real 20 questions are released. Paid and school-seat learners see
  no ads. No ads during timed mock exams, on payment screens, on lessons or on
  Irembo registration screens. Web uses AdSense only after separate activation
  in `data/ads.config.js` (currently off).
- **Ad units:** production AdMob units are configured in
  `android/app/src/main/res/values/admob.xml` (owner-supplied on 2026-12-24,
  first Banner `ca-app-pub-3427481903584171/1462652561`, second Rewarded
  `ca-app-pub-3427481903584171/5892852166`). They replaced Google's official
  test unit IDs; no test unit IDs remain in the 1.4.2 build. Confirm AdMob
  app approval, add the SSV callback URL `https://menyamategeko.vercel.app/api/admob-ssv`
  to the Rewarded unit (`5892852166`) and publish the UMP Privacy & messaging
  message before relying on ads in production; if the owner's order was first
  Rewarded/second Banner, swap the two values and rebuild.
- Content rating questionnaire: no violence, sexual content, profanity, drugs,
  gambling, or user-to-user chat; app is educational.
- Target audience: 16+ (intended for provisional-licence learners; not directed
  to under-16s; 16–17 with parent/guardian knowledge).

## Listing copy (Kinyarwanda)

**Title:** Inzira: Ikizamini cya provisoire

**Short description (≤80 chars):**
Wige amategeko n'ibyapa, ukore ibibazo n'ibizamini by'imyitozo.

**Full description:**
Inzira igufasha kwiga amategeko y'umuhanda n'ibyapa, kwimenyereza ibibazo no gukora ibizamini by'imyitozo byo kwitegura ikizamini cya provisoire cyo gutwara mu Rwanda.

- Ibibazo 394 by'imyitozo n'ibizamini 19 by'imyitozo
- Amasomo 24 ashingiye ku itegeko, ibyapa 69 n'ibisobanuro
- Ibizamini by'imyitozo: ibibazo 20 mu minota 20, amanota yo gutsinda 12/20
- Kinyarwanda, Icyongereza n'Igifaransa; ikora nta murongo
- Iterambere, amanota n'ingingo zigikeneye imbaraga

Inzira si ikizamini cyemewe, ntatanga uruhushya rwo gutwara (harimo uruhushya rw'agateganyo rwo gutwara — permis provisoire), kandi ntiyigisha gutwara ku muhanda. Ntabwo yemewe na Polisi y'Igihugu (RNP) cyangwa Leta y'u Rwanda. Ikizamini cyemewe cyo kubona provisoire gifungurwa kuri Irembo.

## Listing copy (English)

**Title:** Inzira: Provisional Licence

**Short description (≤80 chars):**
Study rules & signs, practise questions and take mock exams.

**Full description (≤4000 chars):**
Inzira helps you study Rwanda's road rules and signs, practise questions and take mock exams to prepare for the driving theory exam for a provisional driving licence (permis provisoire).

- 394 practice questions and 19 mock exams
- 24 lessons based on the road rules, 69 road signs with meanings
- Mock exams: 20 questions in 20 minutes, pass mark 12/20
- Kinyarwanda, English and French; works offline
- Track progress, scores, weak topics and readiness

Inzira is an independent study aid. It is not the official exam, does not issue a driving licence or provisional licence, and does not provide practical driving instruction. It is not endorsed by the Rwanda National Police (RNP) or the Government of Rwanda. The official exam is booked separately through Irembo.

## Listing copy (French)

**Title:** Inzira : Permis provisoire

**Short description (≤80 chars):**
Code de la route, questions d'entraînement et examens blancs.

**Full description:**
Inzira vous aide à étudier le code de la route et les panneaux au Rwanda, à vous entraîner et à faire des examens blancs pour préparer l'examen théorique du permis de conduire provisoire (permis provisoire).

- 394 questions d'entraînement et 19 examens blancs
- 24 leçons fondées sur le code, 69 panneaux avec leur signification
- Examens blancs : 20 questions en 20 minutes, note de passage 12/20
- Kinyarwanda, anglais et français ; fonctionne hors ligne
- Progression, scores, thèmes faibles et niveau de préparation

Inzira est un outil indépendant d'étude. Ce n'est pas l'examen officiel, elle ne délivre aucun permis de conduire ni permis provisoire et ne dispense pas de cours de conduite pratique. Elle n'est ni approuvée par la Police nationale du Rwanda (RNP) ni par le gouvernement rwandais. L'examen officiel se réserve séparément via Irembo.

## Store assets

- App icon: `Inzira-Android-App/brand/play-icon-512.png` (512×512, existing).
- Feature graphic 1024×500: **to create** (brand mark + tagline).
- Phone screenshots (min 2, 1080×1920 or similar): **to capture from 1.4.2**
  (Home, Mocks, spotlight tour, Lessons, Stats, School seat). Capture after
  real ad units are in place if the banner is visible; never show a "Test Ad"
  label in store screenshots.
- Tablet screenshots optional.
- No screenshots should show real learner data or school names.

## Data safety form answers (draft)

- Does the app collect or share user data? **Yes** (when signed in; offline
  study works without an account).
- Data types:
  - Personal info: name, email or phone number. Optional; account required only
    for cloud sync, payments and school seats.
  - Government ID / National ID number: collected only when a signed-in learner
    requests Irembo application help (currently the provisional driving test;
    16-digit number only; no photo or copy). Used by Inzira's server-side
    automated worker to fill/submit the application on Irembo. Admin and
    automation-operator access only; automatically cleared when the request is
    completed or rejected. Never visible to school staff. Users can study, or
    pay for other features, without using this feature.
  - Financial info: payment amount, MoMo phone number, FT transaction ID and
    status (no card/bank details).
  - App activity: learning progress, mock results, per-question answers,
    certificates, notification reads, product events.
  - App info and performance: app version, platform, anonymous device ID.
  - Device or other IDs: anonymous device ID for product events and for the
    rewarded-ad challenge/SSV verification; Android advertising ID when ads are
    served to free-tier learners.
  - Advertising data (free tier only): advertising ID, IP address, device and
    app information, approximate location derived from IP, and ad interactions
    processed by Google AdMob (Android) or Google AdSense (web, when enabled).
- Purposes: app functionality (account/sync, study progress, school seat
  visibility, manual service-fee verification, automated Irembo application
  help), analytics (first-party product events), advertising or marketing
  (showing ads to free-tier learners), and fraud prevention/security.
- Sharing: Supabase (hosting/auth), Google (if the user chooses Google
  sign-in; and Google AdMob for advertising on the free tier - advertising ID,
  IP address, device/app info, approximate location from IP, ad interactions;
  Google AdSense for web ads when enabled), MTN MoMo (manual payment outside
  the app flow), the server-side automation worker hosting provider acting on
  Inzira's instructions (if deployed separately), and Irembo (separate
  government service) only when the learner requests application help and the
  automated worker submits their details there. Irembo official fees are paid
  directly by the learner on Irembo; Inzira charges only its separate service
  fee. Data is not sold. Ads are shown only to free-tier learners; paid and
  school-seat learners see no ads, and ads are never shown during timed mock
  exams, on payment screens or on Irembo registration screens. Where required,
  Google's UMP consent form collects ad consent choices; Android Settings
  exposes a privacy-options entry point when Google requires one.
- Data is encrypted in transit (HTTPS).
- Users can request deletion via Help → Support; in-app local erase is in
  Settings → Erase all data.
- School visibility only after seat approval while active (owner/instructors
  see name, seat, mock scores, weak topics, readiness, recent activity).
- Rewarded-ad verification: the reward table stores an anonymous app device
  ID, chosen mock number, ad unit, transaction ID, reward amount and signed
  SSV callback; rows are deleted after 30 days. No mock content is stored in
  the reward table and no account link is required.
- Irembo data retention: National ID number cleared automatically when the
  request is completed or rejected; other request and automation-job records
  (preferences, contacts, service-fee FT Id, status, Irembo payment reference,
  sanitized result/error, admin messages) kept for accounting/fraud/dispute
  handling and deleted with the account or within 30 days after a verified
  deletion request. Workers never store Irembo passwords/OTPs, ID photos,
  vaccination certificates, cookies, screenshots or raw page HTML.
- Data may be processed outside Rwanda.
- **Release note:** the Irembo feature in the hosted Android 1.3.9 build is
  not present and it is still the build linked from `/download/`. Phase-11
  Irembo automation is web-app + server worker only; 1.4.2 adds Android AdMob
  ads + rewarded SSV on top of the same 1.3.9 app code (no Irembo UI). Update
  the Data safety form only for a build that actually contains Irembo, and
  deploy/calibrate the worker before enabling live submissions. AdMob builds
  must declare "Contains ads" and the advertising ID / advertising data above.

## Release notes (1.4.2)

- Free-tier Android app shows a Google AdMob banner on Home, Mocks, Stats and Results; paid and school-seat learners are ad-free.
- Rewarded ad fix: one completed rewarded ad now unlocks one attempt at the chosen locked mock (for example Mock 10 or Mock 19) with that mock's real 20 questions. The reward is verified by Google AdMob server-side verification (SSV) and is released once; retrying requires watching another ad. The 1.4.0 7-question Mock 01 fallback is removed and locked mocks can never fall back to the free question bank.
- Rewarded unlock works online only; the exam itself still works offline once started and the paid/full offline bundle is unchanged.
- Google UMP consent is requested before ads; Settings shows "Ad privacy choices" when Google requires a privacy-options entry point.
- No ads during timed mock exams, on payment screens or on Irembo registration screens; ads are not requested offline.
- Privacy notice updated (RW/EN/FR) with advertising, consent, Google sharing and rewarded-verification retention (reward records up to 30 days).
- Production AdMob ad units are configured in `android/app/src/main/res/values/admob.xml` (Banner `1462652561`, Rewarded `5892852166`); web AdSense remains disabled. Confirm AdMob app approval, the SSV callback URL and the UMP message before Play release.
- Corrected the sign library: cleaner redrawn teaching-sign SVGs, original PNGs for 11 previously malformed exam signs, and clearer meanings for all 49 exam signs (Abana, Amatungo, Ntuhite, etc.).
- Note: 1.4.0 and 1.4.1 were internal builds and are superseded by 1.4.2; do not publish older builds.

## Publishing checklist

- [ ] Play Console account + developer email (owner action)
- [ ] Create AdMob app `rw.inzira.app` approval complete (owner action; App ID `ca-app-pub-3427481903584171~8643313595`)
- [x] Create AdMob **Banner** ad unit and **Rewarded** ad unit; production IDs are in `android/app/src/main/res/values/admob.xml` (Banner `1462652561`, Rewarded `5892852166`; mapped in the order supplied)
- [ ] Add SSV callback URL `https://menyamategeko.vercel.app/api/admob-ssv` to the AdMob Rewarded unit (`5892852166`) and verify with AdMob's SSV test tool
- [ ] Configure AdMob Privacy & messaging message (UMP) and publish it; confirm privacy-options requirement on a test device
- [ ] Host `app-ads.txt` at the root of the Play developer website domain (`menyamategeko.vercel.app/app-ads.txt` already added; it must match the developer website in Play Console)
- [ ] Create app `rw.inzira.app` in Play Console, upload `Inzira-Android-App/dist/Inzira-1.4.2-release.aab` to internal testing
- [ ] Add store listing copy and assets; tick **Contains ads**; capture fresh 1.4.2 screenshots (if a live ad appears, make sure it is suitable and contains no personal data; do not click your own ads)
- [ ] Complete Data safety (advertising ID / advertising data / ads purposes) and content rating forms
- [ ] Install the release APK/AAB build on a physical device; verify UMP consent, banner placement above the tab bar, rewarded SSV unlock of Mock 10 and Mock 19 with 20 real questions each, retry requiring another ad, ad-free paid/school state, no ads on exam/payment, offline study and Google sign-in return
- [ ] Promote internal test → production
- [ ] Web AdSense (separate): create AdSense Display units, enter publisher ID + `home`/`result` slot IDs in `data/ads.config.js`, configure Google CMP in AdSense, then set `enabled: true` and deploy
