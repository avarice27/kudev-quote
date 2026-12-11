# KudevQuote

Independent bilingual quotes and change-order approvals for studios and freelancers.

- Vue 3 / Nuxt 4 / TypeScript / Nitro API
- PostgreSQL; Better Auth for studio sign-in
- Vercel / Neon compatible, with no ChatGPT hosting or login dependency

## Run on your computer

Use Node.js 22.13+, npm, and Docker Desktop (or a PostgreSQL connection you control). In PowerShell:

```powershell
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
# Paste the output into BETTER_AUTH_SECRET in .env. Don't commit .env.
docker compose up -d --wait
npm ci
npm run migrate
npm run dev
```

Open http://localhost:3000. Create a studio account, try a sample draft, and use a guest link in a private browser window. Local development does not require an email service. Use npm run check for unit tests, type-check, and build.

[PRD](docs/PRD.md) · [Design](docs/DESIGN.md) · [Architecture](docs/ARCHITECTURE.md) · [Deploy](docs/DEPLOY.md) · [Agent instructions](AGENTS.md)

## Work on KudevQuote in Codex

Open the KudevQuote folder itself as a trusted project, not the parent Development directory. The project's AGENTS.md provides coding guidance, and .codex/config.toml selects GPT-6.2 Sol for supported Codex clients without changing your global default. For a CLI override, run `codex --model gpt-6.2-sol` from this folder. Codex is a development tool here, not an app dependency.
