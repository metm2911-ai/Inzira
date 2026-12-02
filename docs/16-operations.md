# Operations runbook

For the person running Inzira day to day. Every procedure here is one you may
need at 8pm with no developer available.

## Daily (5 minutes)

1. **Payments waiting.** Open the app → Settings → **Kwemeza ubwishyu**.
2. For each claim, paste the MoMo SMS into **Genzura SMS ya MoMo**.
   - Green: approve.
   - Red: reject — the amount does not match.
   - Amber: no claim has that FT Id. Ask the learner for the FT Id again; do not
     approve on trust.
3. If nobody paid, do nothing. There is no penalty for an empty queue.

Rejecting is not rude: the learner sees the status and can resubmit with the
correct FT Id.

## Weekly (15 minutes)

1. Run `supabase/reports.sql` in the Supabase SQL editor.
2. Export the four result sets: summary, weak topics, roster, seats.
3. Send each school its roster and seats used.
4. Flag any school below 30% activation to its contact — that is an onboarding
   problem, not a product problem.

## Deploying a change

```
git add -A
git commit -m "..."
git push origin main
```

Vercel builds nothing and publishes within a minute.

Checklist before pushing:

- [ ] `node --check app.js` (and any other changed JS file)
- [ ] Bump `CACHE` in `sw.js`
- [ ] Bump the version in `tools/build_data.py` and run it if content changed
- [ ] Load the app locally once and click through the changed screen
- [ ] Nothing secret in the diff (`git diff --cached | findstr /i password`)

After pushing, verify the live site actually changed:

```powershell
(Invoke-WebRequest https://menyamategeko.vercel.app/data/bank.js -UseBasicParsing).Content -match '"version":"([^"]+)"'
```

## Rolling back

Vercel keeps every deployment. Fastest fix is a revert commit, not a rewrite:

```
git revert <bad-commit>
git push origin main
```

If the database is also wrong, restore the affected rows from a Supabase backup
(Database → Backups) before reverting code.

## Applying a database migration

Migrations are **never** applied automatically by a deploy.

```powershell
$env:INZIRA_PG = "postgresql://postgres.<ref>:<password>@aws-0-eu-central-1.pooler.supabase.com:5432/postgres"
python tools/apply_sql.py supabase/migrations/<file>.sql --dry-run
python tools/apply_sql.py supabase/migrations/<file>.sql
```

The script prints the tables, columns, policies and functions it found, so a
missing grant is visible immediately. Unset `INZIRA_PG` afterwards.

Or, without putting the password in the shell history:

```powershell
python tools/apply_sql.py --prompt supabase/migrations/<file>.sql
```

## Making someone an admin

```sql
update public.profiles p set role = 'admin'
  from auth.users u
 where u.id = p.id and u.email = 'person@example.com';
```

The person signs out and back in (or reloads). The **Kwemeza ubwishyu** card
appears in Settings. Admin is not the same as paid: it grants no content.

## Onboarding a school

1. Add the school to `data/schools.js`: `name`, `seats`, `expires`, `active`.
2. Bump the SW cache and push.
3. Send the link `https://menyamategeko.vercel.app/?school=CODE` and the QR.
4. Confirm in the roster query that seats start being used.

Revoking: set `active: false` or remove the entry, push, bump the cache. Devices
lose access on their next launch (paid accounts are exempt).

Full playbook: [09-school-onboarding.md](09-school-onboarding.md).

## Rotating secrets

Do this at the end of a build cycle, and immediately if a secret is pasted
anywhere public.

1. **Supabase database password** — Settings → Database → Reset password. Update
   wherever it is stored; nothing in the app uses it.
2. **Supabase anon key** — only rotate if abused; it is public and shippable.
   Rotating requires updating `data/cloud.config.js` and redeploying.
3. **Vercel token** — revoke in Vercel → Settings → Tokens, issue a new one.
4. **Admin accounts** — set `role = 'learner'` for anyone who should no longer
   approve payments.

## When something is wrong

| Symptom | First check | Fix |
|---|---|---|
| Users see an old version | `CACHE` in `sw.js` unchanged since the edit | Bump it, push; tell users to reload twice or use Genzura amakuru |
| Admin card missing | `profiles.role` for that account | Promote, sign out and in |
| Payment approve fails | Migration applied? Function granted? | `python tools/apply_sql.py …` and read the printed policy list |
| "Ntibyakunze" on submit | Is `payments` table present? Is the FT Id duplicated? | Check the row, check the unique index |
| Accounts cannot sign in | Supabase project paused (free tier sleeps) | Restore the project in the dashboard |
| App works but images are blank | `data/precache.js` stale | Rebuild with `tools/build_data.py` |

## Costs

| Service | Free tier | What breaks first |
|---|---|---|
| Supabase | 500 MB DB, 50k MAU, pauses after 1 week idle | Project pause, not storage |
| Vercel | 100 GB bandwidth/month | Bandwidth if the app goes viral |
| Domain | — | Not purchased; the vercel.app URL is canonical |

## Backups

Supabase keeps daily backups on paid plans; on the free tier, export the
`profiles`, `progress` and `payments` tables weekly:

```sql
copy (select * from public.payments) to stdout with csv header;
```

A local copy of `data/` plus this repository is enough to rebuild the product.