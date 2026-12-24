# Irembo automation architecture (phase 11)

Status (2026-12-24): **phase-11 migration applied to production and web app
deployed (`inzira-v88`)**. The selector worker is runnable locally and supports
both Supabase REST (`service_role`, server-only) and a dedicated Postgres login
role (`DATABASE_URL`). It is **not yet hosted on an always-on container host**
and the live selector profile is **not calibrated** yet.

Live findings (2026-12-24, from the owner's HAR + live probe):

- Irembo's public API still reports `REGISTRATION_FOR_DRIVING_TEST` as
  `partiallySuspended: true` and IR2.DLT as `officerSuspended: true`
  (`Iyi serivisi irimo gukora.`), and direct navigation to the service route
  redirects to `all_services`.
- However the **real form is reachable** through the service-group modal:
  click the group in `all_services` → open the `.ng-input` combobox → choose
  the computer/paper option → click **Saba**. The form URL then loads
  `/user/citizen/service/rnp/registration_for_driving_license_test_provisional_{computer,paper}_based`.
- Because the flag is stale/partial, the worker preflight only blocks on
  `suspended`, `fullySuspended`, `discontinued` or non-`ACTIVE` services; it no
  longer blocks on `officerSuspended`.
- However, after entering a real consenting NID on the live form (step 1),
  the **Akarere (district) dropdown is empty** because Irembo's own
  `GET /irembo/rest/public/police/v2/request/schedule-locations` and
  `/schedule-categories` return `{"status":true,"data":[]}` for both
  computer-based and paper-based provisional test services. The form cannot
  proceed until Irembo returns locations. The worker preflight now checks this
  and fails with `irembo_no_schedule_locations` before launching a browser.
- The production selector profile is calibrated through navigation and the
  **National ID entry / `#next_btn`** step against the real page. Steps after
  the NID lookup remain provisional and `calibrated` stays `false` until Irembo
  restores locations and a supervised run completes the remaining steps.
- HAR analysis revealed the real API sequence (service/group, service/service,
  `generate-application_number`, office, `schedule-locations`, `server-time`,
  `record/external`, `police/v2/request/theory-exam/get-dl-by-national-id`)
  and submission endpoints in the public RNP chunk
  (`POST /public/police/v2/create/pdl-registration/{computer,paper}-based/application`).
  The HAR contains real National ID/licence data and is not committed or reused
  in tests.

## Decision

For the current stage, **selector-based background automation is the active
adapter** (`adapter_mode = 'automation'`). The product is built so the
server-side transport can later move to an official Irembo API
(`adapter_mode = 'api'`) without redesigning the learner UI, fee display,
request history or job lifecycle.

The selector research in `docs/39-irembo-intake-spec.md` is the basis for the
field order. **The live selector profile must be calibrated before real
submissions**; the worker fails closed while `calibrated` is false.

## Components

```text
Learner PWA (app.js + sync.js + irembo-adapters.js)
   |  reads catalog / submits request / reads own requests + job status
   v
Supabase (Postgres + RLS + RPCs)
   |  irembo_services      server-owned service catalog + adapter_mode
   |  irembo_requests      learner application (NID cleared when closed)
   |  irembo_jobs          queue: lease, attempts, billing_ref, sanitized errors
   |
   |  worker_claim_irembo_job / worker_update_irembo_job (service_role only)
   v
irembo-worker/ (Node + Playwright, Docker image, separate always-on host)
   |  selects adapter by job.adapter_mode / profile
   |  selectors/<profile>.json  (calibrated, versioned in repo)
   v
Official Irembo website (automation now)  -->  official Irembo API (later adapter)
```

## Adapter modes

| Mode | National ID | Job queue | Completion source | Current use |
|---|---|---|---|---|
| `automation` | required (16 digits) | yes | worker or admin | **active for theory test registration** |
| `api` | required (16 digits) | yes | API adapter / callback | future official API integration |
| `handoff` | not collected | no | admin | fallback / direct learner registration |

The browser reads `irembo_services.adapter_mode` and the adapter registry
(`irembo-adapters.js`) to decide whether to render the National ID field, which
adapter label to show, and how to present the request. The catalog and server
trigger own fees, mode and status; the client cannot choose a price.

## Fee model (current)

- **Official Irembo fee:** RWF 5,000 for provisional test registration (RWF
  10,000 for e-PDL, listed as coming soon). Paid by the learner **directly on
  Irembo** using the billing/payment reference returned by automation.
- **Inzira service fee:** RWF 1,000 for theory test registration, paid via the
  current MTN MoMo flow and verified by an admin before the job is queued.
- Inzira does **not** hold or settle the official Irembo fee in this phase. If
  the owner later wants one Inzira checkout for both fees, that needs a separate
  payment/settlement design (collection, reconciliation, refunds, accounting)
  and must not simply be merged into `amount`.

The UI shows the two fees as separate rows in the catalog, request form,
acknowledgement and request/admin cards.

## Request + job lifecycle

1. Learner selects an active service and fills preferences. Automation/API
   services also require the 16-digit National ID number.
2. Learner pays the Inzira service fee via MoMo and submits FT Id + payment phone.
3. `irembo_requests` insert trigger fills fees, `adapter_mode`, `status =
   pending` and requires a valid National ID for automation/api.
4. Admin verifies the service fee and calls `admin_decide_irembo_request(...,
   'in_progress')`. The RPC creates an `irembo_jobs` row (`queued`) for
   automation/api services. Handoff services get no job.
5. Worker claims one job with `FOR UPDATE SKIP LOCKED` (3-minute lease, max 5
   attempts after repeated timeouts), runs the selector profile, and reports:
   - `awaiting_payment` → learner sees the Irembo payment reference and pays
     RWF 5,000 directly on Irembo; admin marks completed once confirmed.
   - `completed` → RPC marks the request completed and clears National ID.
   - `awaiting_learner` → extra information/CAPTCHA needed; admin sees the
     sanitized message and can follow up.
   - `failed` → sanitized error code/message; admin can **Retry automation**
     (`admin_requeue_irembo_job`) or reject with a note.
6. Admin complete/reject clears National ID. Rejecting cancels active jobs so a
   running worker cannot finish a rejected request.

Job leases that expire are requeued if attempts < 5; otherwise they become
`failed` with `max_attempts`. Worker completion only updates requests still in
`in_progress` (rejected/cancelled requests cannot be revived).

## Security and privacy

- `irembo_jobs` has no browser insert/update/delete grant. `worker_claim_irembo_job`
  and `worker_update_irembo_job` are executable only by `service_role`; the
  service-role key lives only in the worker host environment.
- RLS on `irembo_jobs` allows a learner to select jobs for their own requests
  and admins to select all; no worker internals are exposed anonymously.
- Worker results are allowlisted (`resultKeys`); errors are scrubbed for
  National ID, phone and email before storage. Workers never store passwords,
  OTPs, cookies, raw HTML, screenshots, ID photos or vaccination certificates.
- National ID is cleared on completed/rejected and on worker completion.
- Public privacy notice section 5, FAQ article and Google Play Data safety draft
  are updated for the automation worker, job records and direct Irembo payment.
- **Compliance:** selector automation of a government portal still needs
  legal/terms review and, for scale, written Irembo approval. This build does
  not assume permission has been granted; see remaining work.

## Adding another service

1. Insert/update a row in `irembo_services` with fees, titles/descriptions in
   RW/EN/FR, `adapter_mode`, `automation_profile` and `status`.
2. Add `irembo-worker/selectors/<profile>.json` with steps and result allowlist;
   develop/test it against a mock page, then calibrate against the live site.
3. Add/extend the worker mock test and `tools/test_irembo_ui.js` expectations.
4. Keep `status = 'coming_soon'` until selectors are calibrated and the service
   is ready; then switch to `active`.
5. e-PDL is seeded as `coming_soon` (RWF 10,000 official; service fee and
   profile not set yet). Practical test registration is not added because its
   fee/flow is not verified.

## Upgrade path to official Irembo API

When Irembo partnership/API access is available:

1. Implement the API adapter server-side (worker `lib/adapters/api.js` or a
   Supabase Edge Function/backend) with the same queue/update contract:
   claim job → call Irembo API with server-only credentials → write sanitized
   result/billing reference/status.
2. Point the service row at `adapter_mode = 'api'` (and API profile/config).
3. Keep the same `irembo_requests`, `irembo_jobs`, RPCs, fee display and learner
   history; UI already hides/shows National ID and automation panels by adapter
   metadata and job status.
4. Calibrate/test the API sandbox, update privacy/Data safety wording if
   processing changes, and retire the selector worker for that service (or keep
   it as fallback with explicit admin control).
5. For any service where Inzira will collect the official fee too, add a
   separate official-fee ledger/payment step; do not reuse `amount`.

## Worker deployment requirements

- Host `irembo-worker/` on an always-on container host (Fly.io, Render,
  Railway, VPS) using its Dockerfile; Supabase Edge Functions/Vercel static
  hosting cannot run a full Chromium worker.
- Set `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `WORKER_ID`, optional
  `POLL_MS`, `CHROME_PATH`/Playwright image defaults. Never expose these to the
  browser.
- Calibrate `selectors/dlt_provisional_test.json` and set `calibrated: true`
  before enabling live submissions. `IREMBO_ALLOW_UNCALIBRATED=1` is for
  supervised debugging only.
- Ensure outbound access to Supabase and `irembo.gov.rw`; monitor failed jobs
  and `awaiting_learner` in the admin Irembo tab.

## Tests

- `node irembo-worker/test/worker_flow.test.js` (or `npm.cmd test` in
  `irembo-worker/`): real Playwright selector engine against a local mock page;
  queue result; uncalibrated fail-closed; API adapter isolation; error scrub.
- Phase-11 SQL scratch test: catalog, trigger fee normalization, RLS insert
  rules, NID masking/clearing, admin/job transitions, worker-only RPC grants,
  retry/cancel, API/handoff mode rows, rollback (not stored in repo; run before
  production apply).
- `node tools/test_irembo_ui.js`: static UI/i18n/migration/worker/privacy checks.
- Existing onboarding/school/mock/option-shuffle regressions.

## Current pending items

- Production phase-11 migration and web deploy (`inzira-v88`) — **done
  2026-12-24**.
- Host/deploy the worker on an always-on container service — not done; local
  worker can run with the dedicated `irembo_worker` Postgres role (EXECUTE only
  on the two worker RPCs, no table privileges).
- Wait for Irembo to restore schedule locations/categories; its API currently
  returns `data: []` for both modes, leaving Akarere empty.
- Then complete selector calibration from the NID lookup step onward with a
  supervised run using a consenting learner's National ID (the HAR's personal
  NID and the live-test NID were not stored); set `calibrated: true` only after
  that.
- Run a supervised live submission with owner-approved test details before
  enabling normal traffic.
- Hosted worker needs monitoring/alerts for failed jobs and support runbook.
- Legal/terms review of selector automation; pursue Irembo API partnership for
  the long-term upgrade.
