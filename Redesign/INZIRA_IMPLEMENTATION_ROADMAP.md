# INZIRA --- IMPLEMENTATION ROADMAP

## Audit, redesign, feature delivery, integration, security and quality assurance

**Document type:** Engineering execution plan and acceptance criteria\
**Product:** Inzira\
**Instruction:** Work inside the existing project. Do not rebuild from
scratch unless the audit proves a specific part must be replaced and the
reason is approved.

------------------------------------------------------------------------

## 1. Mission

Transform Inzira into a distinctive, premium, reliable driving-theory
learning product for Rwanda while preserving all working features and
implementing the approved new capabilities.

The implementation must deliver: - A cohesive visual identity. - A
redesigned learner application. - Redesigned Admin and School
Consoles. - Functional new features, not UI-only demonstrations. -
Secure backend integration and role-aware access. - Reliable
Android/mobile behaviour. - Regression-tested existing functionality.

Read these three documents before implementation: 1.
`INZIRA_DESIGN_SYSTEM.md` 2. `INZIRA_SCREEN_SPECIFICATIONS.md` 3.
`INZIRA_IMPLEMENTATION_ROADMAP.md`

## 2. Non-negotiable rules

1.  **Audit before editing.** Do not start by replacing the home page or
    installing a new UI kit.
2.  **Preserve the existing product.** Keep current routes/views,
    authentication, database structure, APIs, payment flows, offline
    behaviour, question evaluation and role permissions unless a
    documented migration is approved.
3.  **Do not guess.** Verify every screen, role, provider, metric,
    status and data source in the repository/backend.
4.  **No fake functionality.** A visible control must work. Do not use
    mock API responses or local-only state to pretend that OTP, chat,
    notifications, receipts or certificates are operational.
5.  **No invented data.** Sample data may be used only in isolated
    development fixtures and must be visibly identified as sample.
6.  **Backend security is authoritative.** Hiding a button in the
    frontend is not access control.
7.  **Small, reviewable phases.** Implement in sequence and run tests
    after each phase.
8.  **Do not silently delete features.** If something appears obsolete,
    document evidence and request approval before removing it.
9.  **Keep the existing stack.** Add dependencies only when justified
    and compatible.
10. **Report blockers honestly.** Provider credentials, policies,
    business decisions or legal review may be required.

## 3. Phase 0 --- Repository and product audit

Before changing code, inspect:

### Frontend

-   Framework, language, build tooling and package manager.
-   Routes, navigation and screen/view state.
-   Shared components, styles, theme tokens and assets.
-   Responsive breakpoints and platform-specific behaviour.
-   Capacitor/native integrations and Android configuration, if present.
-   Existing tests, linting, type checking and build commands.

### Backend and data

-   Database schema, migrations and relationships.
-   Authentication provider and session handling.
-   Role model and authorisation rules.
-   API endpoints/server functions.
-   Supabase/RLS policies or equivalent access controls, if used.
-   File storage and access policies.
-   Offline cache, sync and conflict handling.
-   Analytics and event tracking.

### Business functionality

-   Question count, question IDs, answers and explanations.
-   Road-sign count/assets and categories.
-   Lessons and lesson completion.
-   Practice and mock exam evaluation.
-   Progress calculations.
-   Payment provider/manual verification process.
-   Subscription entitlements and expiry logic.
-   School membership, roles and learner consent.
-   Existing admin actions and audit trail.

### Audit deliverables

Create an audit report in the repository containing: - Actual stack and
architecture. - Screen/route inventory. - Existing feature inventory. -
Role/permission matrix. - Data model summary. - External
service/provider inventory. - Test/build commands and baseline
results. - Risks, missing credentials and blockers. - A mapping from
every specification item to `existing`, `new`, `conditional`,
`not present` or `blocked`.

Do not claim a feature is implemented merely because a UI component or
menu item exists. Verify the complete workflow.

### Baseline tests

Before redesign: - Install using the existing package manager and
lockfile. - Run existing tests, lint, type checks and production
build. - Record failures that existed before modifications. - Capture
current route and workflow behaviour for regression comparison. - Do not
hide pre-existing failures; list them separately.

