# Phase 2 — Learner application redesign (progress report)

Date: 2026-12-05 · SW `inzira-v50`
Scope: `INZIRA_SCREEN_SPECIFICATIONS.md` Part A (learner), presentation only.
Status: **in progress** — slices 2a and 2b complete.

## 1. What was inspected / changed
- Redesigned the **practice selection** (screen spec §6): the 7–9 tile
  "wall of cards" is now a compact grouped **list** (icon · name · count ·
  accuracy bar · chevron).
- Added **road-sign search** (§9): a live search box filtering by sign name
  (RW/EN/FR) and type, with a proper **no-results state**, on both tabs.
- Added shared **empty/state block** (`uiState`) and **first-data states**
  (§3, §14): a brand-new learner no longer sees a misleading "0% readiness";
  Home and Progress show a useful starting state with clear actions.
- Applied the state block to saved questions and sign search (§49 groundwork).

## 2. Files / components affected
- `app.js`: `renderPracticePicker` (list), `renderSigns` (+search, live filter,
  `data-name`, empty state), `renderSaved` (state block), new `uiState` helper,
  `signQuery` state, i18n (`signSearch`, `signNoResults`, `goPractice`).
- `theme-v2.css`: `.ui-state`, `.sign-tools`, `.pick-list/.pick-row/.pick-ico/
  .pick-bar`.

## 3. Existing functionality preserved
Question/answer evaluation, drill logic, saved questions, sign data and meaning,
entitlement/free-tier gating, offline behaviour — unchanged. All controls still
call the same actions (`data-topic`, `data-sign`, `data-act`).

## 4. New functionality completed
- Compact practice list with per-topic progress.
- Live sign search with empty state.
- Shared `uiState` block; first-data states for Home and Progress.

## 5. Database / API / provider changes
None.

## 6. Tests run and results
- `node --check` clean; i18n completeness clean.
- UI verification (fresh origin): practice shows 8 list rows (no grid); signs
  search filters live (`stop` → 1 visible; nonsense → 0 + empty state); a fresh
  account shows the first-data state on Home (no 0% ring) and on Progress (two
  actions); **no console errors**.
- DB suites unaffected (no schema/RLS change) — last run all green
  (14/6/25/17/24/9).

## 7. Known issues / blockers
None new. External blockers unchanged (Phase 5: OTP/push/email providers).

## 8. Visual note
Practice and signs now use the shared premium components and a compact,
scan-first layout instead of a card wall; new learners see guidance, not zeros.

## 9. Remaining in Phase 2 (next slice, 2c)
- Exam intro / active exam / results: presentation polish, keep evaluation.
- Payment/upgrade presentation: clarify terms/state from real data.
- Apply the shared state block across remaining data screens.
