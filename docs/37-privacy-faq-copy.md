# FAQ copy, privacy notice and retention decisions

Date: 2026-12-24 · SW `inzira-v88` (phase 11 applied to production and deployed; live Irembo service currently under maintenance)

## Help/FAQ copy (production)

Applied `supabase/migrations/2026-12-23-phase8-faq-copy.sql` to production
(`faq_articles`, published rows):

- **learning**: offline wording aligned with "practice questions" and "mock exams".
- **schools**: replaced the obsolete consent answer. Approval gives a seat and
  starts visibility; owner/instructors see display name, seat number, mock
  scores, weak topics, readiness band and recent activity from approval; never
  phone, email, raw answers or pre-approval activity. Leaving ends visibility;
  rejoining needs a new request + approval. A paused/expired school licence
  hides learner data until active again.
- **exams**: "ikizamini cy'imyitozo" terminology; explicitly a practice exam
  only, not the official provisional-licence exam, which is booked separately
  through Irembo.
- A rollback file restores the 2026-12-05 seed text if needed.
- **Irembo article (phase 11 local, 2026-12-24; replaces phase 10 copy)**:
  learner submits National ID number and test preferences in Inzira; Inzira's
  automated worker uses them to fill/submit the application on Irembo; the
  learner pays the official RWF 5,000 on Irembo and the RWF 1,000 service fee
  in Inzira. National ID is cleared automatically when the request is completed
  or rejected. Never ask for an Irembo password/OTP, ID photo or vaccination
  certificate. Migration file:
  `2026-12-24-phase11-irembo-automation-foundation.sql` (applied to production
  2026-12-24; rollback available).

## Irembo automation data (phase 11)

- Collected: National ID number (16 digits, number only, required for
  automation/api adapters), exam language, test mode (computer/paper),
  preferred district, optional test centre, preferred date/time and optional
  alternative date, contact phone, optional email, optional notes, MoMo
  service-fee phone and FT Id, request status, admin messages and timestamps.
- Automation job records: status, attempts, worker lease, Irembo payment
  reference (`billing_ref`), sanitized payment instructions, sanitized result
  JSON and sanitized error code/message. Workers never store Irembo passwords,
  OTPs, cookies, screenshots, raw HTML, ID photos or vaccination certificates.
- Access: only Inzira admins and the server-side automation operator (service
  role) can see the National ID number; school staff never see it. Learners
  see their own request with the National ID masked. Job rows have select-only
  RLS for the owning learner or an admin; worker RPCs are executable only by
  `service_role`.
- Retention: the National ID number is cleared automatically when the request
  is completed or rejected (by admin decision or worker completion RPC); the
  remaining request/job data stays for accounting/fraud/dispute handling and is
  deleted with the account or within 30 days after a verified deletion request.
- Never collected: Irembo password or OTP, ID photo/copy, vaccination
  certificate.
- Irembo is a separate government service. The automated worker submits the
  learner's details to Irembo at the learner's request; Irembo processes them
  under its own terms.
- Official fee: RWF 5,000 paid by the learner directly to Irembo using the
  reference produced by automation. Inzira service fee: RWF 1,000, verified via
  FT Id.
- Service catalog: `irembo_services` is server-owned; public read-only. Theory
  test registration is active (RWF 5,000 official / RWF 1,000 Inzira,
  `automation`, profile `dlt_provisional_test`). e-PDL is listed as coming soon
  (RWF 10,000 official, no service fee or automation profile yet).

## Public privacy notice

- Page: `privacy/index.html` → `/privacy/` (RW default, EN/FR switch).
- Linked from: app **Settings → Help → Privacy notice**, the landing/download
  footer (`footPrivacy`), and linked internally to `/` and `/download/`.
- Contact route uses the existing **Help → Support** inbox or the WhatsApp
  community (no new email/phone invented).
- 2026-12-24 (ads, SW `inzira-v89`): added an explicit advertising section
  (RW/EN/FR) for Google AdMob (Android) and Google AdSense (web, when enabled):
  free-tier ads only, paid and school-seat learners ad-free, Google may receive
  advertising ID / IP / device and app info / approximate location from IP /
  ad interactions, UMP consent where required, privacy choices in Settings,
  and no ads during timed mock exams, on payment screens or on Irembo
  registration screens. Removed the previous "no advertising trackers" claim
  and added Google advertising to the sharing section. Android build 1.4.0
  hosts the AdMob SDK; web AdSense code, the owner publisher ID and both
  Display slot IDs are present but **disabled** in `data/ads.config.js` until
  AdSense approves the site and Google CMP is published.

