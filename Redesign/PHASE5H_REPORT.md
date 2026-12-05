# Phase 5H — role onboarding (progress report)

Date: 2026-12-05 · SW `inzira-v58`
Scope: `INZIRA_SCREEN_SPECIFICATIONS.md` §4 + §5H.
Status: **complete and deployed** (front-end only; no schema change).

## 1. Owner decision applied
- **No new privileged roles.** The model stays `learner`, `admin` (server-set)
  and school `owner`/`instructor`/`learner` (created/granted server-side).
  Adding roles would enlarge the security surface for no product gain right now.
- Onboarding therefore adds a **role-selection step that grants nothing**: it
  explains the learner path vs the school-staff path and tailors the message,
  but **never self-assigns** a role. Admin and school accounts remain
  server-created/invited.
- The selection is stored only as `state.onboardRole` (a UI preference); it is
  **not** used for authorisation anywhere.

## 2. What was built
- A fourth welcome step "How will you use Inzira?" with two plain-language
  choices: **Learner** and **Teacher / school**.
- Choosing "school" shows an honest message: school accounts are created by
  Inzira — sign in with the account your school gave you. It does not unlock
  staff features.
- Choosing "learner" (or skipping) continues to Home as a normal learner.
- Screen-reader-friendly buttons; follows the existing welcome visual system.

## 3. Files / components affected
- `app.js`: `renderWelcome` role step, `welcome-next` flow, `welcome-role`
  handler, i18n (RW/EN/FR).

## 4. Database / API changes
None. Roles and permissions are unchanged and remain server-enforced.

## 5. Tests / verification
- UI (real PWA origin, fresh state): Welcome → three steps → **role step** shows
  both choices → choosing **Learner** → Home, `onboarded=true`, **no console
  errors**.
- No backend impact; prior suites unaffected.

## 6. Honest limits
- "School staff" is informational in the app; there is no self-service school
  signup (by design).
- A future "school administrator" role can be added if a real need appears, with
  its own server-side authorisation — not now.

## 7. Phase 5 status
5C, 5A, 5F, 5E, 5B, 5G, 5H are live. **5D phone OTP remains blocked** (no SMS/OTP
provider and no SMTP for email), left clearly unavailable rather than faked.