# INZIRA --- SCREEN-BY-SCREEN SPECIFICATIONS

## Learner app, Admin Console, School Console and new feature interfaces

**Document type:** Screen and workflow design specification\
**Product:** Inzira\
**Audience:** Product designer, frontend engineer, backend engineer and
coding agent\
**Important:** The screens below are a target specification. The coding
agent must first inspect the actual repository and map each item to
existing routes, components and backend capabilities. This document does
not claim that every listed screen or new feature currently exists.

------------------------------------------------------------------------

## 1. How to interpret this document

Every requirement belongs to one of three categories:

-   **EXISTING --- VERIFY AND PRESERVE:** Reported as part of the
    current Inzira product or packaged frontend. Confirm it in the
    repository and preserve its working behaviour.
-   **NEW --- IMPLEMENT:** An approved product addition. It must be
    built end-to-end, not represented by a decorative mockup.
-   **CONDITIONAL --- VERIFY:** Implement only if the corresponding
    role, provider, policy or capability is supported by the actual
    system.

The APK/package inspection previously described a web-based/Capacitor
frontend and reported learner learning flows, Admin Console areas and
School Console areas. The full source repository, backend
implementation, database policies and payment-provider configuration
were not established by that inspection. Audit them before making
technical assumptions.

## 2. Shared screen composition rules

Each screen should define:

1.  Page purpose.
2.  Main user task.
3.  Visual hierarchy.
4.  Content and data sources.
5.  Primary and secondary actions.
6.  Loading, empty, error, disabled and success states.
7.  Mobile/desktop behaviour.
8.  Role and permission rules.
9.  Analytics or audit events where appropriate.

Use the shared design system in `INZIRA_DESIGN_SYSTEM.md`.

Do not add a new route if the existing application uses an internal
view/state system and the screen can be implemented consistently within
it. Preserve established navigation and deep links unless a migration is
planned and tested.

------------------------------------------------------------------------

# PART A --- LEARNER APPLICATION

## 3. Learner home

**Category:** EXISTING --- VERIFY AND PRESERVE; redesign the
presentation.

**Purpose:** Give the learner a clear next step and a quick overview of
their learning.

**Layout:** - A compact greeting/header with the learner's name only
when available and appropriate. - A strong primary learning area showing
the next recommended activity or continuation action. - A compact
progress summary using real completed lessons/questions/exams data. - A
clear set of quick destinations for practice, road signs, lessons and
mock examinations. - A small recent-activity or learning-history area
only if real activity data is available. - A restrained daily goal or
streak area only if the product has a real, defined tracking mechanism.

**Actions:** - Continue learning. - Start practice. - Browse road
signs. - Open mock examinations. - View full progress.

**Rules:** - Do not invent streaks, completion percentages or
recommendations. - If a learner is new, show a useful first-run state
with a clear starting action. - On small screens, prioritise the next
learning action and avoid excessive vertical dashboard content.

## 4. Welcome and onboarding

**Category:** EXISTING --- VERIFY AND PRESERVE; NEW role-selection step
is approved but conditional on existing account model.

**Purpose:** Explain the product and get the learner into the right
experience.

**Layout:** - Concise value proposition. - Brief explanation of how
learning, practice and mock exams work. - Clear primary action to begin
or sign in. - Keep onboarding short and skippable where appropriate.

**Role selection:** - Add a role-selection step only if the application
genuinely supports multiple account roles and the selected role
determines a legitimate workflow. - Show plain-language explanations of
each supported role. - Do not allow a user to self-assign privileged
roles such as administrator or school owner unless the backend has an
authorised invitation/approval process. - Store the selected role
securely through the existing account/role system; never trust a
client-side role flag for authorisation.

## 5. Lessons and lesson detail

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Purpose:** Help learners understand road rules in a structured
sequence.

**Lesson list layout:** - Clear title and short explanation of the
lesson area. - Group lessons by verified topic/category. - Show
completion state and relevant progress only when available. - Provide a
useful empty state if content is unavailable.

**Lesson detail layout:** - Lesson title and learning objective. -
Readable lesson content with strong heading hierarchy. - Accurate
images/diagrams where they clarify the rule. - Key points or summary. -
Previous/next lesson navigation where sequencing exists. - Completion
action only if lesson completion is tracked.

