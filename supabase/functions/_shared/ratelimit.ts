import { json } from "./http.ts";

/**
 * Request budgets for the paid AI functions. The publishable key ships in the
 * browser bundle, so the key check alone cannot stop someone from scripting
 * calls; these limits cap how much any one caller, and everyone together, can
 * spend. Counters live in Postgres (public.consume_rate_limit).
 */
export interface Budget {
  /** Per IP address. */
  perIp: { max: number; windowSeconds: number };
  /** Across all callers, a ceiling on the daily bill. */
  global: { max: number; windowSeconds: number };
}

function secretKey(): string | undefined {
  const legacy = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (legacy) return legacy;
  const raw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!raw) return undefined;
  try {
    const values = Object.values(JSON.parse(raw) as Record<string, unknown>).filter(
      (value): value is string => typeof value === "string" && value.length > 0,
    );
    return values[0];
  } catch {
    return undefined;
  }
}

function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (
    forwarded || req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || "unknown"
  );
}

async function consume(bucket: string, max: number, windowSeconds: number): Promise<boolean> {
  const url = Deno.env.get("SUPABASE_URL");
  const key = secretKey();
  // Fail open: a limiter outage must never take the product down mid-demo.
  if (!url || !key) return true;

  const headers: Record<string, string> = { "content-type": "application/json", apikey: key };
  if (!key.startsWith("sb_")) headers.authorization = `Bearer ${key}`;

  try {
    const res = await fetch(`${url}/rest/v1/rpc/consume_rate_limit`, {
      method: "POST",
      headers,
      body: JSON.stringify({ bucket, max_hits: max, window_seconds: windowSeconds }),
      signal: AbortSignal.timeout(3_000),
    });
    if (!res.ok) {
      console.error(`rate limit check failed (${res.status})`);
      return true;
    }
    return (await res.json()) !== false;
  } catch (error) {
    console.error("rate limit check failed", String(error));
    return true;
  }
}

/** Returns a 429 response when the caller is over budget, otherwise null. */
export async function enforceBudget(
  req: Request,
  fn: string,
  budget: Budget,
  cors: Record<string, string>,
): Promise<Response | null> {
  const ip = clientIp(req);
  const [ipOk, globalOk] = await Promise.all([
    consume(`${fn}:ip:${ip}`, budget.perIp.max, budget.perIp.windowSeconds),
    consume(`${fn}:global`, budget.global.max, budget.global.windowSeconds),
  ]);
  if (ipOk && globalOk) return null;
  return json(
    {
      ok: false,
      code: "rate_limited",
      error: ipOk
        ? "Kestrel has reached today's research limit. Please try again tomorrow."
        : "Too many requests from this connection. Please wait a few minutes and try again.",
    },
    429,
    cors,
  );
}
