# Documentation index

Everything needed to run, change, sell and audit Inzira. If a document disagrees
with the code, the code wins — then fix the document in the same commit.

## Start here

| # | Document | Audience | Status |
|---|---|---|---|
| — | [README](../README.md) | everyone | current |
| 00 | This index | everyone | current |
| 15 | [Architecture](15-architecture.md) | developers | current |
| 16 | [Operations runbook](16-operations.md) | owner / operator | current |
| 17 | [QA and release](17-qa-and-release.md) | whoever ships | current |
| 18 | [Roadmap and open decisions](18-roadmap.md) | owner | living |
| 19 | [Design system](19-design-system.md) | design / front-end | draft |
| 20 | [Kinyarwanda style](20-kinyarwanda-style.md) | anyone writing UI copy | current |

## Product and business

| # | Document | What it answers |
|---|---|---|
| 01 | [Business plan](01-business-plan.md) | What this is, who pays, how it grows |
| 02 | [Pricing](02-pricing.md) | What we charge, B2C and B2B |
| 03 | [School pilot agreement](03-school-pilot-agreement.md) | The 8-week pilot contract |
| 04 | [Launch checklist](04-launch-checklist.md) | 90-day plan with done-tests |
| 05 | [Content review](05-content-review.md) | How the bank is reviewed and repaired |
| 06 | [Brand and claims](06-brand-and-claims.md) | What we may and may not say |
| 10 | [Customer insights](10-customer-insights.md) | What learners and schools told us |
| 11 | [Pitch and positioning](11-pitch-and-positioning.md) | How to sell, objection by objection |
| 12 | [Competitor teardown](12-competitor-teardown-provizwari.md) | PROVIZWARI, measured |

## Build and operate

| # | Document | What it answers |
|---|---|---|
| 07 | [Content editing](07-content-editing.md) | Add or fix a question or image |
| 08 | [Accounts and sync](08-accounts-and-sync.md) | Supabase setup, RLS, the schema |
| 09 | [School onboarding](09-school-onboarding.md) | From signature to working codes |
| 13 | [Lessons and sign library](13-lessons-and-sign-library.md) | Sources, scope, review flags |
| 14 | [Payments](14-payments.md) | MoMo flow, admin approval, security |
| 15 | [Architecture](15-architecture.md) | How the pieces fit |
| 16 | [Operations](16-operations.md) | Daily, weekly, and when something breaks |
| 17 | [QA and release](17-qa-and-release.md) | What to test before shipping |
| 42 | [SEO and discoverability](42-seo-discovery.md) | Crawl/index setup, structured data, target queries, Search Console steps |
| 43 | [Referrals and trial passes](43-referrals.md) | Server-authoritative invite codes, 40-minute banked passes, kill switches, worker purge and limits |

## Historical

| Document | Why it is kept |
|---|---|
| [archive/deployment-readiness-2026-11.md](archive/deployment-readiness-2026-11.md) | The v0.14 launch readiness review. Superseded by 15–17; kept for the image and cache findings. |

## Conventions

- One topic per file, numbered. New documents take the next number.
- State the **date** and the **version** when a document describes a snapshot.
- Never write a number (questions, prices, seats) in two places without saying
  which one is authoritative.
- Anything that changes production (SQL, DNS, keys) belongs in 16 as a procedure,
  not in a chat message.