# Architecture

As of `0.16.2-pilot`. Deliberately boring: static files, no build step, no runtime
dependencies, no framework.

## 1. Shape

```
Browser
 ├─ index.html           shell: top bar, <main id="view">, bottom tabs
 ├─ styles.css           tokens + all rules, light and dark
 ├─ app.js               every screen and all app logic (IIFE, ~3 000 lines)
 ├─ auth.js              window.INZIRA_AUTH   local | Supabase GoTrue
 ├─ sync.js              window.INZIRA_SYNC   progress, profile, payments
 ├─ data/*.js            window.INZIRA_*      bank, signs, lessons, schools
 └─ sw.js                cache-first service worker
        │
        ├─ Supabase (free tier)
        │    ├─ GoTrue       /auth/v1/*
        │    ├─ PostgREST    /rest/v1/profiles, progress, payments
        │    └─ Postgres     RLS, approve_payment / reject_payment
        │
        └─ Vercel (static hosting, auto-deploy from main)
```

There is no server we run. That is a constraint and a feature: RWF 0 to operate,
nothing to patch, and the app works with the network off.

## 2. Why no framework

The app must install and run on a cheap Android phone over a slow connection,
work offline, and be editable by one person. A build step would add a toolchain
to maintain and a cache-busting problem on every deploy. Vanilla JS with a
handful of modules is the smallest thing that meets the requirement.

The cost is that `app.js` is large and screen code is string templates. It is
organised by section (`renderHome`, `renderPay`, `renderAdmin`, …) and every
screen re-renders from state.

## 3. State

One object in `localStorage` (`inzira.v1`):

```js
{
  lang, premium, school, reviewer,
  topics, exams, seen, lessons,
  streak, answered, correct, lastActive,
  payRef, payPlan, renew
}
```

- Loaded once at start, saved on every meaningful change.
- Synced to Postgres (`progress.data`, one row per account) when signed in; the
  merge is field-by-field and takes the larger counter, unions seen ids, and
  unions exams by date.
- `premium` (school seat) stays local on purpose: a school code unlocks a device
  offline, and revocation happens on the next launch by re-reading
  `data/schools.js`.

## 4. Entitlement

Three independent things can unlock content:

| Source | Stored | Survives offline | Revocable |
|---|---|---|---|
| School code in `data/schools.js` | `state.premium` + `state.school` | yes | yes, on next launch |
| Paid plan | `profiles.plan` + `plan_expires` cached in `localStorage` | yes, until expiry | yes, by expiry |
| Reviewer code | `state.reviewer` | yes | by removing the constant |

`isFull()` is the single gate. It is **client-side**. The full bank ships to
every device; this is a conversion mechanism, not a lock. Real gating requires
serving questions per entitlement, which is a server feature and not built.

## 5. Accounts

`auth.js` exposes one API over two backends:

- **local** — users and sessions in `localStorage`. No network, no cost. Used for
  a single-device pilot.
- **cloud** — Supabase GoTrue. Sign-up and sign-in by email or phone + password.
  No SMS is sent, so there is no per-message cost.

`data/cloud.config.js` holds the project URL and the **anon** key. The anon key is
public by design; RLS decides row access. The service-role key is never shipped.

Sessions are stored in `localStorage` and refreshed through GoTrue. If the token
is stale, `cloudReady()` is false and the app silently stays local instead of
breaking.

## 6. Payments

Claims, decisions and entitlement are three separate things:

```sql
payments (user_id, plan, amount, ref, txn, phone, status, reviewed_*)
profiles (plan, plan_expires, role)
```

- A learner inserts a `pending` row (RLS: own row, pending only).
- An admin matches the MoMo **FT Id** against the SMS on the receiving phone,
  optionally using the paste-the-SMS verifier, then calls
  `approve_payment(p_payment)`.
- The function checks `is_admin()`, locks the row, sets `approved`, and extends
  `plan_expires` from the later of now and the current expiry.
- `reject_payment` closes the claim without touching entitlement.

Full detail: [14-payments.md](14-payments.md).

