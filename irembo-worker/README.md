# Inzira Irembo automation worker

Server-side queue worker for the **automation** adapter. It claims one
`irembo_jobs` row at a time, runs the selector profile through Playwright, and
reports a sanitized result back to Supabase.

This directory is intentionally excluded from the static Vercel deployment and
Vercel ignores it (`.vercelignore`). The service-role key stays in the worker
host environment only.

## What it does

- Polls `worker_claim_irembo_job(p_worker_id)` (Postgres RPC, `service_role`
  only).
- Runs the selector profile in `selectors/<profile>.json` with Playwright
  against the job's sanitized request data.
- Reports `running` / `awaiting_payment` / `awaiting_learner` / `completed` /
  `failed` through `worker_update_irembo_job(...)`.
- When a job completes, the RPC marks the request completed and clears the
  National ID number.
- Never stores Irembo passwords, OTPs, cookies, screenshots, raw HTML, ID
  photos, vaccination certificates or full request payloads in job results.

## Local setup

```powershell
cd irembo-worker
npm.cmd install
npm.cmd test
```

The test starts a local mock Irembo page, runs the real Playwright selector
engine headlessly against it, checks the returned billing reference and queue
updates, and verifies that the live selector profile fails closed while it is
uncalibrated.

To run against Supabase, use either queue mode in `.env`:

```powershell
Copy-Item .env.example .env
# Option A (hosted): SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY (service_role is
#   server-only; never put it in the browser).
# Option B (local/self-hosted): DATABASE_URL with a dedicated login role that
#   has CONNECT + USAGE on public and EXECUTE on the two worker RPCs only
#   (no table privileges). Example:
#   postgresql://irembo_worker.PROJECT_REF:PASSWORD@aws-0-eu-central-1.pooler.supabase.com:5432/postgres
node --env-file=.env index.js
```

The worker supports both queue clients in `lib/supabase.js` with the same
queue contract. `pg` is installed for `DATABASE_URL` mode.

## Live preflight

`selectors/dlt_provisional_test.json` includes a preflight check against
Irembo's public service-group API. Before launching a browser, the worker
checks the IR2.DLT services and fails with `irembo_service_suspended` only when
Irembo marks them suspended, discontinued or not `ACTIVE`. The API's
`officerSuspended` / `partiallySuspended` flags are currently set even though
the real form is reachable through the group modal, so those flags are not
treated as a hard block.

Live calibration status (2026-12-24): navigation through the group modal
(`all_services` → group link → `.ng-input` combobox → computer/paper option →
**Saba**) and the National ID entry step (`input[placeholder*="indangamuntu"]`
→ `#next_btn`) are verified against the real site. The preflight also calls
Irembo's `schedule-locations` endpoint; currently it returns `data: []` for
both modes, so the live form's Akarere dropdown is empty and the worker fails
closed with `irembo_no_schedule_locations`. Steps after the NID lookup remain
provisional and `calibrated` stays `false` until Irembo returns locations and a
supervised run completes calibration.

## Live selector calibration (required before real submissions)

`selectors/dlt_provisional_test.json` is derived from the public Irembo help
articles and the live RNP route chunk (`/user/citizen/service/rnp/registration_
for_driving_license_test_provisional_{computer,paper}_based`) and is marked
`"calibrated": false`. The worker refuses to run that profile until:

1. In a supervised window, navigate the live Irembo flow and record the real
   selectors for each step (selectors can be CSS, label, role, text,
   placeholder or testId objects — see `lib/automation.js`).
2. Replace the placeholder steps in `selectors/dlt_provisional_test.json` and
   set `"calibrated": true`.
3. Run a supervised end-to-end request with test data before enabling normal
   traffic.

`IREMBO_ALLOW_UNCALIBRATED=1` exists only for supervised debugging; do not set
it in normal production.

## Supported step actions

`goto`, `waitFor`, `waitForText`, `click`, `fill`, `select`, `check`,
`uncheck`, `press`, `waitForUrl`, `set`, `extractText`, `extractPattern`.

Template values use `{{field}}`, for example `{{national_id}}`,
`{{exam_language}}`, `{{preferred_date}}`, `{{baseUrl}}`, `{{job_ref}}`.

## Deployment

Use `Dockerfile` (based on the official Playwright image) on any always-on
container host (Fly.io, Render, Railway, a VPS, etc.). Required environment
variables are in `.env.example`. The worker needs outbound access to your
Supabase project and to `irembo.gov.rw`.

The worker is stateless: scale to one or more replicas; claims use
`FOR UPDATE SKIP LOCKED` and a 3-minute lease. Stale leases are retried up to
5 attempts and then marked failed for admin review.

## Data and privacy rules

- The worker only receives request data from `worker_claim_irembo_job`; it
  must never write the National ID into `result`, `error_message`, logs or
  artifacts.
- Errors are scrubbed for National ID, phone and email before being sent to
  the database (`lib/runner.js`).
- `awaiting_payment` jobs expose the Irembo billing reference and payment
  instructions to the learner. The official Irembo fee is paid by the learner
  on Irembo; the worker does not collect or hold it.
- If Irembo asks for a CAPTCHA or extra learner step, fail with
  `needs_learner`/`captcha_required` so the request becomes `awaiting_learner`
  and an admin can follow up.

## Upgrade path to an official Irembo API

The database, app UI and adapter registry (`../irembo-adapters.js`) are built
around `adapter_mode`:

- `automation` (now): this worker claims jobs and drives selectors.
- `api` (later): implement `lib/adapters/api.js` or a server-side API handler
  with the same queue contract, then switch the service's
  `irembo_services.adapter_mode` to `api` and `automation_profile` as needed.
  The web UI already reads fees, National ID collection requirements and
  adapter labels from the catalog, and the job/status model stays the same.
- `handoff`: no job is created; the learner completes the registration
  directly on Irembo.

Do not put API secrets in the browser app; API calls must stay server-side or
in the worker.