**Rules:** - Do not rewrite legal or instructional meaning without
content approval. - Preserve offline access if lessons currently support
it. - Ensure images and diagrams do not replace essential text.

## 6. Practice question selection

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Purpose:** Let a learner choose a practice session.

**Layout:** - Simple choice of available practice modes/categories. -
Explain question count or session behaviour only when accurate. - Show a
clear start action. - Avoid a wall of option cards; use a compact list
or grouped selection.

**Actions:** - Select a verified category or mode. - Start the
session. - Return to learning.

**States:** no questions available, loading questions, offline content
available/unavailable, and session start error.

## 7. Active practice question

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Purpose:** Present one question clearly and collect an answer.

**Layout:** - Compact session progress indicator. - Question number and
question text. - Relevant road-sign/image content at a readable size. -
Answer choices with generous touch targets. - Clear submit/next action
according to existing practice behaviour. - Explanation and correctness
feedback after answering, if supported.

**Interaction:** - Make selected, correct, incorrect, disabled and
submitted states visually distinct. - Prevent accidental double
submission. - Keep answer text visible and readable. - Preserve the
exact question/answer data and evaluation logic.

**Rules:** - Never alter correct answers during a visual redesign. - Do
not expose answer keys prematurely if the existing mode is exam-like. -
Handle offline question sessions consistently with existing
capabilities.

## 8. Saved questions

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Purpose:** Let learners revisit bookmarked questions.

**Layout:** - Page title and saved-question count if available. -
Search/filter only if useful and supported. - A readable list of saved
questions with a clear way to open each. - Empty state explaining how to
save a question.

**Actions:** open question, remove bookmark, return to practice.

## 9. Road signs library

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Purpose:** Help learners recognise and understand traffic signs.

**Layout:** - Search and category filtering if the dataset supports
it. - Group signs in a visually scannable grid/list. - Display sign
artwork accurately with its name/category. - Make the sign itself the
visual focus. - Provide a useful no-results state.

**Rules:** - Preserve the source artwork and legal meaning. - Do not
generate substitute sign images. - Do not imply a sign belongs to a
category unless verified by the source data.

## 10. Road sign detail

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Layout:** - Large, accurate sign image. - Official/verified name and
category. - Clear explanation of meaning and driver responsibility. -
Related information only if supported by the content. - Optional
save/bookmark action if available.

## 11. Mock examination introduction

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Purpose:** Explain the rules of the exam session before it begins.

**Layout:** - Exam title. - Verified number of questions, time limit,
pass threshold and attempt rules, if applicable. - Clear explanation of
whether answers/explanations appear during or after the exam. - Primary
start action. - Warning about what happens when the exam begins.

Do not invent official exam conditions. Display only values confirmed by
the application/content owner.

## 12. Active examination

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Purpose:** Provide a focused exam experience.

**Layout:** - Persistent but compact timer if timed. - Progress
indicator and question number. - Clear question and answer area. -
Previous/next controls if permitted by existing exam rules. - Question
navigation/review controls if supported. - Submit/end-exam action
separated from ordinary navigation.

**Interaction:** - Warn before final submission when appropriate. -
Handle time expiry consistently. - Prevent duplicate submissions. -
Preserve answers safely during navigation and recoverable
interruptions. - Do not reveal correct answers during an active exam
unless the actual exam mode explicitly permits it.

## 13. Examination results

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Layout:** - Clear result status. - Actual score and denominator. -
Pass/fail status only if a verified threshold exists. -
Correct/incorrect breakdown. - Review mistakes action. - Retake or
continue action subject to actual attempt rules.

**Rules:** - Result must come from the authoritative evaluation logic. -
Avoid celebratory animations for a failed result. - Make explanations
and next steps constructive. - Never fabricate scores or pass
thresholds.

## 14. Performance and progress

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Purpose:** Show meaningful learning progress.

**Layout:** - Summary of real learning activity. - Trends only when
enough historical data exists. - Topic-level strengths and areas to
improve where supported by recorded answers. - Clear links to practise
weak areas. - Explain the period represented by each metric.