**Phase 0 acceptance:** The team can explain what exists, what works,
what is incomplete, what is new and what external dependencies are
required.

## 4. Phase 1 --- Design translation and system foundation

Use `INZIRA_DESIGN_SYSTEM.md`.

Tasks: - Inspect existing brand assets and current visual identity. -
Propose/finalise palette tokens based on existing brand or documented
approval. - Define typography, spacing, radii, borders, elevation and
breakpoints. - Build shared buttons, inputs, badges, navigation, tabs,
tables, dialogs, progress, empty states, loading states and feedback
components. - Establish accessible focus, disabled, pressed, loading and
error states. - Create visual test pages or storybook-style previews
only if the project already supports them or the addition is
lightweight. - Remove duplicated styling gradually; avoid a risky
one-shot rewrite.

Acceptance: - Tokens are centralised. - Components are reusable and
consistent. - Keyboard and touch interaction works. - No new visual
library is added without justification. - Build and baseline tests still
pass.

## 5. Phase 2 --- Learner application redesign

Implement the learner screens in `INZIRA_SCREEN_SPECIFICATIONS.md`.

Recommended order: 1. Application shell and navigation. 2. Home and
onboarding. 3. Lessons and lesson detail. 4. Practice selection and
active practice. 5. Saved questions. 6. Road signs library and detail.
7. Exam introduction and active examination. 8. Results and review. 9.
Performance/progress. 10. Profile, authentication, settings and password
recovery. 11. Payment/upgrade presentation.

Requirements: - Reuse existing data and evaluation services. - Keep
current route/deep-link behaviour unless migration is tested. - Keep
offline learning and sync intact. - Validate Android back navigation,
keyboard handling and safe areas. - Build empty/loading/error/offline
states. - Test on narrow Android viewport sizes and a real Android
device/emulator if available.

Acceptance: - Existing learner journeys still work. - Question content
and scoring are unchanged. - No data is lost. - Visual system is
consistent. - All controls work.

## 6. Phase 3 --- Admin Console redesign

Implement the verified Admin Console areas: - Overview. - Insights. -
Payments. - Learners. - Schools. - Content. - System.

Then add new management areas only after their backend workflows
exist: - Notifications. - Support. - OTP monitoring. - Subscriptions and
receipts. - Certificates. - FAQ/help content.

Requirements: - Role-based navigation. - Server-side authorisation for
every privileged operation. - Search, filters, sorting and pagination
appropriate to data volume. - Audit trails for sensitive actions. -
Responsive desktop/tablet/mobile layouts. - No fabricated metrics.

Acceptance: - Existing admin workflows still function. - Users cannot
access actions beyond their permissions through direct API calls. -
Tables remain usable on small screens. - Sensitive information is not
exposed.

## 7. Phase 4 --- School Console redesign

Implement verified existing workflows: - Overview. - Learner roster. -
Learner requests. - Payments. - Reviews. - Staff/membership
management. - Individual learner view. - Join-school workflow. - Consent
management.

Then add approved school notifications, learner achievement visibility
and performance reporting where permissions and consent allow.

Requirements: - Preserve current role distinctions. - Enforce
permissions in backend/API/database policies. - Respect learner consent
for every school-facing data request. - Avoid leaking data between
schools. - Log sensitive membership and role changes.

Acceptance: - Cross-school data isolation is tested. - Consent changes
are reflected in data access. - Role-specific controls are enforced
server-side. - Existing membership workflows continue to work.

## 8. Phase 5 --- New feature implementation

Do not build all new features as one large frontend-only release.
Implement and integrate them in dependency order.

### 5A. Notification foundation

Backend: - Persistent notification records. - Recipient/audience
rules. - Read/unread state. - Category and destination metadata. - User
preferences. - Delivery channel abstraction. - Idempotent event
creation.

Frontend: - Notification centre. - Detail/destination handling. -
Category filters. - Preference controls. - Empty/loading/error states.

Push/SMS/email delivery is conditional on provider configuration. In-app
notifications can be implemented independently if the backend supports
them.

### 5B. Support messaging

Backend: - Conversation and message records. - Conversation ownership. -
Staff assignment and status. - Message permissions. - Audit history. -
Rate limits and abuse controls.

