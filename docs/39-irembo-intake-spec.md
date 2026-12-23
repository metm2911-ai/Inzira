# Irembo intake flow — verified selector/fields and implementation

Status: **Phase 1 implemented in the web app (theory/provisional test
registration only).** Production DB migrations phase 9 and phase 10 are
applied; web deploy and Android rebuild are pending owner approval.

Sources (checked 2026-12-23):

- IremboGov public API: group `REGISTRATION_FOR_DRIVING_TEST` and
  `APPLICATION_FOR_DRIVING_LICENSE` via
  `https://irembo.gov.rw/irembo/rest/public/service/group` (header `groupCode`).
- IremboGov Help Centre, "How to Register for the Provisional Driving Test"
  (modified 7 Oct 2026):
  https://support.irembo.gov.rw/en/support/solutions/articles/47001234512-how-to-register-for-the-provisional-driving-test
- "FAQs about Registration for Provisional Driving Test" (modified 29 Apr 2026):
  https://support.irembo.gov.rw/en/support/solutions/articles/47001234514-faqs-about-registration-for-provisional-driving-test
- "Everything you need to know about getting your e-Provisional Driving
  License" (modified 7 Oct 2026):
  https://support.irembo.gov.rw/en/support/solutions/articles/47001241773-everything-you-need-to-know-about-getting-your-e-provisional-driving-license
- "FAQ About Application for e-Provisional Driving License" (modified 17 Jul
  2026):
  https://support.irembo.gov.rw/en/support/solutions/articles/47001236263-frequently-asked-questions-about-application-for-e-provisional-driving-license

## 1. Selector path and fields: provisional driving test registration

**Irembo path:** Police → Registration for Driving Test → select
**"Registration for driving test - provisional paper based or computer based"**
→ Apply.

**Service facts (public Irembo API + help article):**

- Application code: `IR2.DLT` (computer-based and paper-based entries share the
  code; group `REGISTRATION_FOR_DRIVING_TEST`).
- Owner: Rwanda National Police (RNP).
- Fee: **RWF 5,000**; processing time: **1 day**.
- Payment billing number expires in **8 hours**; an unpaid slot is released.
- Test languages: **Kinyarwanda, English, French**.
- Test modes: **computer-based** or **paper-based**.
- Eligibility: Rwandan National ID, **16 years and above**; a valid phone
  number and/or email; passport or national-ID replacement certificate is not
  accepted for the test. Can apply with or without an Irembo account.
- Slots are limited per day and first-come-first-served; if the preferred slot
  is unavailable, choose another date.
- USSD is **not** available for this registration — website only.

**Fields selected on Irembo (in order):**

1. **Applicant national ID number** (required; the applicant's details are
   displayed for confirmation).
2. **Preferred exam language**: Kinyarwanda / English / French.
3. **Preferred district**.
4. **Available slot**: filter by **Date**, **Time range**, **Test center**;
   choose a date → Next. (Slot availability is live on Irembo.)
5. **Phone number** and/or **email address** — the phone number must be linked
   to the applicant's National ID (dial `*125#` to check). Confirm the
   information with the verification checkbox → Submit.
6. Billing number (`88.`) generated; pay within 8 hours. After payment, SMS/
   email confirms test date and centre.
7. Inzira must **never** ask for the applicant's Irembo password or OTP; an
   Inzira admin enters the application manually only with the learner's
   submitted details and consent.

**Flag:** the FAQ (modified Apr 2026) also lists a **valid COVID-19 vaccination
certificate** among requirements; the How-to article (Oct 2026) does not
mention it. Owner decision (2026-12-24): **not enforced** in Inzira; never ask
for or store the certificate.

## 2. Follow-on service: e-Provisional Driving Licence (e-PDL)

**Not in phase 1.** Kept here for later scoping.

**Irembo path:** Police → Application for Driving License → select
**"Application for Provisional Driving License"**.

- Application code: `IR2.DLPA` (group `APPLICATION_FOR_DRIVING_LICENSE`).
- Fee: **RWF 10,000**; processing: **instant** (digital certificate).
- Eligible: Rwandan citizen who passed the provisional driving test, **18+**;
  must apply within **2 years** of passing.
- Pass marks: **60%+** at Busanza Automated Test Center; **12/20** at other
  centres.
- Registration code (if lost): dial `*909#`; billing number expires in 30 days.
- Can apply with or without an Irembo account; apply via website or USSD `*909#`.
- **Fields selected on Irembo:**
  1. Choose **National ID number** or **registration code**.
  2. If National ID is used, Irembo shows registration code(s) linked to it;
     select the valid one. If registration code is used, applicant details for
     that code are shown.
  3. Verify displayed applicant information.
  4. Enter **phone number and/or email address** (FAQ says email required; How-to
     says phone and/or email — confirm current rule). Phone must be linked to
     the National ID (`*125#`).
  5. Check the verification box → Submit; pay RWF 10,000; download the
     e-PDL from the Irembo profile (or receive by email).

## 3. Owner decisions (resolved 2026-12-24)

1. **Scope:** phase 1 is **provisional driving test registration only**
   (`IR2.DLT`). Practical test registration and e-PDL (`IR2.DLPA`) are not
   included yet.
2. **Division of labour:** the learner submits details in Inzira; an Inzira
   admin registers the learner on Irembo using those details; Irembo sends the
   learner a payment prompt on their phone; the learner pays **RWF 5,000**
   directly to Irembo. Inzira charges a separate **RWF 1,000** service fee by
   MTN MoMo (FT Id verified by an admin).
