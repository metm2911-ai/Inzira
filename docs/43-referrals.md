# Referral programme and time-limited premium trials (Phase 13)

Date: 2026-12-27. Status: server applied, client/worker live (SW
`inzira-v111`), Android shell rebuilt as 1.4.17 (versionCode 31) with the
Phase 13 client and worker packaged in `www/`.

## What the learner sees

- **Invite code.** Every signed-in learner gets a lazy 8-character code
  (`[A-Z0-9]{6,12}`, ambiguous characters excluded) on **Profile → Invite
  friends**. Buttons: copy code, copy link (`?ref=CODE`), WhatsApp share.
- **Redeeming a code.** In the Profile card or through a `?ref=` link (the
  code is kept in `localStorage` `inzira.pendingRef.v1` while signed out and
  stripped from the URL). The code is only accepted for an account that has
  never recorded a mock (`referral_not_new`), is not the same account
  (`referral_self`), has not been referred before (`referral_already_referred`),
  and is within the redemption age window
  (`referral_redeem_max_age_days`, default 30 days).
- **Qualification.** When the referred friend's **first non-drill mock**
  reaches the server (`public.mock_results`, trigger `referrals_on_mock_insert`
  → `private.referral_qualify()`), the referral becomes `qualified` and both
  sides are credited **40 minutes** each. Drill/empty `mock_id` rows never
  qualify. The trigger catches its own exceptions (logs `qualify_error`) so a
  referral problem can never block exam recording. Offline attempts qualify on
  the next online mock recording only.
- **Banked passes.** Minutes are banked, not auto-started: Profile shows
  “N passes × 40 min” and a **Start 40 min** button. One trial runs at a time;
  the bank holds at most 5 passes (200 minutes by default). Starting a pass is
  blocked while a paid plan (`referral_active_paid`) or an active school seat
  (`referral_active_school`) is active, so a trial can never downgrade paid or
  school access.
- **Running trial.** Starting a pass returns a server window `{startedAt,
  endsAt}`; the header shows a live countdown banner and Profile shows the
  trial plan card. When the countdown reaches zero or the server says the
  trial is over, the client purges premium content immediately (see below).
- **Ads.** During an active referral trial the learner is **ad-free**
  (`window.__inzira.adFree()` is true, same as paid). Precedence:
  **paid > school > referral > free**.

## Server-authoritative model

All state lives in Postgres; the browser never mints minutes or access.

| Object | Purpose |
|---|---|
| `public.referral_codes` | One code per learner, created lazily |
| `public.referrals` | Referrer → referred link; `referred_id` unique; `referrer_id <> referred_id`; status `pending/qualified/void`; `qualified_at` |
| `public.referral_rewards` | Append-only ledger, one row per `(referral, role)`; minutes reflect the capped credit actually applied |
| `public.referral_wallets` | `banked_minutes`, `trial_started_at`, `trial_ends_at`; row-locked with `FOR UPDATE` on start |
| `public.referral_trials` | History of every started/ended trial |
| `public.referral_events` | Append-only audit: `redeem`, `qualified`, `trial_start`, `settings`, `trials_revoked`, `qualify_error` |

RLS is on for every table and **no client role has table or sequence
grants**. The browser talks only to `security definer` RPCs with a fixed
`search_path`:

- `referral_status()` — code, banked passes, active window, block reason,
  referral state, server time.
- `referral_redeem(p_code)` — case/space tolerant; errors `referral_disabled`,
  `referral_code_invalid`, `referral_self`, `referral_already_referred`,
  `referral_not_new`, `referral_account_age`.
- `start_referral_trial()` — errors `referral_disabled`,
  `referral_trials_disabled`, `referral_active_paid`, `referral_active_school`,
  `referral_trial_active`, `referral_no_pass`.
- `referral_admin_state()` and `admin_referrals_set(p_enabled,
  p_trials_enabled)` — admin-only (`42501 not authorized` otherwise); shown in
  **Admin → System → Referrals** with KPIs, recent referrals and both toggles.

### Settings and kill switches

Stored in `public.app_settings`:

| Key | Default | Effect |
|---|---|---|
| `referrals_enabled` | `true` | Master switch. Off = no redeem, no qualification credit, no trial start, and running referral trials are revoked immediately with `ended_reason='revoked'` (remaining minutes forfeited). Re-enabling runs a catch-up over pending referrals whose friend already has a non-drill mock (audited as `recheck`). |
| `referral_trials_enabled` | `true` | Off = running trials are revoked and no new trial can start, but new redemptions and banking continue. |
| `referral_reward_minutes` | `40` | Clamped 1–120. |
| `referral_max_banked_minutes` | `200` | Clamped reward–600 (5 passes at 40 min). |
| `referral_redeem_max_age_days` | `30` | Redemption window. |
| `referral_program_started_at` | `now()` | Audit baseline. |

Turning either switch off in the admin console asks for confirmation and warns
that running trials end immediately.

### Entitlement lease

