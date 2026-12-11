# KudevQuote product requirements · v0.1

## Problem and audience
Small web studios and freelancers quote in documents, negotiate changes in chat, and sometimes start extra work before its price is agreed. Start with Indonesian web studios serving local and overseas clients; the same workflow also fits international independent studios.

## Promise
Get the exact price and scope approved before doing the work, especially when the work changes.

## Pilot scope and acceptance
| Workflow | Acceptance |
| --- | --- |
| Studio account | Independent email/password account; private document list scoped to the signed-in owner. |
| Draft a quote | Line items, quantities, studio/client name, due date, scope, IDR or USD, English or Bahasa Indonesia. Draft is editable and server calculates total. |
| Share | An immutable snapshot and a private no-account link; default 14-day validity, optional 7 or 30 days, revocable. |
| Client review | Client enters name and approves or requests changes with feedback. Capture a timestamp and exactly one terminal decision. A recipient is not identity-verified. |
| Change order | A separately priced draft linked to an approved quote. Approval never modifies the base quote or its historical price. |
| Handoff | Studio can see status, duplicate to revise, and print the quote or approval record to PDF. |
| Localization | UI and shared documents support English and Bahasa Indonesia; dates and currencies are formatted appropriately. |

## Not in this pilot
Billing and tax invoicing, team invitations, automated reminders, signed legal identity, e-signature compliance, file attachments, and migration from the previous Scopeletter prototype. A first paid launch needs a separate billing and privacy/retention pass. Never describe the recorded name as verified or assume legal enforceability.

## Validation
Recruit three studios already sending quotes by chat. Ask each to issue a real quote and a change order. Track time to first shared quote, % of shared documents with a decision, number of separately approved change orders, and whether the studio would pay. Initially review these manually; no visitor analytics are required. Test a price of Rp149k or US$15 per month only once clients see repeat value.
