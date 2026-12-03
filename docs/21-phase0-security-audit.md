# Phase 0 — security foundation audit

Date: 2026-12-03 · Version: `0.26.0-pilot` · SW `v41`

This is the before/after record for the Phase 0 access-control fix.

## 1. What was wrong before

The app was offline-first and the learning flow worked, but entitlement was not
secure.

### Critical: learner could make themselves admin

`public.profiles` had:

```sql
grant select, insert, update on public.profiles to authenticated;

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);
```

RLS limited the row but not the columns, and the grant was table-wide. Any
signed-in learner could `PATCH /rest/v1/profiles?id=eq.<self>` with:

```json
{ "plan": "full", "plan_expires": "2099-01-01", "role": "admin" }
```

Once `role = 'admin'`, `is_admin()` was true, so the admin policies exposed the
whole learner directory and all payment records.

### Client-side entitlement

`isFull()` trusted three editable sources:

```js
(u && u.plan === "full") || state.premium || cloudPlan() === "full"
```

- `authUser().plan` came from Supabase `user_metadata`, which the user can edit.
- `state.premium` and `state.school` were `localStorage` values.
- `cloudPlan()` read `inzira.plan.v1` / `inzira.plan.expires.v1` from
  `localStorage`.

### School codes were public and unenforced

- `data/schools.js` shipped to every browser.
- `applySchool()` checked only the static code, not an account or seat.
- `seats` was reported, never enforced.
- `profiles.school_code` was written by the client.

### Full bank was public

`data/bank.js` (119 KB, 394 questions with the correct answer index) and every
image were precached by the service worker. The UI hid premium content; the
data was already on the device.

## 2. What Phase 0 changes

Migration: `supabase/migrations/2026-12-03-phase0-security.sql`.

### Database

| Control | Before | After |
|---|---|---|
| `INSERT` on profiles (authenticated) | granted on every column | **revoked** |
| `UPDATE` on profiles (authenticated) | granted on every column | **only `name`, `phone`** |
| `profiles_insert_own` policy | present | **dropped** |
| `profiles_update_own` | `using (auth.uid() = id)` | `using` + `with check` own row |
| `plan`, `plan_expires`, `role`, `school_code` | client-writable | server-owned |
| Trigger | none | `profiles_guard` blocks protected columns |

New server functions:

- `get_entitlement(p_device_id)` — returns `full`, `source`, `plan`,
  `planExpires`, `school`, `schoolName`, `schoolExpires`, `offlineUntil`,
  `serverTime`.
- `redeem_school_code(p_code)` — validates the temporary server-side allowlist,
  prevents switching schools, sets `school_code` server-side.
- `school_code_info(p_code)` — the Phase 0 bridge for the two pilot codes. It
  is intentionally not callable by the browser.

The client can still read its own profile and, for an admin, the directory.

### App

- `isFull()` now returns `entitlementActive()` only.
- The server entitlement is cached for `offlineUntil` (up to 14 days) and
  refreshed through `get_entitlement()` on sign-in and app start.
- `inzira.plan.v1`, `inzira.plan.expires.v1`, `state.premium` and `state.school`
  are deleted on load; they no longer unlock anything.
- `data/schools.js` is no longer loaded or precached.
- School join links store a pending code and redeem it server-side after
  sign-in; a code alone does not unlock a device.
- `sync.updateProfile()` uses a PATCH restricted to `name` / `phone`.
- Name/phone now sync to the server profile (`saveProfile`).
- A **Refresh access** button re-fetches the entitlement on demand.

### Intentionally kept

- `approve_payment` still extends `plan_expires` through a security-definer
  function and is covered by the trigger.
- Payment rows, progress sync and the admin console are unchanged.

## 3. Before/after evidence

Pre-migration grants (authenticated):

```
INSERT  created_at, id, name, phone, plan, plan_expires, role, school_code
UPDATE  created_at, id, name, phone, plan, plan_expires, role, school_code
```

Post-migration grants (authenticated):

```
UPDATE  name, phone
```

Real HTTP tests with a temporary Supabase user:

