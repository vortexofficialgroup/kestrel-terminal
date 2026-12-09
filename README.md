# Kestrel Terminal

Kestrel is a pre-audit workspace for information-systems (IS) auditors who review
B2B SaaS, fintech, telecom and cloud companies. Type a company name and Kestrel
researches public sources, then drafts a cited first-pass dossier: control
posture, evidence flow, framework coverage (SOC 2, ISO 27001, PCI DSS, ISO 20000),
risk findings and a remediation roadmap. Auditors use it to scope an engagement
before the first client meeting, not to replace the audit itself.

Live: https://kestrel-terminal.vercel.app

## What is in the app

| Page                      | What it does                                                                                                                                                                           |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/` Command Center        | The problem, the three-step flow and entry points.                                                                                                                                     |
| `/sandbox` Audit Sandbox  | Three fictional sample companies, plus live research on any named company. Six audit modules, source links, a 30-second spoken brief and "Ask the AuditDesk" voice or typed questions. |
| `/roi-model` Impact Model | Adjustable model of auditor hours saved, risk addressed and platform cost, with a printable pilot charter.                                                                             |
| `/terms`                  | Product terms.                                                                                                                                                                         |

Live dossiers are AI estimates from public sources and are labelled that way in
the product. Sample companies are fictional.

## How it works

```
Browser (TanStack Start on Vercel)
  └─ Supabase Edge Functions (Deno)
       ├─ research-entity   Tavily web research → Gemini structured synthesis
       ├─ voice-brief       Deepgram Aura text-to-speech
       └─ dealdesk-qa       Deepgram speech-to-text → dossier answer or SerpAPI search
```

- Provider keys live only in Edge Function secrets, never in the browser.
- Each function checks the publishable key, an origin allow-list (`ALLOWED_ORIGINS`)
  and a per-IP plus daily request budget (`public.consume_rate_limit`).
- Dossiers stay in browser memory; pilot scenarios are saved in the browser's local
  storage. The database holds no customer data.

## Development

```bash
bun install
bun run dev        # local app
bun run test       # unit tests (Vitest)
bun run lint
bun run build
```

Edge Functions live in `supabase/functions`, migrations in `supabase/migrations`.
See `supabase/README.md` for secrets and deployment.
