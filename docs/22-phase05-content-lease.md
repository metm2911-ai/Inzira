# Phase 0.5 — content separation, encryption and signed leases

Date: 2026-12-03 · Version `0.27.0-pilot` · SW `v42`

## 1. What is shipped

| File | Visibility | Contents |
|---|---|---|
| `data/free.js` | public, precached | 20 questions, 2 lessons, 10 signs |
| `assets/free/` | public, precached | images used by the free bundle |
| `data/premium.enc` | public ciphertext | full library + all images, AES-256-GCM |
| `data/premium.manifest.js` | public | bundle id, key id, IV, URL; **no key** |
| `data/lease.pub.js` | public | Ed25519 public verification key |
| `data/bank.js`, `data/lessons.js`, `data/signs*.js`, `assets/q/` | **not deployed** | build sources only |

The free bundle is generated from mock 1 (20 questions), the first two lessons,
and the first ten teaching signs. The premium bundle contains the full 394
questions, 16 lessons, 69 signs and 148 images.

## 2. Key handling

- **Content key:** 32 random bytes in `private.content_keys`; returned by
  `get_entitlement()` only when `full = true`. It is never written to a public
  file and is not stored in the browser cache.
- **Signing key:** Ed25519 key pair in `private.lease_keys`; the secret is 64
  bytes in libsodium format. `private.sign_lease()` uses pgsodium
  `crypto_sign_detached`. Only the public key is written to
  `data/lease.pub.js`.
- Both tables live in the `private` schema, revoked from `public`.

## 3. Entitlement response

`get_entitlement()` returns:

```json
{
  "lease": {
    "payload": "base64(json claims)",
    "signature": "base64(ed25519)",
    "keyId": "lease-bundle-0.27.0-pilot"
  },
  "content": {
    "keyId": "content-bundle-0.27.0-pilot",
    "key": "base64(32 bytes)"
  }
}
```

`content` is `null` for free users. The signed claims include: `uid`, `full`,
`source`, `plan`, `planExpires`, `school`, `schoolName`, `schoolExpires`,
`bundle`, `contentKeyId`, `iat`, `serverTime`, `offlineUntil`, `deviceId`.

- Paid individual: 14-day offline window, capped by `plan_expires`.
- School: 7-day offline window, capped by the school expiry.
- Free: no offline premium window.

## 4. Client flow

1. The app verifies the Ed25519 signature with the hardcoded public key.
2. It checks the `uid` matches the signed-in account.
3. It caches only the signed lease, never the content key.
4. If entitled, `ensurePremium()`:
   - reads the decrypted bundle from IndexedDB if the bundle matches;
   - otherwise checks the manifest bundle/key id against the signed claims,
     fetches `data/premium.enc`, decrypts with AES-GCM, and caches the result in
     IndexedDB.
5. Rendering locks (`isFull()`) until the premium bundle is ready.
6. On sign-out, the premium IndexedDB store and blob URLs are cleared.

The service worker never precaches `premium.enc`; it is network-only. Decrypted
content is in IndexedDB, not the Cache API.

## 5. Clock and expiry behaviour

- `offlineUntil` comes from the signed lease; editing it invalidates the
  signature.
- A local clock more than **5 minutes behind** `serverTime`/`iat` is rejected.
- A `leaseSeen` watermark catches backward clock jumps across launches.
- On an online refresh, server time is authoritative and resets the watermark.
- After `offlineUntil`, `entitlementActive()` is false and the UI returns to the
  free bundle. Cached bytes remain on the device (accepted; no perfect DRM).

## 6. Build pipeline

```powershell
$env:INZIRA_PG = "postgresql://..."
python tools/setup_content_keys.py        # once, or after key rotation
python tools/build_data.py               # full bank + mocks + precache.full.js
python tools/build_phase05_bundles.py    # free bundle + premium.enc + manifest
```

`build_data.py` writes `data/precache.full.js`; it never overwrites the shipped
free `data/precache.js`.

## 7. Evidence

- Anonymous `get_entitlement`: **401** `permission denied`.
- Manifest contains no key.
- Wrong-key AES-GCM decrypt: **InvalidTag**.
- Free user: `window.INZIRA_BANK.questions.length === 20`, 2 lessons, 10 signs.
- Paid user: 394 questions, 16 lessons, 69 signs; 124 image paths mapped to
  blob URLs.
- School user: same mechanism via `redeem_school_code("KIGALI01")`; 394/16/69.
- Offline with cached lease + premium: 394/16/69.
- Tampered lease payload (extended `offlineUntil`): rejected; free bundle.
- Backward clock watermark: rejected; free bundle.
- Clear premium IndexedDB but keep lease: free bundle; reconnect + refresh
  restores 394.
- Bundle id mismatch: fails closed; free bundle.
- `plan`/`role`/`school_code` profile writes: still blocked from Phase 0.

## 8. Known limits

- The ciphertext is public. Anonymous visitors can download encrypted bytes, but
  cannot decrypt without the server-issued key.
- A determined entitled user can extract the key/content from their device.
- Offline clock manipulation is deterred, not impossible.
- A shared content key or screen recording is outside the threat model.
- Browser support: Ed25519 WebCrypto is required for offline lease verification
  (modern Chrome/Edge/Safari). Older browsers fall back to the free tier until
  they update.

## 9. Revert / rotate

- Rotate the content key: insert a new active `private.content_keys` row, run
  `build_phase05_bundles.py`, deploy the new manifest/ciphertext.
- Rotate the lease key: insert a new active `private.lease_keys` row, run
  `setup_content_keys.py`, deploy `data/lease.pub.js`. Old leases stop
  verifying.
- Revert the schema: see the bottom of
  `supabase/migrations/2026-12-03-phase05-content-lease.sql`.