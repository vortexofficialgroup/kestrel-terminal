import { z } from "npm:zod@3";
import { requirePublishableKey } from "../_shared/auth.ts";
import { corsHeaders, originAllowed, preflight } from "../_shared/cors.ts";
import {
  FX_BASE,
  FX_REFRESH_INTERVAL_MS,
  defaultFxPairs,
  normalizePair,
  parseFrankfurterRate,
  parseOpenErRate,
  type FxPair,
  type ProviderRate,
} from "../_shared/fx.ts";
import { errorMessage, fetchWithTimeout, json } from "../_shared/http.ts";
import { adminClient } from "../_shared/supabase.ts";

const inputSchema = z.object({
  action: z.enum(["list", "refresh"]).optional().default("refresh"),
  force: z.boolean().optional().default(false),
  pairs: z
    .array(z.tuple([z.string().min(1).max(8), z.string().min(1).max(8)]))
    .max(12)
    .optional(),
});

interface CachedRate {
  base: string;
  quote: string;
  rate: number;
  source: string;
  observedAt: string;
  fetchedAt: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight(req);
  const cors = corsHeaders(req);
  if (!originAllowed(req)) return json({ ok: false, error: "Origin not allowed" }, 403, cors);
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405, cors);

  const authError = requirePublishableKey(req, cors);
  if (authError) return authError;

  try {
    const body = await req.json().catch(() => null);
    const parsed = inputSchema.safeParse(body);
    if (!parsed.success) return json({ ok: false, error: "Invalid input" }, 400, cors);

    const pairs = requestedPairs(parsed.data.pairs);
    if (pairs.length === 0) return json({ ok: false, error: "Invalid currency pair" }, 400, cors);

    const db = adminClient();
    let cache = await readCached(db);
    const fresh = isFresh(cache, pairs);

    if (parsed.data.action === "list") {
      return json(response(cache, pairs, true, !fresh), 200, cors);
    }

    const force = parsed.data.force && canForce(req);
    if (fresh && !force) {
      return json(response(cache, pairs, true, false), 200, cors);
    }

    let refreshed = 0;
    const failures: string[] = [];
    for (const pair of pairs) {
      try {
        const rate = await fetchRate(pair);
        if (rate === null) {
          failures.push(`${pair.base}/${pair.quote}`);
          continue;
        }
        const now = new Date().toISOString();
        const { error } = await db.from("fx_rates").upsert(
          {
            base_currency: pair.base,
            quote_currency: pair.quote,
            rate: rate.rate,
            source: rate.source,
            observed_at: rate.observedAt,
            fetched_at: now,
            updated_at: now,
          },
          { onConflict: "base_currency,quote_currency" },
        );
        if (error) {
          console.error("FX rate cache write failed", error.message);
          failures.push(`${pair.base}/${pair.quote}`);
          continue;
        }
        cache = {
          ...cache,
          [pairKey(pair)]: {
            base: pair.base,
            quote: pair.quote,
            rate: rate.rate,
            source: rate.source,
            observedAt: rate.observedAt,
            fetchedAt: now,
          },
        };
        refreshed++;
      } catch (error) {
        console.error(`FX refresh failed for ${pair.base}/${pair.quote}`, errorMessage(error));
        failures.push(`${pair.base}/${pair.quote}`);
      }
    }

    const result = response(cache, pairs, refreshed === 0, !isFresh(cache, pairs));
    if (failures.length > 0) {
      return json({ ...result, failedPairs: failures }, 200, cors);
    }
    return json(result, 200, cors);
  } catch (error) {
    console.error("fx-rates failed", errorMessage(error));
    return json({ ok: false, error: "fx-unavailable" }, 500, cors);
  }
});

