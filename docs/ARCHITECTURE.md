# Architecture

Vue 3 with Nuxt 4 and TypeScript. Nitro runs on Node (not Edge). The pg library connects to PostgreSQL. Better Auth handles email/password and database-backed sessions. No provider-specific code in the quote workflow. Deploy in a Node-compatible environment; the recommended target is Vercel and a pooled Neon Postgres connection in the same region.

## Data and trust boundaries
- Better Auth user/session/account/verification tables; a solo workspace is the authenticated user ID.
- PostgreSQL documents: owner, optional parent quote, JSON snapshot and state, token digest, review expiry, decision name/note/time. Numeric totals are server-computed integers. Composite FK keeps related documents within the same workspace; every studio query is scoped to the verified user. Approved parents and sent snapshots are immutable.
- A guest link stores its token in the browser URL fragment, so the token isn't in normal page requests or Referer headers. Client posts it in JSON for lookup/decision. Never include request bodies in logs. Invalidate expired or revoked tokens. A single conditional SQL update records decision fields and closes the pending state atomically.
- Independently validate body size, money, string length, date, enum, state and ownership on the server. First-party mutations enforce expected Origin. Disable caching for user and guest data.
- Vercel production uses a pooled TLS database URL and direct URL for migration; package versions are locked. Resend sends verification/reset email, with no email integration in local dev. Better Auth's rate limits use Postgres in production.

## Tradeoffs
A separate Rust service adds a second deployment, cross-origin auth and more operations without solving a measured bottleneck. The domain can be split later if needed. Workspace ownership is deliberately single-user until collaboration is requested. The browser generates a printable PDF; no headless render fleet. Billing is a separate milestone. Auth maintenance, restore drills, edge rate limiting, and privacy review are release gates for a broad public rollout.
