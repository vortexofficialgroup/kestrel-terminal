# Kestrel Terminal

Internal engineering notes. Provider names in this file are for repo-only
operations and must never appear in the UI, public docs, API previews or client
copy.

Backend: independent Supabase project (`jovejkbnutimnpjprsva`).

- Database schema, indexes and RLS: `supabase/migrations/`
- Server-side logic and provider calls: `supabase/functions/`
- Frontend reads through `@supabase/supabase-js`; no Drizzle or Lovable Cloud dependencies.
- Secrets live in Supabase Edge Function Secrets and the hosting provider, never in source control.
- Deployment and local-run steps: `supabase/README.md`.

## Active functions

| Function         | Purpose                                                                                         |
| ---------------- | ----------------------------------------------------------------------------------------------- |
| `ingest-receipt` | Receipt-image extraction; returns fields, confidence and bounding boxes; needs `GEMINI_API_KEY` |
| `fx-rates`       | Keyless free FX refresh + cache; 12-hour TTL; primary provider with fallback                    |

- The browser only holds the publishable key; provider keys stay server-side.
- `fx-rates` uses a free, keyless provider. There is no search-provider key on
  the FX path.
- `src/routes/api/fx-refresh.ts` is the Vercel cron entry. `vercel.json` runs it
  at `15 3,15 * * *`; clients also call it when cached rates are stale.
- Successful receipt extraction warms the FX pair for non-AED currencies through
  `warmFxForCurrency` in `src/lib/fxRates.ts`.
- `research-entity`, `voice-brief`, `dealdesk-qa` and `pilot-simulation` are
  legacy surfaces and are not used by the active bookkeeping screens.

## Product rules

- Visible wording is capability-led: Research Agent, Search Agent, Voice Agent,
  Internal Database. Do not expose vendor/model names in the product.
- Receipts must carry source bounding boxes. `TRN` must be 15 digits and never
  all zeros. AED gross > 10,000 requires a full tax invoice regardless of TRN.
- Workbook cells display clean numbers, not raw decimals. Formulas stay in the
  cell model and in exported `.xlsx` files.
- Reconciliation matches fuzzy vendors within ±3 days and flags duplicates,
  unmatched bank/card debits, broken formulas and tax gaps.
- Every import, cleanup, formula, reconciliation and VAT transformation should be
  visible in the recipe and reversible.