Frontend: - Learner conversation creation and thread. - Admin support
queue and reply workflow. - Sending, sent, failed and unread states. -
Clear response expectations.

Do not call it live chat unless real-time delivery is implemented. A
persistent asynchronous support inbox is acceptable and should be
labelled honestly.

### 5C. FAQ/help centre

-   Searchable, categorised articles.
-   Authorised admin editing/publishing.
-   Content review for legal, exam and payment answers.
-   Support escalation from an article.

### 5D. Phone OTP verification

Dependencies: - Choose an SMS/OTP provider. - Confirm service
availability and costs in Rwanda and for target users. - Configure
secrets only in secure server environment. - Implement server-side
expiry, attempt limits, resend throttling and abuse prevention. - Verify
the number through trusted provider/backend result.

Do not store or log OTP values in plaintext. Do not accept a
client-generated verification result.

### 5E. Subscription renewal management

-   Define manual versus automatic renewal from actual business policy.
-   Store authoritative subscription state and dates.
-   Process payment events idempotently.
-   Grant/revoke entitlements server-side.
-   Handle pending, successful, failed, expired, refunded and disputed
    states only where applicable.
-   Notify learners based on configured rules.

### 5F. Downloadable receipts

-   Generate from verified transaction records.
-   Use unique receipt identifiers.
-   Protect access to receipt files.
-   Include correct amount, currency, transaction date and purchased
    service.
-   Prevent receipts from being generated as paid for pending/failed
    transactions.

### 5G. Certificates and achievements

-   Obtain product-owner approval for eligibility criteria and wording.
-   Make clear that an Inzira certificate is not an official government
    licence or qualification unless formally accredited.
-   Evaluate eligibility server-side.
-   Generate unique certificate identifiers.
-   Provide verification and revocation/correction workflows.
-   Preserve issuance audit records.

### 5H. Role-selection onboarding

-   First verify the supported role model.
-   Let users select only roles they are eligible to request.
-   Privileged roles require invitation, approval or another trusted
    assignment process.
-   Enforce role changes server-side.

**Phase 5 acceptance:** Each feature works end-to-end with real
persistence, permissions, error handling and operational configuration.
If a provider or policy is unavailable, document the blocker and leave
the feature clearly unavailable rather than fake.

## 9. Phase 6 --- Integration and end-to-end QA

Test complete workflows, not just individual components.

### Learner tests

-   Sign up/sign in/sign out.
-   Password recovery.
-   OTP verification, expiry, resend and rate limit.
-   Lesson navigation and completion.
-   Practice answer evaluation and explanation.
-   Save/unsave question.
-   Road-sign browsing.
-   Exam start, navigation, timeout, submission and result.
-   Progress calculations.
-   Payment success/failure/pending.
-   Subscription expiry and renewal.
-   Receipt download and access control.
-   Notification preferences and read state.
-   Support conversation and replies.
-   Certificate eligibility, issue, download and verification.
-   Offline access and sync, where supported.

### Admin tests

-   Role access and forbidden direct API requests.
-   Payment review and duplicate processing.
-   Learner and school management.
-   Content management.
-   Notification audience and send audit.
-   Support assignment/reply.
-   OTP monitoring without OTP disclosure.
-   Subscription and receipt management.
-   Certificate issue/revoke.
-   FAQ publishing.

### School tests

-   Owner/admin/instructor or actual supported roles.
-   Learner request approval/rejection.
-   Roster visibility.
-   Consent grant/revoke.
-   Cross-school isolation.
-   Performance visibility.
-   School notifications and certificates under consent rules.

### Security tests

-   Unauthenticated access to protected resources.
-   Cross-user record access.
-   Cross-school record access.
-   Privilege escalation by modifying client requests.
-   Direct API calls bypassing hidden UI controls.
-   Storage/file URL access.
-   Rate limiting and brute-force resistance.
-   Sensitive data in logs and error messages.
-   Duplicate payment/provider callbacks.
-   Session expiry and revocation.

### Visual and accessibility tests

-   Small Android viewport.
-   Typical Android viewport.
-   Tablet.
-   Desktop admin.
-   Keyboard navigation.
-   Screen-reader labels where available.
-   Contrast and scalable text.
-   Reduced-motion preference.
-   Long content and translated text expansion.
-   Loading/empty/error/offline states.

