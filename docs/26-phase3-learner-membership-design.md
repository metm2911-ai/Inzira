# Phase 3 — verified learner membership, consent and school reports

> **Historical design record (superseded 2026-12-23):** the optional-consent
> model described below was replaced locally by Phase 7e — approved school-seat
> learners are automatically visible to their school while the seat is active,
> and there is no learner consent toggle. See
> [`33-school-seat-visibility.md`](33-school-seat-visibility.md). The consent
> wording in this document is kept only as Phase 3 history.

Status: **applied to production and deployed** (24/24 DB tests; UI fixtures for
owner, instructor and learner flows). Phase 0–2 and this are live. This is the
plan and the build for the learner layer.

Dependencies: Phase 0/0.5 (security + signed lease), Phase 1, Phase 2.

## 1. What Phase 3 adds

- **Verified learner membership.** A learner is attached to a school by an
  explicit, staff-approved membership row — not by the self-reported
  `profiles.school_code` hint.
- **Learner consent.** The learner decides whether the school can see
  learner-level data. Consent is versioned and revocable.
- **School-level and learner-level reporting.** Aggregates with k-anonymity
  (≥5) and a roster of verified, consented learners, computed from
  **server-recorded** mock results.
- **Transparency.** The learner can see exactly what the school sees about
  them, and revoking consent removes them from the school's view immediately.
- **Seat enforcement at activation.** A seat is consumed by an active, verified
  learner membership and freed when revoked.

Everything stays behind RLS + security-definer RPCs. School users never read
`public.profiles` or `public.progress` directly.

## 2. Confirmed decisions (owner, 2026-12-04)

1. Phase 2 stays school-level only; roster/student detail/learner reports are
   Phase 3.
2. The verification + consent flow is the Phase 3 gate, plus:
   - learners can see exactly what the school sees about them;
   - revoking consent removes them from the school's view immediately.
3. Unverified attributed/active counts stay visible, clearly labelled. Counts
   below 5 render as **“fewer than 5”**, never the number.
4. Review period is `YYYY-MM`, one review per school per month (already
   enforced in Phase 2).

## 3. Schema changes

### 3.1 `public.school_members`

Today: `role in ('owner','instructor')`, `status in ('active','revoked')`.
Phase 3:

```sql
-- add learner role and a pending state
alter table public.school_members drop constraint school_members_role_check;
alter table public.school_members add constraint school_members_role_check
  check (role in ('owner','instructor','learner'));
alter table public.school_members drop constraint school_members_status_check;
alter table public.school_members add constraint school_members_status_check
  check (status in ('pending','active','revoked'));

-- verification + consent columns (null for staff)
alter table public.school_members add column verified_at    timestamptz;
alter table public.school_members add column verified_by    uuid references auth.users(id);
alter table public.school_members add column consent_at     timestamptz;
alter table public.school_members add column consent_version text;
alter table public.school_members add column consent_revoked_at timestamptz;
alter table public.school_members add column revoked_at     timestamptz;

create index school_members_active_learners_idx
  on public.school_members (school_id) where role = 'learner' and status = 'active';
```

Membership lifecycle for a learner:

| State | Row | Sees school data? | School sees learner? |
|---|---|---|---|
| Requested | `status=pending`, `verified_at=null` | no | no |
| Verified, no consent | `status=active`, `verified_at=now`, `consent_at=null` | learns, but not reported | no |
| Verified + consented | `status=active`, `consent_at=now`, `consent_version='v1'` | yes | yes |
| Revoked / consent removed | `status=revoked` or `consent_at=null` | no (seat freed) / learns | no (immediate) |

Seat rule: a seat is consumed by `role='learner' and status='active' and
verified_at is not null`. Revoked rows free the seat; `pending` and
unverified rows do not consume a seat.

### 3.2 `public.mock_results` (server-recorded progress)

School reports must not read client-editable `progress.data`. Add a
server-stamped results table:

```sql
create table public.mock_results (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  mock_id     text not null,
  total       int  not null check (total > 0),
  score       int  not null check (score between 0 and total),
  answers     jsonb,
  taken_at    timestamptz not null default now()
);
```

Written through `record_mock_result(...)` (security definer, `auth.uid()`
stamped). Limitation, stated honestly: the score payload originates on the
device, so this records *when the server was told*, not a tamper-proof score.
It is still materially stronger than `progress.data`, which the client can
rewrite arbitrarily. If stronger integrity is needed later, results can be
computed server-side from a signed question set.

### 3.3 Optional audit trail `public.school_member_events`

Append-only: `(id, member_id, school_id, user_id, event, actor_id, at)` with
`event in ('requested','verified','consent_granted','consent_revoked','revoked')`.
Useful for dispute resolution; not strictly required for v1.

