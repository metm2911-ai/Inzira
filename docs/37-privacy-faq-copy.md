# FAQ copy, privacy notice and retention decisions

Date: 2026-12-23 · SW `inzira-v86`

## Help/FAQ copy (production)

Applied `supabase/migrations/2026-12-23-phase8-faq-copy.sql` to production
(`faq_articles`, published rows):

- **learning**: offline wording aligned with "practice questions" and "mock exams".
- **schools**: replaced the obsolete consent answer. Approval gives a seat and
  starts visibility; owner/instructors see display name, seat number, mock
  scores, weak topics, readiness band and recent activity from approval; never
  phone, email, raw answers or pre-approval activity. Leaving ends visibility;
  rejoining needs a new request + approval. A paused/expired school licence
  hides learner data until active again.
- **exams**: "ikizamini cy'imyitozo" terminology; explicitly a practice exam
  only, not the official provisional-licence exam, which is booked separately
  through Irembo.
- A rollback file restores the 2026-12-05 seed text if needed.

## Public privacy notice

- Page: `privacy/index.html` → `/privacy/` (RW default, EN/FR switch).
- Linked from: app **Settings → Help → Privacy notice**, the landing/download
  footer (`footPrivacy`), and linked internally to `/` and `/download/`.
- Contact route uses the existing **Help → Support** inbox or the WhatsApp
  community (no new email/phone invented).

## Retention and deletion rules (now stated publicly)

| Data | Retention |
|---|---|
| On-device data | Until erased in Settings → Erase all data or app/browser data is cleared |
| Account, profile, progress, mock results, answers, certificates, notification reads | While account is active; deleted within 30 days after a verified deletion request |
| School seat records | While active; closed and hidden from the school after leaving/removal; deleted with account or on request |
| Payments/receipts | As needed for accounting, tax, fraud prevention or disputes; otherwise deleted within 30 days after a verified request |
| Support conversations | Deleted within 30 days after a verified request or after 24 months of inactivity |
| Product events | Up to 12 months, then deleted; earlier deletion on request |

Deletion/access/correction requests are handled manually through **Help →
Support** (sign-in required) after verifying account ownership. This is a pilot
process; there is no automated erasure job yet.

## Minors and guardians

- Inzira is intended for people preparing for the provisional driving licence;
  official applicants must be 18.
- Not directed to children under 16.
- Ages 16–17 should use it with the knowledge and agreement of a parent or
  guardian.
- If an under-16 account is discovered, it is deleted.

These are policy decisions recorded in the public notice; legal review is still
recommended before a commercial launch.