| Attempt | Result |
|---|---|
| `PATCH {plan: "full"}` | `403 42501 permission denied` |
| `PATCH {role: "admin"}` | `403 42501 permission denied` |
| `PATCH {school_code: "INZIRA2026"}` | `403 42501 permission denied` |
| `POST` profile row | `403 42501 permission denied` |
| `PATCH {name, phone}` | `204` |
| `get_entitlement` as free user | `200`, `full: false` |
| `redeem_school_code("KIGALI01")` | `200`, `ok: true` |
| `get_entitlement` after redeem | `200`, `full: true`, `source: "school"` |

Database transaction tests: `tools/phase0_security_tests.py` — **14 passed,
0 failed**.

Client tests (local server):

- old `inzira.plan.v1 = "full"`, `state.premium = true`,
  `state.school = "KIGALI01"` alone: **14 / 16 lessons locked** (no unlock).
- cached server entitlement with a future `offlineUntil`: **0 / 16 locked**.
- cached entitlement with a past `offlineUntil`: **14 / 16 locked**.
- `?school=KIGALI01` without an account: pending code stored, sign-in message,
  no unlock.
- fake server `redeem_school_code` + `get_entitlement`: input hidden, school
  name shown, **0 / 16 locked**.
- sign-out: entitlement cleared, **14 / 16 locked**.

## 4. What can still be bypassed

These are known and accepted for Phase 0.

1. **The full bank is still downloadable.** Removing it needs the Phase 0.5
   content-separation work described below.
2. **The cached entitlement lease is not cryptographically signed.** A
   determined user can edit `inzira.entitlement.v1` to extend `offlineUntil`.
   The next online call corrects it, but offline tampering is possible. Signing
   needs an Edge Function or a signing-capable extension; this project has
   neither today.
3. **Determined users can still extract content** they are entitled to see.
   Perfect offline DRM is not possible in a static PWA.
4. **School seat limits are not enforced yet.** `redeem_school_code` validates
   the code, not the number of students. Phase 3 adds seats.
5. **A shared school code still works** for anyone who has it. Phase 3 adds
   membership and seat accounting.
6. **A determined user can mint a paid claim** by inserting a pending payment
   row; the admin verifier is the control. Direct approve still exists and
   should be tightened later.

## 5. Phase 0.5 — content separation plan (not implemented yet)

> Implemented in `0.27.0-pilot`; see `docs/22-phase05-content-lease.md` for the
> implementation and evidence. The plan below is kept as the design record.

Goal: anonymous visitors should not download all 394 questions and answers.

Proposed shape:

- **Free bundle (public):** the 20 questions needed for the free mock + the
  free sample, 2 lessons, 10 signs and their images.
- **Premium bundle (encrypted at rest):** the remaining questions, lessons,
  signs and images. The ciphertext can be public; it is useless without the key.
- `get_entitlement()` returns a content key (or key id) only when the account is
  active. The key is rotated per release.
- The client fetches the ciphertext, decrypts with WebCrypto AES-GCM, and caches
  the decrypted bank in IndexedDB for offline use.
- The service worker stops precaching the premium bundle; it caches it only
  after an authorized fetch.
- On entitlement expiry the UI locks; the cached content remains (accepted).

Impact to plan for:

| Area | Impact |
|---|---|
| `index.html` | load the free bundle only; the full bank becomes a runtime fetch |
| `app.js` | `BANK` becomes mutable/async; screens wait for the paid load |
| `sw.js` | remove `data/bank.js` / premium images from `CORE`; runtime cache |
| App updates | version the ciphertext and key; invalidate the old cache |
| Offline | first unpaid download is small; paid content needs one online load |
| Risk | a determined entitled user can still extract the key/content |

## 6. Decisions still open

- Approve Phase 0.5 encryption/key distribution, or accept the public bundle
  for the pilot and revisit after launch.
- Phase 1 school tables replace `school_code_info`.
- Phase 3 seats and revocation.
- Later: signed lease via an Edge Function, device limits.

## 7. Reproduce

```powershell
$env:INZIRA_PG = "postgresql://postgres.<ref>:<password>@<host>:5432/postgres"
python tools/apply_sql.py supabase/migrations/2026-12-03-phase0-security.sql
python tools/phase0_security_tests.py
```