export const FX_BASE = "AED";
export const FX_REFRESH_INTERVAL_MS = 12 * 60 * 60 * 1000;
export const DEFAULT_FX_QUOTES = ["USD", "EUR", "GBP", "INR", "SAR"] as const;

export interface FxPair {
  base: string;
  quote: string;
}

export interface ProviderRate {
  base: string;
  quote: string;
  rate: number;
  observedAt: string;
  source: string;
}

const PAIR_PATTERN = /^[A-Z]{3}$/;

export function normalizePair(base: string, quote: string): FxPair | null {
  const b = base.trim().toUpperCase();
  const q = quote.trim().toUpperCase();
  if (!PAIR_PATTERN.test(b) || !PAIR_PATTERN.test(q) || b === q) return null;
  return { base: b, quote: q };
}

export function defaultFxPairs(): FxPair[] {
  return DEFAULT_FX_QUOTES.map((quote) => ({ base: FX_BASE, quote }));
}

/**
 * Frankfurter returns a single object for `/v2/rate/AED/USD` and an array for
 * `/v2/rates?base=AED&quotes=USD,EUR`. This parser accepts either shape.
 */
export function parseFrankfurterRate(
  payload: unknown,
  base: string,
  quote: string,
): ProviderRate | null {
  const pair = normalizePair(base, quote);
  if (!pair) return null;

  const candidates = Array.isArray(payload) ? payload : [payload];
  for (const candidate of candidates) {
    if (!candidate || typeof candidate !== "object") continue;
    const row = candidate as Record<string, unknown>;
    const rowBase = String(row["base"] ?? "").toUpperCase();
    const rowQuote = String(row["quote"] ?? "").toUpperCase();
    if (rowBase !== pair.base || rowQuote !== pair.quote) continue;
    const rate = Number(row["rate"]);
    if (!Number.isFinite(rate) || rate <= 0) continue;
    return {
      base: pair.base,
      quote: pair.quote,
      rate,
      observedAt: normalizeObservedAt(row["date"]),
      source: "reference",
    };
  }

  return null;
}

/**
 * Fallback parser for the no-key Open Access feed. It returns every quote for
 * one base currency in `rates`, plus a provider update timestamp.
 */
export function parseOpenErRate(
  payload: unknown,
  base: string,
  quote: string,
): ProviderRate | null {
  const pair = normalizePair(base, quote);
  if (!pair || !payload || typeof payload !== "object") return null;
  const row = payload as Record<string, unknown>;
  if (row["result"] !== "success") return null;
  if (String(row["base_code"] ?? "").toUpperCase() !== pair.base) return null;
  const rates = row["rates"];
  if (!rates || typeof rates !== "object") return null;
  const rate = Number((rates as Record<string, unknown>)[pair.quote]);
  if (!Number.isFinite(rate) || rate <= 0) return null;
  const unix = Number(row["time_last_update_unix"]);
  return {
    base: pair.base,
    quote: pair.quote,
    rate,
    observedAt:
      Number.isFinite(unix) && unix > 0
        ? new Date(unix * 1000).toISOString()
        : new Date().toISOString(),
    source: "reference",
  };
}

function normalizeObservedAt(value: unknown): string {
  const raw = String(value ?? "").trim();
  if (!raw) return new Date().toISOString();
  const parsed = Date.parse(raw);
  if (Number.isFinite(parsed)) return new Date(parsed).toISOString();
  // Frankfurter publishes YYYY-MM-DD.
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return new Date(`${raw}T00:00:00.000Z`).toISOString();
  return new Date().toISOString();
}