**Rules:** - Do not show empty charts with invented values. - If there
is insufficient history, show a useful first-data state. - Ensure metric
calculations match backend/source-of-truth logic.

## 15. Learner profile and account

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Layout:** - Account identity and verified contact details. -
Profile-editing actions supported by the backend. - Account status and
subscription summary where applicable. - Security and sign-out
actions. - Keep sensitive account data out of public views.

**Actions:** edit permitted details, update password/contact, sign out,
access settings and help.

## 16. Authentication and password recovery

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Layout:** - Simple sign-in/sign-up forms matching the actual
authentication provider. - Clear password visibility toggle. -
Validation and provider error messages in plain language. - Password
recovery flow with clear confirmation and next steps. - Avoid exposing
whether an email/phone number belongs to an account unless the auth
provider's secure flow explicitly supports it.

## 17. Phone OTP verification

**Category:** NEW --- IMPLEMENT.

**Purpose:** Verify a phone number through a real one-time passcode
flow.

**Screens/states:** 1. Enter phone number with country code. 2. Explain
that a verification code will be sent. 3. Code entry with resend
countdown. 4. Verifying/loading state. 5. Verified success state. 6.
Invalid, expired, rate-limited and delivery-failed states. 7.
Change-number flow.

**Requirements:** - Integrate a real SMS/OTP provider compatible with
the existing backend. - Never hardcode a fixed OTP or accept a
client-generated code. - Enforce expiry, attempt limits, resend
throttling and abuse protection server-side. - Do not log OTP values. -
Avoid revealing sensitive account-existence information. - Document
provider cost, secrets, configuration and failure handling. - If no
provider is configured, report the feature as blocked pending provider
setup; do not simulate successful verification.

## 18. Payments and subscription upgrade

**Category:** EXISTING --- VERIFY AND PRESERVE.

**Layout:** - Explain the value and terms of each available plan. -
Clearly display price, currency, duration, renewal terms and limitations
from authoritative configuration. - Explain supported payment methods. -
Show payment state and next step. - Provide a transaction history or
status link where supported.

**Rules:** - Never invent prices, discounts, plan names or payment
availability. - Payment confirmation must come from a trusted
server-side provider callback or verified administrative workflow. - A
client-side success screen must never grant premium access by itself.

## 19. Subscription renewal management

**Category:** NEW --- IMPLEMENT.

**Purpose:** Let a learner understand and manage their current
subscription.

**Layout:** - Current plan and status. - Start/end/expiry dates where
authoritative. - Renewal or expiry explanation. - Renewal action and
payment method instructions. - Previous transactions/renewals. - Clear
expired, active, pending and failed states as supported.

**Rules:** - Do not imply automatic renewal unless it is actually
configured. - If renewal is manual, say so clearly. - Apply entitlements
only after verified payment. - Handle duplicate payment notifications
idempotently.

## 20. Downloadable payment receipts

**Category:** NEW --- IMPLEMENT.

**Receipt content:** - Inzira business identity and support contact, if
confirmed. - Unique transaction/receipt identifier. - Learner/account
reference with privacy safeguards. - Amount and currency. - Payment
method/reference where safe to display. - Payment date/time and
status. - Subscription/product purchased. - Clear indication if a
transaction is pending, failed, refunded or completed.

**Requirements:** - Generate receipts from verified transaction
records. - Provide an accessible download/share action. - Do not
generate a paid receipt for an unverified transaction. - Protect receipt
URLs and avoid exposing other users' transactions.

## 21. Notification centre and preferences

**Category:** NEW --- IMPLEMENT.

**Notification centre layout:** - Clear title and unread count. -
Chronological list with category and timestamp. - Read/unread state. -
Filters/categories only for categories actually implemented. - Empty
state. - Open-notification destination where appropriate.

**Suggested categories, subject to product approval:** - Learning and
achievements. - Exams and learning reminders. - Payments and
subscriptions. - Account/security. - School updates. - Support
responses. - Product announcements.

**Preferences screen:** - Per-category preferences where supported. -
Channel preferences (in-app, push, SMS, email) only for configured
channels. - Explain essential security/payment notices that cannot be
disabled if policy requires them. - Persist preferences server-side for
signed-in users.

