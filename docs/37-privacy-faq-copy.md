# FAQ copy, privacy notice and retention decisions

Date: 2026-12-24 · SW `inzira-v87`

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
- **Irembo article (phase 10, 2026-12-24)**: learner submits National ID
  number and test preferences in Inzira; an Inzira admin registers the learner
  on Irembo; Irembo sends a RWF 5,000 payment prompt to the learner; Inzira
  charges a separate RWF 1,000 service fee. Never ask for an Irembo
  password/OTP, ID photo or vaccination certificate. Applied via
  `2026-12-24-phase10-irembo-national-id.sql` (rollback available).

## Irembo registration help data (phase 10)

- Collected: National ID number (16 digits, number only), exam language, test
  mode (computer/paper), preferred district, optional test centre, preferred
  date/time and optional alternative date, contact phone, optional email,
  optional notes, MoMo service-fee phone and FT Id, status, admin messages and
  timestamps.
- Access: only Inzira admins can see another learner's request; school staff
  never see it. Learners see their own request with the National ID masked.
- Retention: the National ID number is cleared automatically by
  `admin_decide_irembo_request` when the request is completed or rejected; the
  rest of the request stays for accounting/fraud/dispute handling and is
  deleted with the account or within 30 days after a verified deletion request.
- Never collected: ID photo/copy, Irembo password or OTP, vaccination
  certificate.
- Irembo is a separate government service; details are entered on Irembo at
  the learner's request and processed under Irembo's terms.
- Official fee: RWF 5,000 paid by the learner directly to Irembo after the
  admin registers them. Inzira service fee: RWF 1,000, verified via FT Id.

## Public privacy notice

- Page: `privacy/index.html` → `/privacy/` (RW default, EN/FR switch).
- Linked from: app **Settings → Help → Privacy notice**, the landing/download
  footer (`footPrivacy`), and linked internally to `/` and `/download/`.
- Contact route uses the existing **Help → Support** inbox or the WhatsApp
  community (no new email/phone invented).

## Retention and deletion rules (now stated publicly)

| Data | Retention |
|---|---|
| On-device data | Until erased in Settings → Erase all data or app/browser data is cleared |
| Account, profile, progress, mock results, answers, certificates, notification reads | While account is active; deleted within 30 days after a verified deletion request |
| School seat records | While active; closed and hidden from the school after leaving/removal; deleted with account or on request |
| Payments/receipts | As needed for accounting, tax, fraud prevention or disputes; otherwise deleted within 30 days after a verified request |
| Irembo help requests | National ID number cleared automatically when completed or rejected; remaining request data kept for accounting, fraud prevention or disputes and deleted with the account or within 30 days after a verified request |
| Support conversations | Deleted within 30 days after a verified request or after 24 months of inactivity |
| Product events | Up to 12 months, then deleted; earlier deletion on request |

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
- 2026-12-24: added Irembo registration-help data, admin-only access,
  automatic National ID clearing, sharing with Irembo at the learner's request
  and retention; corrected minor eligibility wording (provisional test 16+,
  e-PDL 18+). Local file updated; production deploy requires approval.