`get_entitlement()` keeps the precedence paid > school > referral and returns
`source:"referral"`, `full:true`, the real content key, and
`offlineUntil = trial_ends_at` (no 14-day paid offline window) only while both
switches are on and the trial is running. Claims add `referralTrial`,
`trialStartedAt`, `trialEndsAt`. `get_corrections()` applies the same gate.

When `refreshEntitlement()` sees the server-issued lease while a trial is
running, `reconcileReferralAccess()` writes the worker guard and only then
keeps/loads premium content. When the lease disappears (expired or revoked),
the client calls `purgeTrialAccess()`: stop ticker, clear any live exam
(`exam = null`, timer stopped), drop a practice drill that holds premium
questions, `restoreFree()`, `clearEntitlement()`, `idbDelete()` (deletes the
whole `inzira-content` IndexedDB database), clear the guard cache, message
the worker to purge, re-render in the free state and show the
ended/revoked toast. Sign-out and data reset also clear the guard and premium
cache.

## Offline enforcement and what a service worker can and cannot do

The worker (`sw.js`, cache `inzira-v111`) keeps a separate Cache Storage
entry `inzira-trial` at `__inzira-trial-guard` containing
`{v, uid, expiresAt, bundle, wroteAt}`. The page writes it with `caches.put`
and also posts `{type:"trial-guard", guard}`. The worker:

- preserves the `inzira-trial` cache across `activate`;
- checks the guard on activate, on navigations and non-premium fetches, and
  on an `expiresAt` timer;
- when the guard is expired: deletes IndexedDB `inzira-content`, removes the
  guard and any cached `/data/premium.enc` from every cache, and answers
  requests for `/data/premium.enc` with **410 Gone** while the expired guard
  is present;
- accepts messages `trial-guard`, `trial-guard-clear`, `trial-purge`,
  `trial-guard-state`.

**What this achieves.** On the device that held the trial, the decrypted
premium bundle is erased from IndexedDB, the encrypted file is dropped from
the cache, and the worker refuses to serve `premium.enc` once the trial
window has passed, even if the page is closed when the timer fires (the
worker wakes for fetches/navigation/activate and applies the check then).

**What a service worker cannot do.** Be explicit with the owner:

1. **A service worker cannot run while the browser/app process is fully
   closed.** There is no background wall-clock execution in the web platform.
   Expiry is enforced at the next wake (activate, navigation, fetch, timer
   while alive) via the signed lease `offlineUntil` in `get_entitlement()` and
   the boot sweep `bootReferralSweep()`, which purges an expired cached lease
   or leftover guard before the app renders premium state.
2. **A service worker cannot read `localStorage`.** The guard lives in Cache
   Storage and the entitlement lease in IndexedDB; the page writes them. A
   user who clears Cache Storage still fails closed: without a valid lease
   the page renders the free state, and without the server-issued content
   key it cannot decrypt a freshly downloaded `premium.enc`.
3. **It is not a DRM boundary against the device owner.** A rooted device,
   devtools, or a modified client can bypass worker code. The real gate is
   server-authoritative: the lease expires on the server (and stops being
   issued), and the content key is only returned inside an active lease from
   `get_entitlement()`. Ciphertext already downloaded before the trial is
   useless once the lease is gone unless the key is re-issued.
4. **410 is only returned while an expired guard exists** in Cache Storage.
   If someone deletes the guard directly, the worker has nothing to expire;
   the remaining protection is the missing key and the client boot sweep
   failing closed.
5. **Revoked passes forfeit remaining minutes.** Turning the master or trial
   switch off ends running trials at once and does not refund the unused part
   of the 40 minutes.

## Tests

- `tools/referral_db_tests.py` — 80 transactional checks against the live DB
  (rolled back): schema, RPCs, grants, flags, redeem/qualify/bank/start/expiry,
  kill switches, catch-up, trigger isolation, append-only ledger. Run with
  `INZIRA_PG` set to the Postgres DSN.
- `tools/test_referrals.js` — static/contract checks across migration,
  `sync.js`, `app.js`, `sw.js`, `index.html`, CSS, i18n parity of every new
  string in RW/EN/FR, privacy disclosure, the single `copyText` helper and the
  v111 cache pin.

## Verification (2026-12-27)

- DB: migration applied live; `tools/referral_db_tests.py` **80 passed, 0
  failed** (transaction rolled back).
- Static/contract suites: 11/11 green, including `tools/test_referrals.js`
  (235 checks) and all earlier suites (after the clipboard fix and SW v111).
- Live deploy (`c70368f`, `cae539b`, then fix `3a8c652`): `sw.js` serves
  `inzira-v111`; `index.html` contains `#trialBanner`; `app.js`/`sync.js`
  include the referral client and the fixed copy helper; privacy policy
  carries the referral disclosure in RW/EN/FR. Owner browser updated to the
  new worker: Cache Storage held only `inzira-v111`, no `inzira-trial` guard
  remained, page controlled, console error list empty.
- Live paid-admin browser check: Profile card rendered the lazy invite code,
  banked passes 0/200, disabled Start button with the paid-plan note, redeem-
  blocked note (no redeem box), stats and rules; the Kinyarwanda switch
  re-rendered the whole card and banner title in RW. Admin → System rendered
  both switches with KPIs and the reward/cap/age summary. `referral_status()`
  returned `blockReason:"paid"`, `isPaid:true`, `redeemBlockReason:"mock_done"`;
  `referral_admin_state()` returned the expected flags and limits.