**Requirements:** - Notifications must be backed by persistent
records. - Use real push infrastructure before showing push as an
available channel. - Handle permission denied, token refresh and
logout/device changes. - Do not create fake notification counts.

## 22. FAQ and help centre

**Category:** NEW --- IMPLEMENT.

**Layout:** - Searchable help topics. - Categories such as account,
learning, exams, payments, subscriptions and schools where relevant. -
Short, direct answers. - Related article links. - Contact support action
when the answer is not sufficient.

**Requirements:** - Content must be editable by authorised staff/admins
if an admin content workflow is included. - Use approved answers for
payment, exam and legal topics. - Show last-updated metadata if
editorial workflow supports it. - Provide an empty/search-no-results
state.

## 23. Live support / support messaging

**Category:** NEW --- IMPLEMENT.

**Learner experience:** - Entry point from help centre and account
area. - New conversation form with category and description. -
Conversation history and message status. - Clear expected-response
guidance only if operationally defined. - Reply composer with sending,
sent and failed states. - Attachment support only if securely
implemented.

**Requirements:** - Use persistent backend conversations/messages, not
local-only chat. - Enforce conversation ownership and staff permissions
server-side. - Provide abuse controls and safe attachment handling. -
Define support hours/response expectations honestly. - If real-time
transport is unavailable, a secure refresh/polling workflow is
acceptable; do not claim instant live chat.

## 24. Certificates and achievements

**Category:** NEW --- IMPLEMENT.

**Learner experience:** - Achievement list with eligibility/progress. -
Certificate detail showing recipient, achievement, issue date and unique
verification identifier. - Download/share action. - Clear distinction
between an Inzira learning-completion certificate and an official
government driving licence or government-issued qualification.

**Requirements:** - Define eligibility rules with product owner before
issuing anything. - Generate only after server-side eligibility is
met. - Use unique, non-guessable verification identifiers. - Provide a
public or controlled verification page that reveals only appropriate
information. - Revoke/correct certificates when necessary and retain an
audit trail. - Do not imply government accreditation unless formally
established.

------------------------------------------------------------------------

# PART B --- ADMIN CONSOLE

## 25. Admin information architecture

**Category:** EXISTING --- VERIFY AND PRESERVE; new management areas are
NEW.

Reported existing navigation areas to verify: - Overview - Insights -
Payments - Learners - Schools - Content - System

Do not assume every item is a separate route. Map the actual navigation
and role permissions from source code and backend.

### Admin shell

-   Professional SaaS layout with persistent navigation.
-   Clear page title and contextual actions.
-   Search and filters appropriate to each section.
-   Tables with readable density, sorting and pagination where needed.
-   Responsive drawer on small screens.
-   Admin identity and role visible.
-   No learner-facing gamification or decorative dashboard widgets.

## 26. Admin overview

**Category:** EXISTING --- VERIFY AND PRESERVE.

-   Display only real operational KPIs.
-   Define the calculation and date range of each KPI.
-   Prioritise actionable exceptions such as pending approvals or
    unresolved issues.
-   Avoid charts that do not support a decision.
-   Provide links from summary values to the relevant records.
-   Include loading, no-data and error states.

## 27. Insights and analytics

**Category:** EXISTING --- VERIFY AND PRESERVE.

-   Filters for supported time periods and relevant dimensions.
-   Show learner activity, completion, exam outcomes and other verified
    metrics.
-   Explain metric definitions.
-   Avoid personal data exposure beyond admin permissions.
-   Export only if the existing product supports it and access is
    authorised.

## 28. Payment management

**Category:** EXISTING --- VERIFY AND PRESERVE.

-   Transaction list with status, date, amount, user and safe reference
    fields.
-   Search and filters.
-   Transaction detail with payment evidence/audit trail.
-   Approve/reject workflow only if manual verification is part of the
    real payment process.
-   Require a reason for rejection where appropriate.
-   Prevent duplicate processing.
-   Record who performed each administrative action and when.

## 29. Learner management

**Category:** EXISTING --- VERIFY AND PRESERVE.