3. **National ID:** approved for collection as a **number only** in the Inzira
   request, admin-only access, automatically cleared when the request is
   completed or rejected. No ID photo/copy. Privacy notice and Play Data safety
   updated (local files; deploy/store update pending approval).
4. **COVID-19 certificate:** not enforced; never collected.
5. **Service fee/refunds:** RWF 1,000 manual service fee. An admin can reject
   a request with a note (for example if the slot is unavailable or payment
   cannot be verified). There is no automated refund flow; refund/credit
   handling is manual via the owner/support and must not be promised in-app
   beyond the published terms.

## 4. Implemented Inzira flow (phase 1)

Entry points: Home → "What next", Mocks, and Settings → Help. Screen route is
`irembo` in `app.js`; data wrapper is `sync.js`. Requires sign-in and internet
(offline fails closed with a retry button; nothing is cached locally).

Learner form fields:

- National ID number (16 digits, required).
- Exam language: Kinyarwanda / English / French.
- Test mode: computer-based / paper-based.
- Preferred district (required) and preferred test centre (optional).
- Preferred date (today or later) and time preference (any / morning /
  afternoon); optional alternative date (on or after preferred date).
- Contact phone (required; note it must be linked to the National ID on Irembo)
  and optional email; optional note to admin.
- RWF 1,000 service-fee MoMo payment details: FT Id (transaction reference) and
  payment phone.
- Mandatory acknowledgement checkbox (not Irembo/Police, admin uses National ID
  and details to register on Irembo, RWF 5,000 paid by learner on Irembo,
  RWF 1,000 is a service fee only, no password/OTP/ID photo/vaccination
  certificate).

Never collected: Irembo password, OTP, ID photo/copy, vaccination certificate.

Request statuses:

- `pending` — learner submitted; awaiting admin verification of the RWF 1,000
  service fee.
- `in_progress` — admin confirmed the service-fee payment; admin registers the
  learner on Irembo using the submitted details. Learner sees "Payment
  confirmed — in progress".
- `completed` — admin confirms registration is done (learner has paid Irembo
  and has the test date/centre). **National ID number is cleared
  automatically.**
- `rejected` — admin must include a note. **National ID number is cleared
  automatically.**

One MoMo FT Id can back only one non-rejected request. A learner with a
`pending` or `in_progress` request sees its details (National ID masked) and
cannot submit another until it closes. History is visible below.

Admin console → **Irembo** tab: pending badge, filters by status/all, learner
name (from profiles), full request details including National ID while the
request is open, note field, and actions: Confirm payment (`pending` →
`in_progress`), Mark completed (`in_progress` → `completed`), Reject
(`pending`/`in_progress` → `rejected`, note required). Safety banner reminds
admins never to ask for ID photos, Irembo password/OTP or vaccination
certificate, and to use the National ID only to register the learner on Irembo.

## 5. Database and security

- `supabase/migrations/2026-12-24-phase9-irembo-intake.sql`: creates
  `public.irembo_requests`, indexes, RLS, `admin_decide_irembo_request`, FAQ
  article. Rollback file alongside.
- `supabase/migrations/2026-12-24-phase10-irembo-national-id.sql`: adds
  `national_id`, format constraint, requires it on insert, updates policy/RPC to
  clear it on `completed`/`rejected`, and updates the FAQ article text.
  Rollback file alongside.
- RLS: learners can insert only their own `pending` request with amount 1000
  and no admin/review fields, and select only their own rows; admins can select
  all rows via `public.is_admin()`. No learner update/delete policy or grant.
  Status changes only through the security-definer admin RPC. Schools have no
  access to `irembo_requests`.
- `sync.js` wrappers: `submitIremboRequest`, `listIremboRequests`,
  `adminDecideIremboRequest`.
- RPC guards: admin only; valid transitions only; completion requires
  `in_progress`; rejection requires a non-empty note; closed requests cannot be
  changed; National ID cleared on any terminal transition.
- Scratch-DB tests passed for phase 9 and phase 10 (insert constraints, RLS
  own/admin, role restrictions, transitions, duplicate FT Id, FAQ update).
- Production phase 9 + phase 10 were applied on 2026-12-24; no rows existed in
  `irembo_requests` at the time.

## 6. Disclaimer copy (in-app, trilingual)

The live app strings are the source of truth (`iremboOfficialBody`,
`iremboFeeBody`, `iremboSub`, `iremboAckLabel`, `adminIremboSafety` in
`app.js`). Core promises:

- Inzira is not Irembo or the Rwanda National Police and does not guarantee a
  slot, date, pass or licence.
- Irembo official fee: RWF 5,000, paid by the learner directly on Irembo from
  the prompt sent to their phone.
- Inzira service fee: RWF 1,000, separate from Irembo, for manual registration
  help only.
- Admin uses the National ID number and submitted details to register the
  learner on Irembo; National ID is cleared when the request closes.
- Never send an Irembo password/OTP, ID photo/copy, or vaccination certificate.

## 7. Remaining work

- Owner approval before production web deploy (`inzira-v87`) and before any
  Android rebuild/release containing the Irembo screens.
- After deploy: verify live privacy notice and SW cache update.
- Optional later phases: practical test registration and e-PDL; no UI or schema
  work started for either.
- Refund/credit operational policy for rejected requests is still manual and
  should be documented for support before scale.
