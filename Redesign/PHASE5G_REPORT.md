# Phase 5G — practice certificates (progress report)

Date: 2026-12-05 · SW `inzira-v58`
Scope: `INZIRA_SCREEN_SPECIFICATIONS.md` §24 (learner) + §37 (admin).
Status: **complete and applied to production.**

## 1. Owner decisions applied
- **Name:** "Inzira Practice Certificate" (Kinyarwanda "Icyemezo cy'imyitozo").
- **Eligibility (server-verified):** at least **3 server-recorded mocks** with an
  **average of 70%+** (from `mock_results`, not client self-report).
- **Not a government document:** the certificate and every screen state it is an
  Inzira practice record, **not** a licence/national qualification and not a
  replacement for the official exam.
- **One certificate per learner.** A **revoked** certificate **cannot be
  re-issued** (re-issue returns the existing row, including revoked).

## 2. What was built
- **Database** (`2026-12-05-phase5g-certificates.sql`): `certificates` (user,
  unique non-guessable `code`, achievement, mocks, avg, status issued/revoked,
  audit `revoked_by`/`revoke_reason`). RLS: own or admin.
- **RPCs:** `certificate_status` (progress + certificates), `issue_certificate`
  (eligibility check + idempotent issue), `verify_certificate` (public/anonymous,
  minimal fields only), `admin_certificates_list`, `admin_certificate_revoke`.
- **Learner UI:** Certificates screen (Settings) with eligibility progress, the
  issued certificate (code, date), **download** (printable HTML) and a copyable
  **verification link**.
- **Public verify:** opening `?verify=CODE` shows valid / revoked / not-found,
  with only name, achievement and date (no phone/email). Works without sign-in.
- **Admin UI:** Certificates tab — list with status, **revoke with a reason**.

## 3. Files / components affected
- `supabase/migrations/2026-12-05-phase5g-certificates.sql`
- `sync.js`: `certificateStatus`, `issueCertificate`, `verifyCertificate`,
  `adminCertificatesList`, `adminCertificateRevoke`
- `app.js`: Certificates screen + verify screen + admin tab + handlers, Settings
  entry, `?verify` boot handling, i18n (RW/EN/FR)
- `tools/phase5g_certificate_tests.py`

## 4. Database / API changes
Additive: 1 table, 5 functions. Public verify is anon-executable but returns
only validity + name + achievement + date.

## 5. Tests run and results
- `tools/phase5g_certificate_tests.py`: **11 passed, 0 failed** (not eligible
  with no mocks; issue refused; eligible at 3×≥70%; issue + code; idempotent
  re-issue; public verify valid; unknown code; admin list; revoke; revoked
  verifies as revoked; non-admin denied).
- `--applied` on production **11 / 0**; support suite re-checked **15 / 0**.
- UI fixture: Certificates shows 3/3 and 80%/70% with the code + download;
  `?verify=CODE` shows "Certificate is valid"; no JS errors.

## 6. Honest limits
- Eligibility uses average over all recorded mocks; a future "best N" rule can
  be added if desired.
- Verification page is a query-string screen (`?verify=`), not a separate route.

## 7. Next
Phase 5H role onboarding (completed alongside — see PHASE5H_REPORT). 5D OTP
remains blocked (no SMS provider).