-   Searchable learner list.
-   Useful filters and status labels.
-   Learner detail with permitted profile, learning and subscription
    information.
-   CSV export only if already supported or explicitly approved.
-   Restrict sensitive data and privileged actions by role.
-   Confirm destructive or account-impacting actions.

## 30. School management

**Category:** EXISTING --- VERIFY AND PRESERVE.

-   School list and search.
-   School detail with verified information, membership and status.
-   Create/edit/approve workflows only where authorised.
-   Display owner/staff membership and learner associations according to
    permissions.
-   Audit administrative changes.

## 31. Content management

**Category:** EXISTING --- VERIFY AND PRESERVE.

-   Content inventory and coverage.
-   Clear content type and status.
-   Edit/publish workflows only if supported.
-   Preserve the integrity of road-rule questions, correct answers,
    explanations and sign assets.
-   Consider a review/approval process for high-impact educational
    content.
-   Do not silently modify production content during visual redesign.

## 32. System area

**Category:** EXISTING --- VERIFY AND PRESERVE.

-   Show real system/configuration status only.
-   Never expose secrets, API keys, raw tokens or private environment
    values.
-   Separate safe operational information from privileged configuration.
-   Restrict access and log sensitive changes.

## 33. Admin notification management

**Category:** NEW --- IMPLEMENT.

-   Create/edit notification content.
-   Select a supported audience segment.
-   Preview message and destination.
-   Schedule/send only if scheduling infrastructure exists.
-   Show delivery/processing status where available.
-   Require confirmation before sending a broad announcement.
-   Maintain an audit log of who sent what, to whom and when.
-   Avoid exposing private recipient data unnecessarily.

## 34. Admin support management

**Category:** NEW --- IMPLEMENT.

-   Queue of support conversations.
-   Filters for status, category, assignment and age.
-   Conversation detail with history.
-   Assign/reassign, reply, resolve/reopen workflows.
-   Internal notes only if clearly separated from learner-visible
    messages.
-   Enforce staff permissions and audit actions.

## 35. OTP monitoring

**Category:** NEW --- IMPLEMENT, dependent on OTP provider.

-   Aggregate verification success/failure and delivery status.
-   Search by safe account reference, not OTP code.
-   Rate-limit/abuse indicators.
-   Never display actual OTP values.
-   Access to phone numbers must be permission-limited and masked where
    possible.

## 36. Subscription and receipt administration

**Category:** NEW --- IMPLEMENT.

-   Subscription lookup and status.
-   Renewal and expiry records.
-   Verified transaction history.
-   Receipt lookup/reissue where permitted.
-   Refund/correction workflow only if supported by the payment provider
    and business policy.
-   Full audit trail.
-   Do not allow an admin interface to bypass provider verification
    without an explicit, audited manual exception process.

## 37. Certificate administration

**Category:** NEW --- IMPLEMENT.

-   Manage certificate templates and approved content.
-   Configure eligibility criteria.
-   Review issuance history.
-   Verify, revoke or correct certificates with a reason and audit
    record.
-   Preview the final document.
-   Never allow arbitrary admin issuance without permission and
    traceability.

## 38. FAQ/content administration

**Category:** NEW --- IMPLEMENT.

-   Create/edit FAQ categories and articles.
-   Draft/published status.
-   Preview before publishing.
-   Track editor and update timestamp.
-   Restrict publishing permissions.
-   Avoid publishing unreviewed legal or payment claims.

------------------------------------------------------------------------

# PART C --- SCHOOL CONSOLE

## 39. School Console shell and role-aware navigation

**Category:** EXISTING --- VERIFY AND PRESERVE.

Reported areas to verify include school overview, learner roster,
learner requests, school payments, reviews, staff/membership management,
individual learner views, join-school workflow and consent management.

The exact roles and permissions must be read from the existing
application and backend. Do not invent a new role hierarchy.

## 40. School overview

-   Show the school's actual learner/member count and relevant activity.
-   Highlight pending learner requests or tasks the current user can act
    on.
-   Provide shortcuts to roster, requests and reports.
-   Avoid exposing individual learner performance to users without
    permission or consent.

## 41. Learner roster

