# Google Play listing pack — Inzira 1.3.9

Status: **prepared, not submitted.** Publishing needs the Play Console account
(USD 25 one-time fee), a developer contact email, and a physical-device smoke
test. Do not invent a contact email; use the account owner's approved email.

## Core listing facts

- App name: **Inzira: Provisional Licence** (alt: `Inzira`)
- Package: `rw.inzira.app`
- Version: **1.3.9 (versionCode 13)**
- AAB to upload: `Inzira-Android-App/dist/Inzira-1.3.9-release.aab`
- Category: **Education**
- Privacy policy URL: `https://menyamategeko.vercel.app/privacy/`
- Website: `https://menyamategeko.vercel.app/`
- Free app with paid content / subscriptions? **Yes** (1 day, 7 days, 30 days,
  90 days; school seat code via school owner approval).
- Ads: **No**.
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
- Phone screenshots (min 2, 1080×1920 or similar): **to capture from 1.3.9**
  (Home, Mocks, spotlight tour, Lessons, Stats, School seat).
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
  - Device or other IDs: anonymous device ID for product events.
- Purposes: app functionality (account/sync, study progress, school seat
  visibility, manual service-fee verification, automated Irembo application
  help), analytics (first-party product events), and fraud prevention/security.
- Sharing: Supabase (hosting/auth), Google (only if user chooses Google
  sign-in), MTN MoMo (manual payment outside the app flow), the server-side
  automation worker hosting provider acting on Inzira's instructions (if
  deployed separately), and Irembo (separate government service) only when the
  learner requests application help and the automated worker submits their
  details there. Irembo official fees are paid directly by the learner on
  Irembo; Inzira charges only its separate service fee. Data is not sold; no
  advertising/tracking.
- Data is encrypted in transit (HTTPS).
- Users can request deletion via Help → Support; in-app local erase is in
  Settings → Erase all data.
- School visibility only after seat approval while active (owner/instructors
  see name, seat, mock scores, weak topics, readiness, recent activity).
- Irembo data retention: National ID number cleared automatically when the
  request is completed or rejected; other request and automation-job records
  (preferences, contacts, service-fee FT Id, status, Irembo payment reference,
  sanitized result/error, admin messages) kept for accounting/fraud/dispute
  handling and deleted with the account or within 30 days after a verified
  deletion request. Workers never store Irembo passwords/OTPs, ID photos,
  vaccination certificates, cookies, screenshots or raw page HTML.
- Data may be processed outside Rwanda.
- **Release note:** the Irembo feature in the hosted Android 1.3.9 build is
  not present; phase-11 automation is web-app + server worker only and requires
  owner approval before production migration/deploy. Update the Data safety
  form only for a build that actually contains the feature, and deploy/calibrate
  the worker before enabling live submissions.

## Release notes (1.3.9)

- New guided spotlight tour for learners, school owners, instructors and admins.
- Clearer Rwanda driving-theory / provisional-licence wording in Kinyarwanda, English and French.
- Native Google sign-in return via system browser and app deep link.
- Privacy notice link in Settings.

## Publishing checklist

- [ ] Play Console account + developer email (owner action)
- [ ] Create app `rw.inzira.app`, upload `Inzira-1.3.9-release.aab` to internal testing
- [ ] Add store listing copy and assets (feature graphic + fresh 1.3.9 screenshots)
- [ ] Complete Data safety and content rating forms
- [ ] Install the release APK/AAB build on a physical device; verify school screens, licence notices, mock shuffle, offline study and Google sign-in return
- [ ] Promote internal test → production