## 10. Phase 7 --- Release preparation

Before release: - Run production build. - Run all tests, lint and type
checks. - Review database migrations and backup/rollback plan. - Confirm
production environment variables and provider secrets. - Verify payment
callbacks and entitlement logic. - Verify privacy policy and consent
wording for new data collection. - Confirm support staffing and response
process. - Confirm SMS/push/email costs and operational limits. - Review
Android package permissions and release configuration. - Test upgrade
from the currently deployed version. - Prepare release notes and
rollback plan.

Never deploy schema changes without a tested migration and backup
strategy.

## 11. Suggested execution order and dependencies

  Order   Workstream                 Dependency
  ------- -------------------------- ---------------------------------------------
  0       Audit and baseline         None
  1       Design system              Audit and brand asset review
  2       Learner redesign           Design system
  3       Admin redesign             Design system and role audit
  4       School redesign            Design system, roles and consent audit
  5A      Notifications foundation   Backend architecture
  5B      Support messaging          Backend and staff workflow
  5C      FAQ/help centre            Approved content and admin permissions
  5D      OTP                        Provider, cost and server configuration
  5E      Subscription renewal       Payment and entitlement model
  5F      Receipts                   Verified transaction records
  5G      Certificates               Approved eligibility and verification rules
  5H      Role onboarding            Confirmed role model
  6       Integration and QA         All implemented work
  7       Release                    QA and operational readiness

The coding agent may adjust ordering based on actual dependencies, but
it must explain the reason and preserve the acceptance criteria.

## 12. Definition of done

A work item is complete only when:

-   [ ] It matches the design system and screen specification.
-   [ ] It uses real data and correct source-of-truth logic.
-   [ ] All visible actions work.
-   [ ] Loading, empty, error, success and disabled states are
    implemented.
-   [ ] Backend permissions are enforced.
-   [ ] Sensitive data is protected.
-   [ ] Mobile and desktop behaviour is tested where applicable.
-   [ ] Accessibility has been reviewed.
-   [ ] Existing functionality has passed regression tests.
-   [ ] New tests cover the critical workflow.
-   [ ] No fake data or fake success state remains.
-   [ ] Documentation/configuration requirements are updated.
-   [ ] Any external dependency or blocker is clearly reported.

## 13. Required progress reports from the coding agent

At the end of each phase, provide:

1.  What was inspected or changed.
2.  Files/components/routes affected.
3.  Existing functionality preserved.
4.  New functionality completed.
5.  Database/API/provider changes.
6.  Tests run and their results.
7.  Known issues and blockers.
8.  Screenshots or a concise visual comparison where possible.
9.  Exact next phase and dependencies.

Do not report "complete" if only the UI has been built while the backend
workflow is missing.

## 14. Master instruction to the coding agent

You are the senior product designer, frontend engineer and full-stack
engineer responsible for implementing Inzira using the three
specification documents.

First read all three documents completely. Then audit the existing
repository and backend before changing anything. Produce the Phase 0
audit report and baseline test results. Do not begin the redesign until
you have mapped current screens, features, routes, data sources, roles,
permissions, payment flows and offline behaviour.

After the audit, implement the roadmap phase by phase. Treat the design
system as the visual source of truth and the screen specification as the
product behaviour source of truth. Treat existing verified functionality
as protected. Treat explicitly marked new features as approved
additions, but implement them end-to-end and only when their provider,
policy and backend dependencies are available.

Do not rebuild the app from scratch, remove working features, invent
data, fake integrations, weaken security or silently change business
rules. Do not stop after producing mockups or static screens. Build the
actual product, test the critical journeys and report blockers honestly.

If a requirement conflicts with the existing architecture, explain the
conflict and propose the safest compatible solution before making a
breaking change. If information is missing, inspect the code and
configuration first; ask for clarification only when a business
decision, credential or external approval is genuinely required.

The final result must feel like a polished, trustworthy, commercially
credible learning product for Rwanda: distinctive learner experience,
professional administration tools, privacy-respecting school workflows
and reliable real-world functionality.