function requestedPairs(raw: Array<[string, string]> | undefined): FxPair[] {
  if (!raw || raw.length === 0) return defaultFxPairs();
  const seen = new Set<string>();
  const pairs: FxPair[] = [];
  for (const [base, quote] of raw) {
    const pair = normalizePair(base, quote);
    if (!pair) continue;
    const key = pairKey(pair);
    if (seen.has(key)) continue;
    seen.add(key);
    pairs.push(pair);
  }
  return pairs;
}

async function fetchRate(pair: FxPair): Promise<ProviderRate | null> {
  const primary = await fetchFrankfurterRate(pair);
  if (primary) return primary;
  return await fetchOpenErRate(pair);
}

async function fetchFrankfurterRate(pair: FxPair): Promise<ProviderRate | null> {
  const url = `https://api.frankfurter.dev/v2/rate/${pair.base}/${pair.quote}`;
  const res = await fetchWithTimeout(url, { headers: { accept: "application/json" } }, 15_000);
  if (!res.ok) {
    console.error(`FX primary provider failed (${res.status})`);
    return null;
  }
  const payload = await res.json().catch(() => null);
  return parseFrankfurterRate(payload, pair.base, pair.quote);
}

async function fetchOpenErRate(pair: FxPair): Promise<ProviderRate | null> {
  const url = `https://open.er-api.com/v6/latest/${pair.base}`;
  const res = await fetchWithTimeout(url, { headers: { accept: "application/json" } }, 15_000);
  if (!res.ok) {
    console.error(`FX fallback provider failed (${res.status})`);
    return null;
  }
  const payload = await res.json().catch(() => null);
  return parseOpenErRate(payload, pair.base, pair.quote);
}

async function readCached(db: ReturnType<typeof adminClient>): Promise<Record<string, CachedRate>> {
  const { data, error } = await db
    .from("fx_rates")
    .select("base_currency, quote_currency, rate, source, observed_at, fetched_at");

  if (error) {
    console.error("FX cache read failed", error.message);
    return {};
  }

  const result: Record<string, CachedRate> = {};
  for (const row of data ?? []) {
    const base = String(row.base_currency ?? "").toUpperCase();
    const quote = String(row.quote_currency ?? "").toUpperCase();
    const rate = Number(row.rate ?? 0);
    if (!base || !quote || !Number.isFinite(rate) || rate <= 0) continue;
    result[`${base}/${quote}`] = {
      base,
      quote,
      rate,
      source: String(row.source ?? "market"),
      observedAt: String(row.observed_at ?? ""),
      fetchedAt: String(row.fetched_at ?? ""),
    };
  }
  return result;
}

function isFresh(cache: Record<string, CachedRate>, pairs: FxPair[]): boolean {
  const cutoff = Date.now() - FX_REFRESH_INTERVAL_MS;
  return pairs.every((pair) => {
    const row = cache[pairKey(pair)];
    if (!row) return false;
    const fetched = Date.parse(row.fetchedAt);
    return Number.isFinite(fetched) && fetched >= cutoff;
  });
}

function response(
  cache: Record<string, CachedRate>,
  pairs: FxPair[],
  cached: boolean,
  stale: boolean,
) {
  const rates = pairs
    .map((pair) => cache[pairKey(pair)])
    .filter((row): row is CachedRate => Boolean(row))
    .map((row) => ({
      base: row.base,
      quote: row.quote,
      rate: row.rate,
      source: row.source,
      observedAt: row.observedAt,
      fetchedAt: row.fetchedAt,
    }));

  return {
    ok: true,
    base: FX_BASE,
    rates,
    cached,
    stale,
    refreshedAt: rates.reduce(
      (latest, row) => (row.fetchedAt > latest ? row.fetchedAt : latest),
      "",
    ),
  };
}

function pairKey(pair: FxPair): string {
  return `${pair.base}/${pair.quote}`;
}

function canForce(req: Request): boolean {
  const expected = Deno.env.get("FX_REFRESH_TOKEN");
  return Boolean(expected) && req.headers.get("x-kestrel-refresh-token") === expected;
}
