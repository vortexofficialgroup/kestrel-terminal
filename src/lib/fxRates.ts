import { invokeEdge } from "./edge";

export const FX_BASE = "AED";
export const FX_REFRESH_MS = 12 * 60 * 60 * 1000;
export const FX_QUOTES = ["USD", "EUR", "GBP", "INR", "SAR"] as const;

const CACHE_KEY = "kestrel:fx-rates:v2";

export interface FxRateQuote {
  base: string;
  quote: string;
  rate: number;
  source: string;
  observedAt: string;
  fetchedAt: string;
}

export interface FxSnapshot {
  base: string;
  rates: FxRateQuote[];
  cached: boolean;
  stale: boolean;
  refreshedAt: string;
  loadedAt: string;
}

interface FxResponse {
  ok?: boolean;
  base?: string;
  rates?: FxRateQuote[];
  cached?: boolean;
  stale?: boolean;
  refreshedAt?: string;
  error?: string;
}

export async function loadFxRates(
  pairs?: ReadonlyArray<readonly [string, string]>,
): Promise<FxSnapshot> {
  const cached = readCachedFxSnapshot();
  try {
    const res = await invokeEdge<FxResponse>("fx-rates", {
      action: "refresh",
      pairs: pairs?.length ? pairs : FX_QUOTES.map((quote) => [FX_BASE, quote]),
    });
    if (!res?.ok || !Array.isArray(res.rates)) throw new Error(res?.error ?? "fx-unavailable");

    const snapshot: FxSnapshot = {
      base: res.base ?? FX_BASE,
      rates: res.rates.filter(isRate),
      cached: res.cached ?? false,
      stale: res.stale ?? false,
      refreshedAt: res.refreshedAt ?? "",
      loadedAt: new Date().toISOString(),
    };
    if (snapshot.rates.length > 0) writeCachedFxSnapshot(snapshot);
    return snapshot;
  } catch (error) {
    if (cached) return { ...cached, cached: true, stale: true };
    throw error;
  }
}

/**
 * Called after receipt extraction when the document currency differs from the
 * workspace base. It warms the shared 12-hour cache; failures are non-fatal.
 */
export async function warmFxForCurrency(currency: string): Promise<void> {
  const quote = currency.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(quote) || quote === FX_BASE) return;
  try {
    await invokeEdge<FxResponse>("fx-rates", {
      action: "refresh",
      pairs: [[FX_BASE, quote]],
    });
  } catch {
    /* FX is a convenience here; never block receipt capture */
  }
}

export function readCachedFxSnapshot(): FxSnapshot | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FxSnapshot>;
    if (!parsed || !Array.isArray(parsed.rates)) return null;
    const rates = parsed.rates.filter(isRate);
    if (rates.length === 0) return null;
    return {
      base: parsed.base ?? FX_BASE,
      rates,
      cached: true,
      stale: true,
      refreshedAt: parsed.refreshedAt ?? "",
      loadedAt: parsed.loadedAt ?? "",
    };
  } catch {
    return null;
  }
}

export function writeCachedFxSnapshot(snapshot: FxSnapshot): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(snapshot));
  } catch {
    return;
  }
}

export function formatFxRate(rate: number): string {
  if (!Number.isFinite(rate) || rate <= 0) return "—";
  if (rate >= 100) return rate.toFixed(2);
  if (rate >= 1) return rate.toFixed(4);
  return rate.toFixed(5);
}

export function fxAgeLabel(iso: string, now = Date.now()): string {
  const timestamp = Date.parse(iso);
  if (!Number.isFinite(timestamp)) return "awaiting refresh";
  const minutes = Math.max(0, Math.floor((now - timestamp) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function isRate(value: unknown): value is FxRateQuote {
  if (!value || typeof value !== "object") return false;
  const row = value as Partial<FxRateQuote>;
  return (
    typeof row.base === "string" &&
    typeof row.quote === "string" &&
    typeof row.rate === "number" &&
    Number.isFinite(row.rate) &&
    row.rate > 0
  );
}