The **admin console** (`renderAdmin` in `app.js`) is a five-tab surface over the
same data: Overview, Payments, Learners, Library and System. Payments reuse the
verifier; Learners reads the directory through `listProfiles`
(`sync.js` → `profiles_select_admin`, admin-only) and exports CSV; Library and
System read local bundles and cache. Console entry points are shown only when
`isAdmin()` (server `role = 'admin'`), and the data itself is protected by RLS.

## 6b. Entitlement (Phase 0)

Entitlement is server-owned. `public.get_entitlement()` returns plan, expiry,
school, source and a short offline window; the client caches that answer and
refreshes it on sign-in and launch. `public.profiles` only grants `name`/`phone`
writes to `authenticated`, with a `profiles_guard` trigger for defense in depth.
School codes go through `redeem_school_code()`; the old `data/schools.js` client
registry is no longer shipped. See `docs/21-phase0-security-audit.md`.

## 6c. Content bundles and signed leases (Phase 0.5)

The browser loads only `data/free.js` (20 questions, 2 lessons, 10 signs). The
full library is `data/premium.enc`, AES-256-GCM ciphertext. `get_entitlement()`
returns a signed Ed25519 lease and, for an active entitlement, the content key.
The app verifies the lease with the public key in `data/lease.pub.js`, decrypts
the bundle once and caches it in IndexedDB. The service worker never precaches
`premium.enc`. See `docs/22-phase05-content-lease.md`.

## 7. Content pipeline

```
questions-1.pdf
   └─ tools/parse_questions.py  (font + colour aware; images at native size)
        └─ data/questions.rw.json   404 records with a review status
             ├─ data/overrides.json  human patches, applied last
             └─ tools/build_data.py  -> data/bank.js + data/precache.js
                  └─ tools/build_mocks.py  -> data/mocks.js
```

`data/bank.js` is a single JSON payload assigned to `window.INZIRA_BANK`. It is
generated; never edited by hand.

`data/mocks.js` lists 19 mocks as question ids only, so the text stays in the
bank. `tools/build_mocks.py` balances each mock across the six topics and keeps
the split deterministic; `tools/build_data.py` runs it automatically after the
bank is rebuilt.

`data/links.js` maps a single question id to a lesson block and article. It is
the highest-priority explanation source, above `data/rules.js` (keyword rules)
and `data/rulemap.js` (generated lesson map). `tools/build_link_worksheet.py`
ranks candidate blocks and writes `docs/link-review.csv` and
`tools/link-candidates.js`; `tools/link-review.html` is the local page the
reviewer uses to fill it in and export the file.

`tools/build_sign_catalogue.py` reads the bank and writes `data/signs.bank.js`:
49 cards whose labels come from the exam's own answer key, with photos, road
markings and mismatched pairs excluded.

Lessons (`data/lessons.js`) are the one hand-written content set. They are
paraphrases of the Official Gazette and cite `Ingingo` numbers. No runtime
parsing of the gazette.

## 8. Offline and updates

`sw.js` is cache-first with a background refresh:

- `CORE` is precached on install; `data/precache.js` lists all 124 images.
- Navigations to `/` are served from the cached shell.
- Any other GET is served from cache and refreshed in the background, so the
  second load after a deploy gets the new file.
- `CACHE` must be bumped whenever a cached file changes; that is what makes the
  browser install a new worker and drop the old cache.
- Settings → **Genzura amakuru** unregisters the worker and clears caches for a
  device stuck on an old bundle.

Practical consequence: after a deploy a returning user may see the old screen
once. Bumping the cache makes the next load correct.

## 9. Security posture

| Asset | Protection |
|---|---|
| Question bank | none (public by design; it is the product) |
| Progress | RLS: own row only |
| Payments | RLS: own rows; admins see all; only admins update |
| Admin role | `profiles.role`, checked by a `security definer` function |
| DB password | never in the repo; passed by env var or hidden prompt |
| Vercel token | never in the repo; rotated after each build |

Known weaknesses, accepted for the pilot: client-side gate, no rate limiting on
payment inserts beyond the unique FT Id, no email/SMS verification on sign-up.

## 10. Constraints to keep

1. No build step, no framework, no npm dependency in the shipped app.
2. The app must work offline after first load.
3. The bank is not moved into Postgres.
4. New content must not require editing `app.js`.
5. Everything that costs money must stay inside a free tier.