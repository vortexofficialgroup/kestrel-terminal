# Kestrel Terminal — internal workflow

Repo-only notes. Provider names in this file must not surface in UI copy, public
docs or API previews.

## End-to-end flow

1. **Capture or import**
   - Camera receipts call `ingest-receipt`, which returns fields, confidence and
     source bounding boxes. The browser keeps the image locally for citation.
   - Excel/CSV files are decoded, header-detected, unmerged, forward-filled,
     date-normalised and stripped of total/blank rows.
   - PDF bank statements are parsed page by page; repeated headers/footers are
     removed and each transaction keeps a page + bbox.

2. **Stage the source**
   - Every imported sheet keeps `SourceSheet` data: raw grid, header row, merged
     ranges, formulas, stripped rows and source cell references.
   - Cleaned ledger cells point back through `Cell.source` / `SourceLineage`.

3. **Normalise and map**
   - Dates become `YYYY-MM-DD`; accounting numbers become numbers.
   - Receipts are mapped to the chart of accounts with a confidence score.
   - VAT checks enforce 15-digit, non-zero TRN and full-invoice flags above
     AED 10,000.

4. **FX**
   - `fx-rates` refreshes a shared cache every 12 hours using a keyless free
     provider with fallback.
   - Non-AED receipt extraction calls `warmFxForCurrency` immediately.
   - Cached rates are read by `src/lib/fxRates.ts`; display formatting stays in
     AED.

5. **Reconcile**
   - Receipts, card charges and bank debits are matched with fuzzy vendor names,
     amount tolerance and a ±3-day date window.
   - Duplicates, unmatched payments, broken formulas and tax gaps become rows in
     `Flagged_Discrepancies`.

6. **Explain and reverse**
   - Each transformation is appended to `Workspace.recipe`.
   - Steps with snapshots can be disabled/re-enabled; the workspace restores the
     before/after sheet and discrepancy state and recalculates formulas.

7. **Review and export**
   - Grid cells show clean values; confidence is reflected in cell styling and
     the citation inspector.
   - Summary totals reflect the active status/search filter.
   - `.xlsx` export preserves formulas, cached results, source audit references
     and the VAT summary.

## Integration inventory

| Surface            | Entry point                                    | Notes                                                  |
| ------------------ | ---------------------------------------------- | ------------------------------------------------------ |
| Receipt extraction | `supabase/functions/ingest-receipt/index.ts`   | `GEMINI_API_KEY`; returns bbox + currency; sample mode |
| FX refresh         | `supabase/functions/fx-rates/index.ts`         | Keyless free provider + fallback; 12-hour TTL          |
| FX cron            | `src/routes/api/fx-refresh.ts` + `vercel.json` | `15 3,15 * * *`; clients also call when stale          |
| Database           | `supabase/migrations/`                         | Independent project `jovejkbnutimnpjprsva`             |
| Frontend bridge    | `src/lib/edge.ts`                              | Publishable key only                                   |
| FX client          | `src/lib/fxRates.ts`                           | Cache read/write + pair warm-up                        |
| Reconciliation     | `src/lib/reconciliation.ts`                    | Fuzzy matching + discrepancy sheet                     |
| NL formulas        | `src/lib/nlCommand.ts`                         | Deterministic command router + formula synthesis       |
| Export             | `src/lib/excelExporter.ts`                     | Formulas, cached results, audit index, VAT summary     |

Legacy surfaces (`research-entity`, `voice-brief`, `dealdesk-qa`,
`pilot-simulation`, `src/components/terminal/*`) are not part of the active
bookkeeping flow.

## Invariants

- No provider/model names in visible copy.
- Receipts always carry source bounding boxes when available.
- TRN: 15 digits, never all zeros.
- AED gross > 10,000 requires a full tax invoice regardless of TRN.
- Grid values are clean numbers; formulas live in `Cell.formula`.
- Every transformation is visible in the recipe and reversible when snapshotted.
- Secrets live only in Supabase/hosting secret stores.

## Verification

```bash
npx tsc --noEmit
npm test
npm run lint
npm run build
```

`npm run build` regenerates `src/routeTree.gen.ts`; run it after adding routes.

## Deploy order

1. Apply migrations with `npx supabase@latest db push`.
2. Set `GEMINI_API_KEY` in Supabase Edge Function Secrets.
3. Deploy `ingest-receipt` and `fx-rates`.
4. Deploy the Vercel app and confirm the cron entry.
5. Smoke-test `{"sample":true}` receipt extraction and an FX refresh.
