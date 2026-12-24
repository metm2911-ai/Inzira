# Irembo intake flow — verified selector/fields and phase-11 status

Status (2026-12-24): **Phase 11 migration applied to production and web app
deployed (`inzira-v88`).** Worker selector automation code + local Postgres
queue mode are ready; always-on worker hosting and live selector calibration
are still pending. Live probe + HAR show the IR2.DLT form is reachable via the
service-group modal even though the API flags `partiallySuspended` /
`officerSuspended`. Worker navigation and the National ID entry step are
calibrated against the real page; steps after the NID lookup still need a
supervised calibration with a consenting learner's NID. Architecture and
upgrade path: `docs/40-irembo-automation-architecture.md`.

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
7. Inzira must **never** ask for the applicant's Irembo password or OTP; the
   automated worker uses only the learner's submitted details.

**Flag:** the FAQ (modified Apr 2026) also lists a **valid COVID-19 vaccination
certificate** among requirements; the How-to article (Oct 2026) does not
mention it. Owner decision (2026-12-24): **not enforced** in Inzira; never ask
for or store the certificate.

## 2. Follow-on service: e-Provisional Driving Licence (e-PDL)

Seeded in the catalog as **coming soon** (official fee RWF 10,000; no service
fee or automation profile yet). Not open for requests.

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
  4. Enter **phone number and/or email address** (FAQ says email required;
     How-to says phone and/or email — confirm current rule). Phone must be
     linked to the National ID (`*125#`).
  5. Check the verification box → Submit; pay RWF 10,000; download the
     e-PDL from the Irembo profile (or receive by email).

## 3. Owner decisions (updated for phase 11, 2026-12-24)

1. **Scope:** provisional driving test registration (`IR2.DLT`) is the first
   active service. e-PDL is cataloged as coming soon. Practical test
   registration is not added (fee/flow not verified).
2. **Transport:** **selector-based background automation** is the foundation
   for now, implemented behind an adapter (`automation`), with an upgrade path
   to an official Irembo API (`api`) later. Handoff mode exists in the adapter
   registry/schema as a fallback.
3. **Division of labour:** learner submits details in Inzira; Inzira's
   server-side worker fills and submits the Irembo application using selectors.
   The learner pays the **RWF 5,000 official fee directly on Irembo** using the
   payment reference produced by automation; Inzira charges a separate
   **RWF 1,000 service fee** via MoMo (FT Id verified by an admin). Official
   fees are not held or settled by Inzira in this phase.
4. **National ID:** number only (16 digits), required for automation/API
   adapters, admin/automation-operator access only, automatically cleared when
   the request is completed or rejected. No ID photo/copy.
5. **COVID-19 certificate:** not enforced; never collected.
6. **Service fee/refunds:** RWF 1,000 manual service fee confirmed by admin;
   retry/reject handled manually; no automated refund flow, and in-app copy
   does not promise refunds beyond published terms.

## 4. Implemented Inzira flow (phase 11)

Entry points: Home → "What next", Mocks, and Settings → Help. Route `irembo`
in `app.js`; data wrappers in `sync.js`; adapter metadata in
`irembo-adapters.js`. Requires sign-in and internet; offline fails closed with
retry/refresh.

1. Learner opens **Irembo services** (catalog from `irembo_services`).
   - Theory test registration shows: **Official Irembo fee RWF 5,000 — paid on
     Irembo** and **Inzira service fee RWF 1,000 — paid in Inzira**.
   - e-PDL shows "Coming soon", official fee RWF 10,000, disabled button.
2. Learner starts the active service and fills:
   - National ID number (16 digits; rendered only when adapter needs it)
   - Exam language, test mode, preferred district, optional centre, preferred
     date/time, optional alternative date
   - Contact phone, optional email, optional notes
   - MoMo FT Id and payment phone for the Inzira service fee
   - Dynamic acknowledgement showing the official and service fees separately.
3. Learner submits. Status `pending`: an admin verifies the RWF 1,000 service
   fee. One open request per learner is enforced in the UI.
4. Admin → **Irembo** tab: pending badge, filters, learner name, full request
   details (full National ID while open), catalog service/fees, automation job
   status, note field and actions:
   - **Confirm fee & start** (`pending` → `in_progress`) creates the automation
     job.
   - **Retry automation** appears when a job failed.
   - **Mark completed** (`in_progress` → `completed`) or **Reject** (note
     required) clears the National ID; rejection cancels active jobs.
5. Worker processes job and updates status:
   - `queued`, `claimed`, `running` → learner sees automation progress.
   - `awaiting_payment` → learner sees **Irembo payment reference** (copyable),
     payment instructions and the official fee; learner pays RWF 5,000 directly
     on Irembo; admin confirms completion once paid.
   - `failed` / `awaiting_learner` → sanitized message shown to admin (and
     general support message to learner); admin can retry or reject.
   - `completed` → request completed and National ID cleared automatically.
6. Learner request history shows closed requests (National ID cleared) and the
   catalog is available again.

Never collected: Irembo password, OTP, ID photo/copy, vaccination certificate.

## 5. Database and security (phase 11 migration)

File: `supabase/migrations/2026-12-24-phase11-irembo-automation-foundation.sql`
(+ rollback). Scratch-DB tests passed for phase 9, 10, 11 and rollback.

