# Phase 1 — school schema design (design record)

Status: **Phase 1 slice implemented in `docs/24-phase1-school-foundation.md`**.
The full design below remains the longer-term plan; Phase 1 implements only the
school records, owner/instructor memberships, payments, reviews and the admin
Schools tab. Learner memberships, join/seat enforcement, school login and the
dashboard are still deferred.

## 1. Goals

- One school owner; multiple instructors; individual learner memberships.
- Seat allocation and enforcement at activation.
- School-specific reporting without exposing other schools.
- Manual school payment approval; licence expiry and renewal.
- Reviews/testimonials after a pilot or active licence.
- Reuse the Phase 0.5 entitlement/lease mechanism; do not create a second
  access-control system.

## 2. Tables

### `public.schools`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid pk | |
| `code` | text unique | join code/QR; rotatable |
| `name` | text | |
| `owner_user_id` | uuid references auth.users | one owner |
| `contact_name`, `contact_phone` | text | |
| `status` | text | `pilot`, `active`, `suspended`, `expired` |
| `seats` | int | allocated active seats |
| `starts_at`, `expires_at` | timestamptz | licence window |
| `created_at` | timestamptz | |

Codes are not secrets; seats and membership are the control.

### `public.school_members`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid pk | |
| `school_id` | uuid references schools | |
| `user_id` | uuid references auth.users | |
| `role` | text | `owner`, `instructor`, `learner` |
| `status` | text | `active`, `revoked` |
| `seat_no` | int | nullable for staff |
| `joined_at`, `last_seen_at` | timestamptz | |
| unique (`school_id`, `user_id`) | | one membership per school |

Seat rule: count `role='learner' and status='active'` for the school. A revoked
seat is free for a replacement. Staff seats do not consume learner seats.

### `public.school_payments`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid pk | |
| `school_id` | uuid | |
| `seats` | int | purchased block |
| `amount` | int | RWF |
| `method`, `ref`, `txn` | text | MoMo / bank reference |
| `status` | text | `pending`, `approved`, `rejected` |
| `starts_at`, `expires_at` | timestamptz | licence period |
| `reviewed_by`, `reviewed_at` | | admin |
| `created_at` | timestamptz | |

Approval extends `schools.expires_at` and sets `seats` (or adds seats), then
sets status `active`.

### `public.school_reviews`

| Column | Type | Notes |
|---|---|---|
| `id` | uuid pk | |
| `school_id` | uuid | |
| `user_id` | uuid | submitter (owner) |
| `rating` | int 1–5 | |
| `body` | text | |
| `publish_name` | boolean | explicit permission |
| `status` | text | `pending`, `published`, `hidden` |
| `created_at`, `published_at` | timestamptz | |
| unique (`school_id`, period) | | one per review period |

Eligibility: pilot participation or active licence; one per period.

## 3. Roles and permissions

| Action | Owner | Instructor | Learner | Inzira admin |
|---|---|---|---|---|
| View school dashboard | yes | yes | no | yes |
| View own-school roster | yes | yes | no | yes |
| View other schools | no | no | no | yes |
| Manage instructors | yes | no | no | yes |
| Request/allocate seats | yes | no | no | yes |
| View licence/payments | yes | no | no | yes |
| Approve payments | no | no | no | yes |
| Submit review | yes | no | no | yes |
| Moderate reviews | no | no | no | yes |

School users never read `public.profiles` directly. They use
`school_dashboard()` / `school_roster()` RPCs that check membership and return
only their school. Admin keeps `profiles_select_admin`.

## 4. Entitlement integration

`get_entitlement()` becomes:

1. Check paid individual (`profiles.plan` + `plan_expires`).
2. Check active `school_members` row (`role='learner'`, `status='active'`) and
   the school (`status='active'`, not expired).
3. Compute `source = 'paid' | 'school' | 'free'`.
4. For school: `offlineUntil = min(now + 7 days, school.expires_at)`.
5. Include `schoolId`, `seatNo`, `schoolName` in the signed claims.
6. Content key is returned only when `full = true`.

No second access-control path. The school membership is the only new input.

## 5. RPCs

- `join_school(p_code, p_device_id)` — security definer; locks the school row;
  rejects inactive/expired/full; inserts or reuses `school_members`; returns
  school + seat; idempotent for an existing active member.
- `school_dashboard()` — aggregates for the caller's school: seats, active
  learners, mock attempts, average score, ready/borderline/at-risk, weak topics,
  last activity.
- `school_roster()` — learner name, last active, mocks, best/average score,
  readiness band; only the caller's school; staff roles only.
- `request_school_seats(p_seats)` / admin approval RPC.
- `submit_school_review(...)` — checks pilot/active licence; inserts pending.
- Admin school RPCs: create school, rotate code, suspend, add seats, extend,
  approve/reject payment, publish/hide review.

## 6. RLS outline

- `schools`: select if owner/instructor member; update only owner; insert/update
  by Inzira admin.
- `school_members`: select own membership, or all rows for staff of that school;
  writes only through RPC/admin.
- `school_payments`: select owner or admin; insert/update via RPC/admin.
- `school_reviews`: insert via RPC; select published or own; update admin only.
- `profiles`: unchanged from Phase 0; school staff get aggregated/roster data
  through RPCs, not direct table access.

## 7. Seat replacement

1. Owner revokes the leaving learner (`status='revoked'`).
2. Active learner seat count drops immediately.
3. Owner invites a replacement; `join_school` assigns the next free seat.
4. The old learner's seat is not reused while `revoked` records remain; the
   count only considers `active`.
5. Admin can audit the history.

## 8. Admin console additions (read-only first)

New **Schools** tab with:

- school name/code, status, seats used/allocated, expiry;
- active learners, mocks, average score, ready/borderline/at-risk;
- weak topics, last activity, review status, payment status;
- detail view and CSV export.

No write actions until Phase 3 approval.

## 9. Migration plan

1. Add tables and indexes.
2. Add RPCs with `security definer` and `set search_path`.
3. Replace `school_code_info()` usage with `schools`/`school_members`.
4. Backfill existing `profiles.school_code` values into `school_members` only
   after the school records exist.
5. Keep the Phase 0.5 lease/content mechanism unchanged; add claims fields.
6. Tests: owner/instructor/learner isolation, seat full, expiry, revocation,
   cross-school denial, payment approval, review eligibility.

## 10. Open decisions

- Term length and seat price (not public yet).
- Whether instructors can export CSV or view only.
- Review period length and whether reviewers are anonymous by default.
- Device limit per learner (1 or 2).