# KudevQuote

Read docs/PRD.md, docs/DESIGN.md and docs/ARCHITECTURE.md before expanding scope. This is a standalone Nuxt/Vue application. Do not add ChatGPT Sites dependencies.

- Keep this repo separate. Never stage the home directory, another project, .env files, database dumps, node_modules or generated builds.
- Use Node 22, npm, and the lockfile. Execute tests against an isolated database, not production.
- Store monetary amounts in integer minor units (USD cents, whole IDR). Recalculate on the server and never silently convert currencies.
- Derive the workspace owner from the verified Better Auth session; never trust an owner ID supplied by the browser.
- Published documents are immutable. Guest tokens are bearer secrets: store only digests, don't log plaintext, and enforce revocation, expiry, and exactly one decision.
- Keep English and Bahasa Indonesia text aligned. Preserve readable labels, keyboard access, and small-screen layouts.
- No new paid services, live credentials, production migrations, or external outreach without the owner's authorization.
- Run npm test, npm run typecheck, and npm run build. Test the affected workflow through sign-in, draft, guest review, and change-order UI/routes.
