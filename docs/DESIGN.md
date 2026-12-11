# Product design

## Flow
Landing → studio signup/sign-in → workspace → draft → review/share → public client review → recorded decision. A base quote's approval unlocks a new change-order action. Client needs no sign-in and cannot reach the studio list.

## Navigation and states
- Landing: immediately explain what the product replaces, with a sample quote card and a studio CTA.
- Workspace: summary counts, searchable list, status, a strong New quote action, and a sample-draft path. Empty, loading and API error states should never imply a fake record.
- Editor: identity fields first, flexible line items second, then total and scope notes. Save as draft. Revisions after sharing start from a duplicate.
- Quote record: prices and scope remain exactly as sent. Sharing controls explain the replacement and withdrawal effects.
- Review: standalone document with minimal chrome; legible amounts; the single decision form; confirmation or clear link expired/invalid state. Show the language chosen by the studio by default.
- Print: no menus, controls, URLs or raw tokens; include the version reference, scope, amount and recorded decision.

## Visual direction
Ink navy on a warm light neutral surface, with teal for primary actions and informational status. Use English/Indonesian text labels rather than color alone. Keep a quiet document-like review and a slightly richer workspace. System fonts and vector icons only. Use 16px body text, visible focus, labeled form controls, wrapping monospace links, horizontally scrollable tables, and stacked forms/detail panels on narrow screens.
