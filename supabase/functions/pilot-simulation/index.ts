import { z } from "npm:zod@3";
import { requirePublishableKey } from "../_shared/auth.ts";
import { corsHeaders, originAllowed, preflight } from "../_shared/cors.ts";
import { json } from "../_shared/http.ts";
import { computeRoi } from "../_shared/roi.ts";

const inputSchema = z.object({
  auditorCount: z.number().int().min(1).max(5000),
  weeklyHoursSaved: z.number().min(0).max(40),
  avgLossPreventedAED: z.number().min(0).max(100_000_000),
  detectionLiftPct: z.number().min(0).max(50),
});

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
    if (!parsed.success) {
      return json({ ok: false, error: "Invalid input" }, 400, cors);
    }

    const input = parsed.data;
    const output = computeRoi(input);
    return json(
      {
        ok: true,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        output,
      },
      200,
      cors,
    );
  } catch (error) {
    console.error("Pilot simulation failed", error);
    return json({ ok: false }, 500, cors);
  }
});
