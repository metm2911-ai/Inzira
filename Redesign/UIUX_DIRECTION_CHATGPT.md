# Inzira UX direction — from ChatGPT review

> **SUPERSEDED (2026-12-08):** the authoritative direction is now
> **PRODUCT_UIUX_REDESIGN_SPEC.md** ("Civic Learning"). This file is kept for
> history. Where they differ, follow `PRODUCT_UIUX_REDESIGN_SPEC.md`.

Status: adopted as the working direction (2026-12-08).
Basis: the code-grounded brief in `CHATGPT_UIUX_BRIEF.md`.
Chosen direction: **Roadbook** (structure of **Examiner's Desk** for the timed exam).

## Critique (accepted)
1. Home must answer "what do I do now?" first; streak/totals secondary.
2. Result shows breakdown before a plan; split result from detailed review.
3. Stats mixes mock evidence and practice accuracy; group them and pick one focus.
4. Practice feedback can look like an error report; keep it calm and factual.
5. Exam controls need a priority order (compact top bar, content, thumb bottom bar, secondary navigator).
6. Signs: search first, horizontally scrollable family filters, compact grid.
7. Profile mixes account tasks with learning stats; move performance to Amanota.
8. Admin/school need a "work queue first" pattern, not a form dump.

## Information architecture
Keep the five bottom tabs: **Ahabanza, Kwiga, Ibizamini, Ibyapa, Amanota**.
Profile/account moves out of the bottom tabs into the drawer/account area.
Result screen = score + interpretation + one next action; **review is a separate screen**.

## Direction
**Roadbook** — calm study-guide feel, system font, navy primary, yellow for one cue, few cards, dividers and spacing. **Examiner's Desk** structure for the active exam and review (numbered questions, tabular numerals, reference citations).

## Key screen rules
- **Home**: greeting + "Kora iki ubu?" + one next action + one primary button; compact readiness only if supported by data; destinations lower.
- **Practice**: progress/topic/bookmark row; question; four ≥48px options; after answering show correct/incorrect with icon+text, correct option, short rule + article, one "Soma isomo"; next is primary. No invented explanations.
- **Active exam**: fixed top bar (position + timer), one question, four options, fixed bottom prev/next, secondary expandable navigator, no feedback/celebration, confirm if unanswered.
- **Result**: score/20, pass mark 12/20, pass or retry, one next action, "Reba ibisubizo" secondary; quiet surface; no confetti.
- **Stats**: readiness (clearly an estimate) + one focus; mock metrics together; practice accuracy separate; history/topic bars lower.
- **Signs**: search, horizontal family filters, two-column grid, consistent square images; detail shows one large sign + meaning/action.
- **Profile**: identity + plan status; editable fields; labeled rows for language/theme/help/receipts/certificates/sign-out; no learning tiles.

## Components to standardise
Primary/secondary buttons; page header; section heading; next-action row; progress indicator; question option; answer feedback panel; timer; navigator item; topic row; sign tile; empty state; status chip; list row; confirm sheet.

## Tokens
Type: 26 title / 18 section / 16 body+options / 14 supporting / 12 metadata; tabular numerals for scores/timers.
Spacing: 4 base → 8/12/16/24/32; 16px page padding, 12px between rows.
Touch ≥48px; AA contrast; colour roles from existing tokens; fewer cards; dividers; short opacity/colour motion only; respect `prefers-reduced-motion`.

## Accessibility / low-end
Kinyarwanda wrapping at narrow widths and 200% text; 4.5:1 contrast; text/icon plus colour; labelled icon buttons; focus moved to feedback; timer warnings not per-second; stable exam controls; system fonts + local assets; bottom nav must not cover the primary action.

## Kinyarwanda CTAs (for native review)
Tangira imyitozo · Komeza imyitozo · Kora ikizamini · Reba ibisubizo · Soma isomo · Itoze ibyapa · Bika ikibazo · Subiramo ikizamini
Empty states: "Nta kizamini urakora. Tangira ikizamini cya mbere." · "Nta kibazo urabika…" · "Nta cyapa tubonye…" · "Nta myitozo urakora…" · "Uri kuri murandasi idahari. Komeza wige."

## Stitch prompts
Ten screen prompts (Home, Practice question, Practice feedback, Active exam, Result, Stats, Signs, Sign detail, Profile, Lesson) are in the ChatGPT reply; they share the Roadbook preamble and are used for generation.

## Fact check
- Lessons: the **code has 16** (`data/lessons.js`); the README said 15 and is being corrected.
- Exam: 20 questions / 20 minutes; pass 12/20.