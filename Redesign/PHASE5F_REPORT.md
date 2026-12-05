# Phase 5F — downloadable receipts (progress report)

Date: 2026-12-05 · SW `inzira-v55`
Scope: `INZIRA_SCREEN_SPECIFICATIONS.md` §20 (learner receipts), §36 (admin).
Status: **complete and applied to production.**

## 1. What was built (end-to-end, real data)
- **Server** (`2026-12-05-phase5f-receipts.sql`): `my_receipts()` — security
  definer, returns only the caller's own `payments` rows, each with a stable,
  non-guessable **receipt number** (`INZ-` + derived id), amount, currency, plan,
  method, reference, FT id, status and dates. Unauthenticated → 401. No new
  table.
- **Learner UI**: **Receipts** screen (from Settings) listing the learner's
  payments with status; a **Download** action that generates a self-contained,
  printable HTML receipt (Inzira identity, receipt number, learner name, plan,
  amount/currency, method, reference, date, status). Pending/rejected payments
  are shown with their status and are **never presented as paid**; the receipt
  states it is an Inzira receipt, not a government document.
- **Access control**: receipts come only from the user's own verified
  transaction records via the RPC; no client can request someone else's.

## 2. Files / components affected
- `supabase/migrations/2026-12-05-phase5f-receipts.sql`
- `sync.js`: `myReceipts`
- `app.js`: `renderReceipts`, `loadReceipts`, `receiptHtml`, `downloadReceipt`,
  `receipts` screen + Settings entry, i18n (RW/EN/FR)
- `tools/phase5f_receipts_tests.py`

## 3. Existing functionality preserved
Additive only. Payments, entitlement, FAQ, notifications and school flows are
untouched.

## 4. Database / API changes
Additive: one function (`my_receipts`). Reads existing `payments` only.

## 5. Tests run and results
- `tools/phase5f_receipts_tests.py`: **7 passed, 0 failed** (own receipt only,
  stable number, amount/currency, status carried, admin payment excluded,
  unauthenticated rejected, pending marked pending).
- `--applied` against production: **7 / 0**.
- UI fixture: Receipts lists both a paid and a pending payment with correct
  statuses; Download produces a receipt containing "Inzira", the receipt number
  and the status text; no JS errors.

## 6. Honest limits / blockers
- Receipt is a downloadable/printable **HTML** document (users can Save as PDF
  from the print dialog). No server-side PDF generator is configured.
- Admin receipt **reissue** relies on the existing admin Payments records; a
  dedicated admin receipt tool is not built (not required for the learner flow).

## 7. Next (Phase 5, remaining)
5B support inbox, 5E renewal management, 5G certificates (needs policy),
5H role onboarding (needs decision). OTP stays blocked.