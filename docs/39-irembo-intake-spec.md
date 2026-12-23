# Irembo intake flow — draft specification (blocked on field list)

Status: **specification only; no UI/DB implementation yet.**

The exact Irembo field list and confirmation of the manual RWF 1,000 service
fee are still required before building the intake. Do not invent Irembo fields
or imply Inzira integrates with Irembo or issues provisional licences.

## Confirmed constraints

- Inzira **cannot integrate directly with Irembo**.
- Proposed flow: learner submits an intake form → pays a **RWF 1,000 manual
  service fee** via MTN MoMo → an Inzira admin verifies the payment and
  fulfils the request manually (no Irembo API, no automatic booking).
- Inzira does **not** sell Irembo codes or permits and does not guarantee an
  exam slot, pass or licence.
- The service fee is **separate** from official Irembo/government exam fees.

## Disclaimer copy (proposed; needs approval with the flow)

**Kinyarwanda**
> Amafaranga ya 1,000 Frw ni amafaranga y'ubufasha bwa Inzira (serivisi yo kugufasha gutegura dosiye), ntabwo ari amafaranga y'ikizamini cyemewe cyangwa y'uruhushya. Amafaranga y'ikizamini cyemewe na yo wishyura kuri Irembo ukwako. Inzira ntabwo igurisha kode ya provisoire cyangwa uruhushya.

**English**
> The RWF 1,000 fee is Inzira's manual application-support service fee. It is separate from, and is not, the official Irembo or government exam/licence fee, which you pay separately on Irembo. Inzira does not sell provisional-licence codes or licences.

**French**
> Les 1 000 RWF correspondent à des frais de service d'Inzira pour l'aide manuelle à la préparation du dossier. Ils sont distincts des frais officiels Irembo ou de l'examen/permis, que vous payez séparément sur Irembo. Inzira ne vend ni codes de permis provisoire ni permis.

## Required before implementation

1. Exact Irembo field list (labels, required/optional, types, any category
   codes or document uploads) from the owner.
2. Confirmation that the manual fee is RWF 1,000 and how refunds/rejections
   are handled.
3. Decision on whether intake requests live in a new table or as a support
   conversation category; audit and RLS rules must follow existing patterns.
4. Payment verification copy, receipt wording ("Inzira service fee, not a
   government fee") and admin fulfilment statuses.
5. Legal review of handling any additional personal data collected for the
   intake.