## Retention and deletion rules (now stated publicly)

| Data | Retention |
|---|---|
| On-device data | Until erased in Settings → Erase all data or app/browser data is cleared |
| Account, profile, progress, mock results, answers, certificates, notification reads | While account is active; deleted within 30 days after a verified deletion request |
| School seat records | While active; closed and hidden from the school after leaving/removal; deleted with account or on request |
| Payments/receipts | As needed for accounting, tax, fraud prevention or disputes; otherwise deleted within 30 days after a verified request |
| Irembo requests + automation jobs | National ID number cleared automatically when completed or rejected; remaining request/job data (preferences, contacts, service-fee FT Id, status, billing reference, sanitized result/error, admin messages) kept for accounting, fraud prevention or disputes and deleted with the account or within 30 days after a verified request |
| Support conversations | Deleted within 30 days after a verified request or after 24 months of inactivity |
| Product events | Up to 12 months, then deleted; earlier deletion on request |
| Ad data (free tier) | Processed by Google AdMob (Android) / AdSense (web, when enabled) under Google's policies; Inzira does not add ad interaction data to the learning profile. Rewarded-ad verification records (anonymous app device ID, ad unit, transaction ID, reward amount, signed SSV callback) are kept up to 30 days, then deleted opportunistically; no account link required |

Deletion/access/correction requests are handled manually through **Help →
Support** (sign-in required) after verifying account ownership. This is a pilot
process; there is no automated erasure job yet.

## Minors and guardians

- Inzira is intended for people preparing for the provisional driving test
  (applicants must be at least 16) and provisional driving licence (applicants
  must be 18).
- Not directed to children under 16.
- Ages 16–17 should use it with the knowledge and agreement of a parent or
  guardian.
- If an under-16 account is discovered, it is deleted.

These are policy decisions recorded in the public notice; legal review is still
recommended before a commercial launch.

## Privacy notice update log

- 2026-12-23: first published trilingual notice (SW `inzira-v86`).
- 2026-12-24 (phase 10, deployed as SW `inzira-v87`): added Irembo
  registration-help data, admin-only access, automatic National ID clearing,
  sharing with Irembo at the learner's request and retention; corrected minor
  eligibility wording (provisional test 16+, e-PDL 18+).
- 2026-12-24 (phase 11, SW `inzira-v88`, deployed): updated to automated
  worker submission, job/billing-reference records, worker-only access and
  retention.
- 2026-12-24 (ads, SW `inzira-v89`): added the advertising disclosure described
  above; no schema change.
- 2026-12-24 (phase 12, SW `inzira-v90`): rewarded-ad unlock changed to
  AdMob server-side verification (SSV) plus an anonymous device challenge;
  added the reward-record disclosure (kept up to 30 days) to the public notice.
  Additive migration `2026-12-24-phase12-admob-mock-rewards.sql`.
- 2026-12-24 (AdSense setup, SW `inzira-v91`): added the owner's AdSense
  publisher ID to `data/ads.config.js` and web `ads.txt`; AdSense remains
  disabled pending Home/Results slot IDs, site approval and Google CMP.
- 2026-12-24 (AdSense slots, SW `inzira-v92`): added Home slot `4429037730`
  and Results slot `9727622565`; AdSense remains disabled pending site
  approval and Google CMP.
- 2026-12-24 (SEO, SW `inzira-v93`): no change to data collection or
  retention; added robots/sitemap/structured data and landing FAQ. See
  `docs/42-seo-discovery.md`.
- 2026-12-24 (SEO guide pages, SW `inzira-v94`): added four static guide
  pages and Search Console verification file; no change to data collection or
  retention.
- 2026-12-24 (sign corrections, SW `inzira-v96`): switched 11 malformed exam
  signs and 16 teaching signs to original gazette/exam PNGs extracted from the
  official signs PDF; clarified 49 exam-sign meanings; no change to data
  collection or retention.
- Live Irembo check 2026-12-24: API flags `officerSuspended` /
  `partiallySuspended`, but the real form is reachable via the service-group
  modal. Worker navigation and NID entry step are calibrated; remaining steps
  need a supervised calibration with a consenting NID.