- `irembo_services`: catalog (`official_fee_rwf`, `service_fee_rwf`,
  `adapter_mode in (automation, api, handoff)`, `automation_profile`,
  `external_url`, `status`, trilingual title/description, `sort_order`).
  Public read-only via grant + RLS select; no browser writes.
  Seeded: `theory_test_registration` active (5000/1000, automation,
  `dlt_provisional_test`), `epdl` coming soon (10000, no service fee/profile).
- `irembo_requests` additions: `service_code` FK, `official_fee_rwf`,
  `adapter_mode`, `integration_ref`, `integration_payload`, `last_synced_at`.
  `BEFORE INSERT` trigger `irembo_requests_apply_service` copies server-owned
  fees/mode/status from the catalog, rejects inactive/unknown services and
  requires a 16-digit National ID for automation/api; handoff clears it.
  RLS insert policy enforces own user, pending/no-admin fields, catalog fees,
  matching adapter mode and National ID rules. Learners have select+insert
  only; no update/delete grant.
- `irembo_jobs`: `queued | claimed | running | awaiting_payment |
  awaiting_learner | completed | failed | cancelled`, attempts (0–20), lease
  fields, `billing_ref`, `payment_instructions`, sanitized `result` JSON,
  `error_code`, `error_message`. RLS select-own/admin only; no browser writes.
- RPCs:
  - `admin_decide_irembo_request`: keeps phase-10 transitions; enqueues a job
    on `pending → in_progress` for automation/api; syncs job completion/cancel
    on request completed/rejected; clears National ID on terminal states.
  - `admin_requeue_irembo_job`: admin-only retry for `failed`/`awaiting_learner`.
  - `worker_claim_irembo_job`: `service_role` only; reaps/requeues expired
    leases, `FOR UPDATE SKIP LOCKED`, 3-minute lease, max 5 attempts, returns
    request data (including National ID) to the worker.
  - `worker_update_irembo_job`: `service_role` only; validates worker
    ownership and active status; stores sanitized result/billing reference;
    on `completed` marks request completed and clears National ID.
- FAQ article updated for automated worker, direct Irembo fee separation,
  National ID clearing and never-ask rules.

## 6. Automation worker and selector calibration

Directory: `irembo-worker/` (excluded from Vercel deploy). See
`irembo-worker/README.md` and `docs/40-irembo-automation-architecture.md`.

- Node + `playwright-core` worker using the system Chrome (Windows dev) or
  Docker Playwright image; claims jobs via service-role RPC; runs selector
  profile JSON through a template/step engine; reports sanitized outcome.
- `selectors/dlt_provisional_test.json` is a research-derived field flow marked
  `"calibrated": false`. The worker refuses to run it live until calibrated;
  `IREMBO_ALLOW_UNCALIBRATED=1` is for supervised debugging only.
- Local mock test (`npm.cmd test` in `irembo-worker/`) runs the real selector
  engine against a local mock Irembo page, verifies billing reference output,
  queue update, uncalibrated fail-closed, API-mode isolation, error scrubbing
  and missing-profile handling. All 6 assertions passed locally.
- Live Irembo probe + owner HAR (2026-12-24) confirmed:
  - dynamic Angular SPA with `X-Frame-Options: SAMEORIGIN`;
  - actual RNP route slugs:
    `/user/citizen/service/rnp/registration_for_driving_license_test_provisional_computer_based`
    and `..._paper_based`;
  - direct URL navigation redirects to `all_services`; the real path is the
    group modal: click the group link → open `.cdk-overlay-container .ng-input`
    → choose the computer/paper option → click **Saba**;
  - the first form step has `input[placeholder*="indangamuntu"]` and
    `#next_btn`; the header flags `officerSuspended: true` /
    `partiallySuspended: true` are stale because the form itself works;
  - API sequence from HAR: `service/group` → `service/service` →
    `application/check-pending/config/.../exist` →
    `knowledge-base/get-service-knowledge-base` → `config/maintenance/services`
    → `request/generate-application_number` → `office/service` / `office/` →
    `police/v2/request/schedule-locations` → `service/server-time` →
    `record/external` → `police/v2/request/theory-exam/get-dl-by-national-id`;
  - public RNP chunk exposes submission endpoints:
    `POST /irembo/rest/public/police/v2/create/pdl-registration/computer-based/application`
    and `.../paper-based/application` (not yet exercised; HAR stops at NID
    lookup).
- Worker preflight no longer blocks on `officerSuspended`; only real
  suspension/discontinued/non-ACTIVE states block, plus a schedule-location
  check. Navigation + NID entry step are calibrated live; the profile remains
  `calibrated: false`.
- Live supervised step-1 test (2026-12-24): after a consenting user entered
  their NID and chose language, the Akarere dropdown was empty. Irembo's own
  `/police/v2/request/schedule-locations` and `/schedule-categories` APIs return
  `{"status":true,"data":[]}` for both computer and paper modes, so the real
  form cannot proceed. Worker preflight now returns
  `irembo_no_schedule_locations` in this state.

## 7. Remaining work / approvals

- Production migration + web deploy — done 2026-12-24.
- Host the worker on an always-on container service; local mode uses the
  dedicated `irembo_worker` DB role (`DATABASE_URL`) with EXECUTE only on the
  worker RPCs.
- Finish live selector calibration after the NID lookup step with a consenting
  learner's NID, then run a supervised real submission before normal traffic.
- Live E2E after calibration (real learner data with consent or owner-approved
  test details), then cleanup.
- Legal/terms review of selector automation and Irembo API partnership for the
  later `api` upgrade; payment/settlement design if official fees will ever be
  collected by Inzira.
