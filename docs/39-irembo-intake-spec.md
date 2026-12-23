# Irembo intake flow — verified selector/fields (research complete)

Status: **field list found from public Irembo sources; UI/DB implementation
still needs a few owner decisions (below).**

Sources (checked 2026-12-23):

- IremboGov public API: group `REGISTRATION_FOR_DRIVING_TEST` and
  `APPLICATION_FOR_DRIVING_LICENSE` via
  `https://irembo.gov.rw/irembo/rest/public/service/group` (header `groupCode`).
- IremboGov Help Centre, "How to Register for the Provisional Driving Test"
  (modified 7 Oct 2026):
  https://support.irembo.gov.rw/en/support/solutions/articles/47001234512-how-to-register-for-the-provisional-driving-test
- "FAQs about Registration for Provisional Driving Test" (modified 29 Apr 2026):
  https://support.irembo.gov.rw/en/support/solutions/articles/47001234514-faqs-about-registration-for-provisional-driving-test
- "Everything you need to know about getting your e-Provisional Driving
  License" (modified 7 Oct 2026):
  https://support.irembo.gov.rw/en/support/solutions/articles/47001241773-everything-you-need-to-know-about-getting-your-e-provisional-driving-license
- "FAQ About Application for e-Provisional Driving License" (modified 17 Jul
  2026):
  https://support.irembo.gov.rw/en/support/solutions/articles/47001236263-frequently-asked-questions-about-application-for-e-provisional-driving-license

## 1. Selector path and fields: provisional driving test registration

**Irembo path:** Police → Registration for Driving Test → select
**“Registration for driving test – provisional paper based or computer based”**
→ Apply.

**Service facts (public Irembo API + help article):**

- Application code: `IR2.DLT` (computer-based and paper-based entries share the
  code; group `REGISTRATION_FOR_DRIVING_TEST`).
- Owner: Rwanda National Police (RNP).
- Fee: **RWF 5,000**; processing time: **1 day**.
- Payment billing number expires in **8 hours**; an unpaid slot is released.
- Test languages: **Kinyarwanda, English, French**.
- Test modes: **computer-based** or **paper-based**.
- Eligibility: Rwandan National ID, **16 years and above**; a valid phone
  number and/or email; passport or national-ID replacement certificate is not
  accepted for the test. Can apply with or without an Irembo account.
- Slots are limited per day and first-come-first-served; if the preferred slot
  is unavailable, choose another date.
- USSD is **not** available for this registration — website only.

**Fields selected on Irembo (in order):**

1. **Applicant national ID number** (required; the applicant's details are
   displayed for confirmation).
2. **Preferred exam language**: Kinyarwanda / English / French.
3. **Preferred district**.
4. **Available slot**: filter by **Date**, **Time range**, **Test center**;
   choose a date → Next. (Slot availability is live on Irembo.)
5. **Phone number** and/or **email address** — the phone number must be linked
   to the applicant's National ID (dial `*125#` to check). Confirm the
   information with the verification checkbox → Submit.
6. Billing number (`88…`) generated; pay within 8 hours. After payment, SMS/
   email confirms test date and centre.
7. Inzira must **never** ask for the applicant's Irembo password or OTP; an
   Inzira admin would enter the application manually only with the learner's
   submitted details and consent.

**Flag:** the FAQ (modified Apr 2026) also lists a **valid COVID-19 vaccination
certificate** among requirements; the How-to article (Oct 2026) does not
mention it. Confirm whether this is currently enforced before putting it in
Inzira's intake checklist. Do not upload/store the certificate in Inzira —
tell the learner to carry it if required.

## 2. Follow-on service: e-Provisional Driving Licence (e-PDL)

**Irembo path:** Police → Application for Driving License → select
**“Application for Provisional Driving License”**.

**Service facts:**

- Application code: `IR2.DLPA` (group `APPLICATION_FOR_DRIVING_LICENSE`).
- Fee: **RWF 10,000**; processing: **instant** (digital certificate).
- Eligible: Rwandan citizen who passed the provisional driving test, **18+**;
  must apply within **2 years** of passing.
- Pass marks: **60%+** at Busanza Automated Test Center; **12/20** at other
  centres.