-   Search and filter approved learners.
-   Show only fields authorised for the current school role.
-   Provide learner detail navigation.
-   Handle no learners and no search results.
-   Do not expose private account or contact data unnecessarily.

## 42. Learner requests

-   Display pending requests and relevant learner-provided details.
-   Approve/reject only when the current role has permission.
-   Explain the consequence of approval/rejection.
-   Record decisions and timestamps.
-   Prevent duplicate or conflicting decisions.

## 43. School learner detail and performance

-   Show relevant learning progress only when the learner has consented
    and the school role is authorised.
-   Clearly identify reporting period and metric definitions.
-   Avoid ranking or shaming learners.
-   Use actionable, supportive indicators.
-   Respect revocation or changes to consent.

## 44. School payments

-   Show school payment records available to that role.
-   Distinguish pending, completed, failed and other real statuses.
-   Do not expose unrelated learners' payment details.
-   Make receipt access permission-aware.

## 45. Staff and membership management

-   Show members and roles the current user is allowed to manage.
-   Invite/remove/change roles only through authorised backend
    operations.
-   Never trust client-side role selection as proof of permission.
-   Confirm high-impact actions and audit changes.

## 46. School reviews

-   Display actual reviews and moderation status if the feature exists.
-   Do not invent reviews or ratings.
-   Provide authorised moderation actions only.

## 47. Join-school and consent workflow

-   Explain what joining a school means.
-   Explain what learner information may be shared.
-   Capture explicit consent where required.
-   Allow the learner to understand and manage consent according to
    policy.
-   Respect consent in every school-facing query and API response.
-   Do not treat school membership as blanket consent to all personal
    data.

## 48. School learner notifications and certificates

**Category:** NEW --- IMPLEMENT.

-   School notifications should be limited to relevant school membership
    and permissions.
-   Achievement visibility must respect learner consent and defined
    privacy policy.
-   Do not expose certificate details to a school if the learner has not
    authorised that visibility or policy does not permit it.

------------------------------------------------------------------------

# PART D --- SHARED SYSTEM STATES AND FLOWS

## 49. Global loading, empty, error and offline states

Every data-driven screen must define: - Initial loading. -
Refreshing/loading more. - Empty state with a useful next action. -
Search/filter no-results state. - Recoverable error with retry. -
Permission-denied state. - Offline state and cached-data behaviour. -
Session-expired/authentication-required state.

Do not use a blank screen or infinite spinner as the only failure
behaviour.

## 50. Critical end-to-end journeys

The coding agent must map and test these journeys against actual
implementation:

1.  New learner → onboarding → account creation/sign-in → home → first
    lesson/practice.
2.  Learner → practice → answer → explanation → saved question.
3.  Learner → mock exam introduction → exam → submit → results → review.
4.  Learner → subscription information → payment → verified result →
    premium entitlement.
5.  Learner → renewal → verified payment → updated subscription status.
6.  Learner → help centre → support conversation → staff response.
7.  Learner → OTP request → code verification → verified account state.
8.  Learner → achievement eligibility → certificate issue → download →
    verification.
9.  Admin → payment queue → transaction review → permitted decision →
    audit record.
10. Admin → support queue → reply → learner receives notification.
11. School member → learner request → approval/rejection → membership
    state.
12. Learner → consent management → school view reflects current consent.

## 51. Content and data integrity

-   Preserve all current question records, answers, explanations, lesson
    content and road-sign assets.
-   If the reported dataset of 394 questions and 69 signs is confirmed,
    retain it without loss; verify actual counts from the current data
    source.
-   Do not replace real records with sample/mock content.
-   Do not silently change question IDs or relationships.
-   Any schema migration must be backward-compatible where feasible,
    reviewed and tested.
-   Keep offline content synchronisation and conflict handling intact if
    currently supported.

## 52. Screen acceptance checklist

A screen is accepted only when: - Its purpose and primary task are
clear. - Its data is real and correctly permissioned. - All visible
controls work. - Loading, empty, error and success states exist. -
Mobile and desktop layouts are appropriate for that experience. -
Accessibility and contrast are acceptable. - It uses the shared design
system. - It preserves the current business rules. - It has been tested
against its key journey. - No placeholder or invented data is shown as
real.
