# Payments (MoMo reference + manual approval)

Status: **built, not applied, not deployed.** The table does not exist on the
live database yet. No production row was changed.

- Schema + RPCs: `supabase/migrations/2026-12-02-payments.sql`
- Client: `sync.js` (API) and `app.js` (`renderPay`, `renderAdmin`, `submitPay`,
  `adminDecide`)
- Prices, number and code live in one place in `app.js`:
  `PLANS` and `MOMO`. Change them there, not in the views.

## Prices

| Plan id | Duration | Price | Per day |
|---------|----------|-------|---------|
| `day` | 1 day | 200 RWF | 200 |
| `week` | 7 days | 700 RWF | 100 |
| `month` | 30 days | 1 500 RWF | 50 |
| `quarter` | 90 days | 2 500 RWF | 28 |

`month` is marked `popular` and is the default selection.

## Payment details shown to the learner

- MoMo number: **0781147055**
- MoMo Pay code: **`*182*8*1*857391#`**
- Name: **Inzira**
- A per-attempt reference like `INZ-2TZ7QX`, kept stable until the payment is
  submitted, then regenerated.

## Flow

1. Free learner taps "Fungura byose" (home card, practice banner or Settings).
2. Chooses a duration. The screen shows the amount, the MoMo number, the code
   and the reference.
3. Pays on their phone, then taps "Nishyuye" and enters the transaction number
   from the MoMo SMS (and optionally the phone used).
4. The app inserts a `pending` row. The learner sees "Twabonye ubwishyu bwawe".
5. The admin opens Settings → "Kwemeza ubwishyu", matches the transaction
   number against the MoMo statement, and approves or rejects.
6. Approving extends `profiles.plan_expires` and sets `plan = 'full'`; the app
   picks it up on the next launch or sync and shows the expiry date.

## Security model

- RLS: a learner can insert only their own row and only with
  `status = 'pending'`; they can read only their own rows; only an admin can
  update or read everything.
- `is_admin()` is `security definer`, reading `profiles.role = 'admin'`.
- Approval and rejection go through `approve_payment` / `reject_payment`, also
  `security definer`, granted to `authenticated` but re-checking `is_admin()`.
  Approval extends from the later of now and the current expiry, so paying early
  is never a loss.
- `txn` is unique except for rejected rows, so a mistyped transaction can be
  resubmitted after rejection but cannot be reused once approved.
- The client-side gate is still soft (documented): a determined user could fake
  it locally. The server row is the record of truth; the school/paid reports read
  from the database.

## Making someone an admin

After applying the migration:

```sql
update public.profiles set role = 'admin'
 where id = (select id from auth.users where email = 'you@example.com');
```

The admin UI appears only for a signed-in account whose profile has
`role = 'admin'`. Sign out and back in (or reload) after the update.

## Applying

```
$env:INZIRA_PG = "postgresql://postgres.zmvxpatscxkvwymthkgc:<password>@aws-0-eu-central-1.pooler.supabase.com:5432/postgres"
python tools/apply_sql.py supabase/migrations/2026-12-02-payments.sql --dry-run
python tools/apply_sql.py supabase/migrations/2026-12-02-payments.sql
```

Or paste just the password at a hidden prompt:

```
python tools/apply_sql.py --prompt supabase/migrations/2026-12-02-payments.sql
```

The script prints the payments table, the three functions and the policies it
found, so a failed grant is visible immediately.

Nothing is applied automatically, and the file is excluded from the deployed
site by `.vercelignore`.

### Test plan to run once applied

Use a throwaway account, then delete it and its rows.

1. Sign up a test account; confirm `loadProfile` still returns `plan`, `name`,
   `phone` (the column fallback is no longer exercised).
2. Insert a pending row through the app. Confirm a second identical `txn` is
   rejected by the unique index.
3. As the test learner, confirm `select` sees only their own row and that an
   `update` to `status='approved'` is refused (RLS).
4. As admin, approve. Confirm `profiles.plan = 'full'`, `plan_expires` moved
   forward by the plan's days, and the row became `approved` with `reviewed_by`.
5. Approve the same row again: it must be a no-op, not a second extension.
6. Reject another row; confirm the learner sees it and that its `txn` can be
   reused on a new submission.
7. Confirm an unauthenticated request to `approve_payment` fails.
8. Expiry: with `plan_expires` in the past, reload the app and confirm the gate
   falls back to the free tier even with no network.

## Not built yet

- No SMS or MoMo API integration: approval is manual by design, matching how the
  competitor operates and how a small pilot can be run honestly.
- No receipts by email/SMS; the learner sees the status and expiry in-app.
- Auto-expiry notifications are not sent.