- Registration code (if lost): dial `*909#`; billing number expires in 30 days.
- Can apply with or without an Irembo account; apply via website or USSD `*909#`.
- **Fields selected on Irembo:**
  1. Choose **National ID number** or **registration code**.
  2. If National ID is used, Irembo shows registration code(s) linked to it;
     select the valid one. If registration code is used, applicant details for
     that code are shown.
  3. Verify displayed applicant information.
  4. Enter **phone number and/or email address** (FAQ says email required; How-to
     says phone and/or email — confirm current rule). Phone must be linked to
     the National ID (`*125#`).
  5. Check the verification box → Submit; pay RWF 10,000; download the
     e-PDL from the Irembo profile (or receive by email).

## 3. Proposed Inzira manual intake (phase 1: test registration only)

Recommended minimum fields for the intake form:

- Service: **Provisional driving test registration** (one option in phase 1;
  add e-PDL later if desired).
- National ID number (required, sensitive — see decisions).
- Preferred exam language: Kinyarwanda / English / French.
- Test mode: Computer-based / Paper-based.
- Preferred district.
- Preferred test centre (if selectable) / preferred date / preferred time
  range + fallback date; admin picks the live slot on Irembo.
- Phone number (required; note it must be linked to the National ID) and email
  (optional/required per Irembo's final rule).
- Optional note to admin.
- Disclaimer acknowledgement checkbox (not the official exam, not an Irembo
  service, RWF 1,000 Inzira service fee separate from the RWF 5,000 official
  Irembo fee, no guarantee of slot/date).
- Never collect: Irembo password, OTP, or vaccination certificate copy.

Proposed flow: learner submits form → pays **RWF 1,000** Inzira manual service
fee via MTN MoMo (FT Id) → admin verifies payment → admin books the slot
manually on Irembo using the learner's details → booking reference/date/centre
recorded and shown in learner's request status; if the chosen slot is not
available, admin proposes another slot or refunds/credits per the owner's
policy.

## 4. Disclaimer copy (proposed)

**Kinyarwanda**
> Amafaranga ya 1,000 Frw ni amafaranga y'ubufasha bwa Inzira (serivisi yo kugufasha gutegura no gutanga ubusabe), ntabwo ari amafaranga y'ikizamini cyemewe cyangwa y'uruhushya. Amafaranga ya Letta (5,000 Frw ku kizamini cya provisoire, 10,000 Frw ku ruhushya rw'agateganyo) wishyura kuri Irembo ukwako. Inzira ntabwo igurisha kode ya provisoire cyangwa uruhushya, kandi ntitwizera ko ubona umwanya cyangwa uruhushya.

**English**
> The RWF 1,000 fee is Inzira's manual application-assistance service fee. It is separate from, and is not, the official RWF 5,000 test-registration fee or RWF 10,000 e-PDL fee, which you pay on Irembo. Inzira does not sell provisional-licence codes or licences, does not guarantee a test slot, pass or licence, and is not Irembo or the Rwanda National Police.

**French**
> Les 1 000 RWF correspondent à des frais de service d'Inzira pour l'aide manuelle à la préparation et à la soumission de la demande. Ils sont distincts des frais officiels (5 000 RWF pour l'inscription à l'examen théorique, 10 000 RWF pour le permis provisoire), que vous payez sur Irembo. Inzira ne vend ni codes de permis provisoire ni permis, ne garantit ni place d'examen, ni réussite, ni permis, et n'est ni Irembo ni la Police nationale du Rwanda.

## 5. Decisions needed before UI/DB implementation

1. **Scope:** phase 1 only provisional test registration (`IR2.DLT`), or also
   e-PDL application (`IR2.DLPA`)?
2. **Official fee handling:** does the learner pay the RWF 5,000 directly on
   Irembo (Inzira only fills/prepares the application) or does the Inzira admin
   pay it and recharge? How are refunds/credits handled if no slot is available
   or the request is rejected?
3. **Sensitive data:** storing a National ID / registration code contradicts our
   current privacy notice ("we do not ask for a national ID"). If approved, we
   must update the privacy notice and Google Play Data safety, restrict access
   to admins, and set a retention period. Is that approved?
4. **COVID-19 vaccination certificate:** confirm whether Irembo currently
   requires it; we will only show a reminder and never store the document.
5. **Inzira service fee:** confirm RWF 1,000 stays the manual service fee and
   how refunds are handled.
