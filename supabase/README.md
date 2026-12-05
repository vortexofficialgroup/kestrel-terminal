# Kestrel Terminal — Supabase backend

Internal-only operations guide. Provider names belong in this file and in Edge
Function secrets, never in UI copy, public docs or API previews.

Project ref: `jovejkbnutimnpjprsva` (independent Supabase project; no Drizzle and
no external AI gateway).

| Path                        | Purpose                                                               |
| --------------------------- | --------------------------------------------------------------------- |
| `migrations/`               | Postgres schema, indexes, grants, RLS                                 |
| `functions/ingest-receipt/` | Receipt-image extraction with bounding boxes, confidence and currency |
| `functions/fx-rates/`       | Keyless free FX refresh + 12-hour cache                               |
| `functions/_shared/`        | CORS, publishable-key gate, admin client, provider adapters, schemas  |
| legacy functions            | `research-entity`, `voice-brief`, `dealdesk-qa`, `pilot-simulation`   |

The active bookkeeping screens do not call the legacy functions.

## 1. Secrets

Only `GEMINI_API_KEY` is required by the active surface, for `ingest-receipt`.
The runtime injects `SUPABASE_URL`, `SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_PUBLISHABLE_KEYS` and
`SUPABASE_SECRET_KEYS` automatically.

```bash
npx supabase@latest secrets set \
  GEMINI_API_KEY=... \
  --remote jovejkbnutimnpjprsva
```

Optional: `ALLOWED_ORIGINS` (comma-separated list; unset means `*`). Legacy
functions may require their own provider keys if redeployed.

FX is keyless. Do not add a search-provider key to the FX path.

Never put secrets in Vercel or in the repo. The browser only holds the
publishable key.

## 2. Apply the schema

```bash
npx supabase@latest link --project-ref jovejkbnutimnpjprsva
npx supabase@latest db push
```

Migrations are idempotent. The FX migration adds `fx_rates` and its RLS policy and
assumes `public.set_updated_at()` already exists from the initial schema.

## 3. Deploy the functions

`verify_jwt = false` is set per function in `config.toml` because publishable and
secret keys are not JWTs; each function validates the `apikey` header itself.

```bash
export SUPABASE_ACCESS_TOKEN=...
npx supabase@latest functions deploy ingest-receipt --project-ref jovejkbnutimnpjprsva
npx supabase@latest functions deploy fx-rates --project-ref jovejkbnutimnpjprsva
```

Both are ESM TypeScript on Deno 2 (`Deno.serve`), so they run unchanged on the
hosted runtime.

## 4. Smoke tests

```bash
BASE=https://jovejkbnutimnpjprsva.supabase.co/functions/v1
KEY=$SUPABASE_PUBLISHABLE_KEY

# Receipt extraction sample; must return fields, confidence and bboxes
curl -s -X POST "$BASE/ingest-receipt" -H "apikey: $KEY" \
  -H "content-type: application/json" \
  -d '{"sample":true}'

# FX refresh; first call warms the cache, second should report cached rows
curl -s -X POST "$BASE/fx-rates" -H "apikey: $KEY" \
  -H "content-type: application/json" \
  -d '{"pairs":["AED/USD","AED/EUR","AED/GBP","AED/INR"]}'
```

A missing or wrong `apikey` must return `401 {"ok":false,"error":"Unauthorized"}`.

## 5. Local development

```bash
cp functions/.env.example functions/.env   # fill in local keys
npx supabase@latest functions serve --env-file functions/.env
```

The browser never talks to providers directly: it calls these functions through
`supabase.functions.invoke` in `src/lib/edge.ts`.

## 6. Frontend variables

The Vite client reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` at build
time. If the host provides neither, `src/integrations/supabase/client.ts` falls
back to the bundled public project URL and publishable key, so a deploy still
connects. Setting them explicitly is preferred:

```bash
VITE_SUPABASE_URL=https://jovejkbnutimnpjprsva.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

Both values are public and protected by RLS — they are not secrets. If the key is
ever rotated, update the fallback in `client.ts` as well as the host variables.

Set them in Vercel for Production/Preview and rebuild.

## 7. FX refresh

`vercel.json` runs `/api/fx-refresh` at `15 3,15 * * *` (12-hour cadence).
`src/lib/fxRates.ts` also calls the route when cached rates are stale, and
successful non-AED receipt extraction warms that currency pair immediately. If the
hosting plan cannot run twice-daily cron, move the same call to a Supabase cron or
external scheduler.