- Live non-paid walkthrough with transient accounts created after programme
  start (all test auth rows, events and settings references deleted after the
  run; flags left ON):
  - Referrer Profile card generated code `M3DPPACQ`; Start was disabled with
    the no-pass note before any friend qualified.
  - Friend opened `https://menyamategeko.vercel.app/?ref=M3DPPACQ` while signed
    out: startup captured the pending code and stripped `?ref=` from the URL;
    sign-in auto-redeemed it, the card showed “Code accepted. Finish your
    first mock exam…” and status `pending`.
  - Friend completed Mock 01 through the exam UI (4/20, below pass mark but a
    real non-drill mock). Server referral became `qualified`, both wallets
    gained 40 minutes, both `referral_rewards` rows existed (referrer and
    referred, 40 each), and the friend card refreshed to 1 pass / 40 min with
    Start enabled.
  - Friend tapped Start 40 min → confirmation dialog → banner countdown
    `39:53`, guard cache `inzira-trial` written at
    `https://menyamategeko.vercel.app/__inzira-trial-guard`, entitlement lease
    `full:true, source:"referral", offlineUntil === trialEndsAt`, premium
    bundle cached in IndexedDB, ad-free true, and Mocks 02+ listed as
    Unlocked.
  - Expiry purge: database `ends_at`/wallet `trial_ends_at` shortened to 30 s
    ahead; countdown reached `00:00`, the client purged automatically. After
    the purge: banner hidden, `adFree:false`, entitlement cleared, Cache
    Storage guard deleted, IndexedDB `inzira-content` deleted, Mocks 03 locked
    again, referral status `no_pass`.
  - Referrer signed in: stats showed Invited 1 / Completed first mock 1 /
    Pending 0 and 1 banked pass; Start 40 min started a new trial with guard
    uid of the referrer, premium cached, plan card “Referral trial”.
  - Kill switch: `referral_trials_enabled` set false (admin RPC); the running
    referrer page saw it on its 30 s heartbeat within ~6 s, purged access and
    showed “The referral trial was stopped. Premium content was removed from
    this device.” Guard and IndexedDB were removed, banner hidden, ad-free
    false, `blockReason:"trials_paused"`. DB showed the trial ended with
    `ended_reason:"revoked"` and events `settings` + `trials_revoked`. The
    throwaway admin then re-enabled 40-min trials through Admin → System (both
    switches showed ON); DB flags `referrals_enabled=true`,
    `referral_trials_enabled=true`.
- Clipboard (real browser): headed desktop Chrome with a fresh profile,
  throwaway account and trusted mouse clicks against the live site. Before
  the fix, the OS clipboard correctly received the code and link, but the UI
  showed both “Could not copy.” and the success toast: a later generic
  `function copyText(value)` (payment copy) was hoisted over the referral
  `copyText`, so the referral handler saw `undefined` and the fallback was
  unreachable after an async rejection.
  - Fixed in `3a8c652`: payment copy is now `copyWithPayToast()` and delegates
    to the single robust `copyText()` (Clipboard API then textarea fallback).
  - Live re-test after deploy: Copy code → one “Byakopowe!” toast and Windows
    clipboard exactly `REG9LHPG`; Copy link → one success toast and Windows
    clipboard exactly `https://menyamategeko.vercel.app/?ref=REG9LHPG`.
    Screenshot evidence shows the Kinyarwanda referral card and single success
    toast.

## Android shell (1.4.17)

- `www/` synced from the live web client and worker (`sw.js` cache
  `inzira-v111`, guard logic, referral UI, fixed copy helper, `irembo-adapters.js`
  added so the packaged index resolves every script).
- `android/app/build.gradle`: versionCode 31, versionName 1.4.17.
- Release build verified: signed with the same certificate
  `1aa185c5740e212e23587bbd1c13a1784055ad5121b16bfe206cebcfd5a46acb`;
  APK 46,076,493 bytes
  SHA-256 `FBE5D0ADA9ED9E2D8D9BB504D01F365CD2C8532B54D73C3F1963DBEFA5D8381A`;
  AAB 45,744,059 bytes
  SHA-256 `B48546E4CFC9B1B6AF077DFC4FE4D014F1A1281539E3F807066E57A13B3E3D85`.
  Packaged `assets/public/sw.js` reports `inzira-v111` with `GUARD_CACHE` and
  all trial-guard messages; packaged `app.js` has the referral client and
  `copyWithPayToast`, with no duplicate `copyText(value)`.
- `/download/` pages, `download/landing.js`, `vercel.json` and
  `Inzira-Android-App/dist/READ-ME-1.4.17.txt` updated to 1.4.17; old 1.4.16
  artifacts remain in `dist/` and `download/` for history.

## Open items

- No open Phase 13 functional items from this verification. The five service
  worker limits in the section above remain platform constraints and are the
  items to discuss with the owner; Play/AdMob/Irembo/content/legal open items
  are tracked in their own docs.