## 4. Consent model

- Consent text is versioned (`consent_version`, e.g. `v1`). The learner sees
  the exact categories before granting.
- **What the school sees after consent** (the transparency list, shown
  verbatim in the app):
  1. display name (learner-chosen; real name not required),
  2. last active date,
  3. number of mocks taken and best/average score,
  4. readiness band,
  5. weak topics (aggregated from that learner's answers).
- **What the school never sees** even with consent: phone number, email,
  password/auth data, other schools, individual answer text beyond the weak
  topics that feed the report, or anything before consent.
- **Revocation is immediate.** `set_consent(false)` sets `consent_at=null` and
  `consent_revoked_at=now()`. Every staff RPC filters `consent_at is not null`,
  so the learner disappears from the roster and aggregates on the next call.
- Consent and seat are independent: a learner keeps content access while
  verified and active even if they withdraw consent; withdrawing consent only
  stops reporting. (Flagged as an open decision in §9.)

## 5. Entitlement integration

`get_entitlement()` today takes the school branch from
`school_code_info(profiles.school_code)` (a hardcoded bridge). Phase 3 replaces
it:

```sql
select m.id, m.school_id, m.seat_no, s.name, s.expires_at
  into m, s
  from public.school_members m
  join public.schools s on s.id = m.school_id
 where m.user_id = uid and m.role = 'learner' and m.status = 'active'
   and m.verified_at is not null
   and s.status in ('active','pilot')
   and (s.expires_at is null or s.expires_at > now());
```

- Source becomes `'school'`; claims add `schoolId` and `seatNo`.
- Offline window stays **7 days**, capped by `schools.expires_at`.
- The content-key release path is unchanged (only `is_full=true` returns it).
- `school_code_info()` and `redeem_school_code()` are retained for one release
  as a fallback, then retired. Existing `profiles.school_code` is **not**
  auto-promoted to a verified membership.

## 6. RPCs

All `security definer`, `set search_path = public`, least-privilege grants.

Learner:
- `request_school_seat(p_code)` — locks the school, rejects inactive/expired/
  full, inserts or reuses a `status='pending'` learner row; idempotent.
- `cancel_school_request()` — sets the caller's pending row to `revoked`.
- `set_consent(p_grant boolean, p_version text)` — stamps `consent_at` /
  `consent_revoked_at`; validates the version.
- `my_school_data()` — the transparency view: the caller's membership state,
  consent state, and the exact fields the school would see.

School staff:
- `school_overview()` — extended with verified counts and k-anonymous
  aggregates (replaces the Phase 2 version).
- `school_roster()` — verified + consented learners: display name, last
  active, mocks, best/average, readiness band. Staff only.
- `school_learner_detail(p_user_id)` — one consented learner's summary.
- `school_approve_learner(p_member_id)` / `school_revoke_learner(p_member_id)` —
  owner only; verification and seat release.
- `school_aggregates()` — mocks, average, band distribution, weak topics,
  each suppressed below 5.

Server results:
- `record_mock_result(p_mock_id, p_total, p_score, p_answers)`.

Admin: extend `admin_upsert_school_member` to accept `learner`, and add a
verification/consent view. Admin-only, unchanged pattern.

## 7. Readiness bands

Exhaustive and non-overlapping, highest band first. Applied to a learner's
**server-recorded** mocks; every progress indicator is labelled
**unverified (self-reported)** where it comes from anything other than
`mock_results`.

| Band | Condition |
|---|---|
| Ready | `mocks ≥ 3`, `avg ≥ 70%`, no weak topic |
| Borderline | `mocks ≥ 3` and (`60% ≤ avg < 70%`, or `avg ≥ 70%` with a weak topic) |
| Insufficient evidence | `1 ≤ mocks ≤ 2` and `avg ≥ 60%` |
| At risk | `mocks ≥ 1` and `avg < 60%` |
| No data | `mocks = 0` |

Weak topic = a topic with ≥5 answered and <50% accuracy. Ordering: evaluating
Ready → Borderline → Insufficient → At risk → No data makes the bands
exhaustive.

## 8. RLS and privacy

- `school_members`: keep `select` for own row/own school staff. Learners never
  see other learners. Writes only via RPC.
- `mock_results`: `select` own, or school staff where the subject is a
  consented member of that school, or admin. Insert only via RPC.
- Aggregates and roster are only ever produced by RPCs; no direct table reads.
- k-anonymity: every aggregate count/slice `< 5` is returned as
  `{suppressed:true,text:"fewer_than_5"}` (reuse the Phase 2 `small_count`
  helper). The roster is exempt because the school explicitly added the
  learner, but a learner who has not consented never appears.

## 9. Decisions (owner, 2026-12-04)

1. **Consent gates reporting, not access.** A verified learner keeps content
   access after withdrawing consent; only the school's view of them stops.
2. **Seat consumed at staff approval** (verified), not at consent.
3. **Roster identity is a display name**, learner-set and optional; it falls
   back to `Umunyeshuri` + seat number. Phone/email/auth data is never shown.
4. **Instructors can see the roster** (read-only). Only the owner approves,
   revokes or verifies learners, and only the owner sees payments/reviews.
5. **Retention**: the membership row and `mock_results` are kept for audit but
   excluded from every read on revoke/consent withdrawal. Admin can delete.
6. **Device limit: 2 devices** per learner (the `deviceId` claim is retained;
   enforcement is soft until needed).

## 10. Migration plan (when approved)

1. Add columns + constraints to `school_members`; add `mock_results` (+ optional
   events table).
2. Add `record_mock_result`, learner join/consent and staff roster/aggregate
   RPCs.
3. Rewrite `get_entitlement()` school branch to use verified memberships; keep
   `school_code_info()` as a temporary fallback.
4. Update Phase 2 `school_overview()` to add verified counts + aggregates.
5. RLS/grants for the new tables; explicit revoke of default writes.
6. **No** automatic backfill of `profiles.school_code` into memberships.
   Migration is opt-in per learner via `request_school_seat` + consent.
7. Tests: isolation (learner vs learner, school vs school), seat full, expiry,
   verification, consent grant/revoke immediacy, k-anonymity boundaries,
   entitlement source/cap, cross-school denial, admin learner membership.

## 11. Rollback

- Restore `get_entitlement()` to the `school_code_info()` bridge.
- Drop the Phase 3 RPCs, `mock_results`, the optional events table and the new
  `school_members` columns/constraints.
- Phase 1/2 tables and data are untouched. `school_members` learner rows are
  removed with the columns.

## 12. Implementation (2026-12-04)

Applied to production and deployed.

- Migration `supabase/migrations/2026-12-04-phase3-learner-membership.sql`
  (+ `.rollback.sql`) adds the columns, `mock_results`, the consent-aware
  `can_school_view_user` policy helper, `readiness_band`, `learner_stats`, the
  learner RPCs (`request_school_seat`, `cancel_school_request`, `set_consent`,
  `my_school_data`, `record_mock_result`), the staff RPCs
  (`school_approve_learner`, `school_revoke_learner`, `school_roster`,
  `school_requests`) and the membership-first `get_entitlement()` with the
  bridge fallback.
- `tools/phase3_school_tests.py`: **24 passed, 0 failed** in a rolled-back
  transaction (bands, join/verify/consent, roster exclusion on withdrawal,
  entitlement source + `schoolId`/`seatNo`, access retained after withdrawal,
  seat guard, RLS isolation).
- Client: `sync.js` wrappers; `app.js` learner join/consent/"what your school
  sees" screen, staff **Roster** tab and owner **Requests** tab with approve,
  and `record_mock_result` on mock completion. SW `v45`.
- UI fixtures (local origin): owner tabs overview/roster/requests/payments/
  review; instructor overview/roster; learner none/pending/active/no-consent;
  join, consent and approve actions round-trip; no console errors; no overflow.
- Production: 13 Phase 3 functions and the `mock_results` table are present;
  public data unchanged (2 profiles, 1 payment, 2 schools, 0 members).

## 13. Phase 7 revisions (2026-12-23, local — see docs/32)

- Seat approval now locks the school row and only approves pending requests
  (7a).
- Owners can decline pending requests; removing a learner clears consent and
  seat number, frees the seat, and rejoining starts a clean pending row (7b).
- The Phase 0 school-code bridge (`redeem_school_code` / `school_code_info`) is
  retired; `?school=CODE` links now prefill the join request; `school_overview`
  no longer returns legacy attributed/active7 counts (7c).
- School roster statistics are scoped to mocks taken at/after the current
  `consent_at`; `last_seen_at` via `touch_last_seen()` is the real activity
  timestamp, with a clearly labelled last-mock fallback; `my_school_data().schoolSees`
  matches the roster fields, including `lastActive`/`lastActiveKind` (7d).
- **Phase 7e (2026-12-23, local — see docs/33)** supersedes the optional-consent
  model: decision 1 in §9 (“consent gates reporting, not access”) is replaced by
  mandatory visibility for approved school-seat learners. The consent columns,
  `set_consent()`, the consent UI and consent-scoped stats window are removed;
  visibility runs from seat approval (`verified_at`) until leave/removal, with
  `leave_school_seat()` for learners. Owner and instructors of the school see
  the roster while the seat is active.