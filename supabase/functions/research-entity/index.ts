import { z } from "npm:zod@3";
import { requirePublishableKey } from "../_shared/auth.ts";
import { enforceBudget } from "../_shared/ratelimit.ts";
import { corsHeaders, originAllowed, preflight } from "../_shared/cors.ts";
import { slugify } from "../_shared/dossier.ts";
import { GeminiError } from "../_shared/gemini.ts";
import { errorMessage, json } from "../_shared/http.ts";
import { retrieve, synthesize } from "../_shared/research.ts";

const SEGMENTS = ["FINANCIAL_CORE_SYSTEMS", "TELECOM_CLOUD_ITSM", "B2B_SAAS"] as const;

const inputSchema = z.object({
  query: z.string().trim().min(2).max(120).optional(),
  entity: z.string().trim().min(2).max(120).optional(),
  segment: z.enum(SEGMENTS).optional(),
  deep: z.boolean().optional().default(false),
});

/**
 * research-entity: Tavily research + Gemini synthesis. Results are returned to
 * the browser and are not read from or written to the database.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight(req);
  const cors = corsHeaders(req);
  if (!originAllowed(req)) return json({ ok: false, error: "Origin not allowed" }, 403, cors);
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405, cors);

  const authError = requirePublishableKey(req, cors);
  if (authError) return authError;

  const limited = await enforceBudget(
    req,
    "research-entity",
    { perIp: { max: 10, windowSeconds: 600 }, global: { max: 300, windowSeconds: 86_400 } },
    cors,
  );
  if (limited) return limited;

  const started = Date.now();

  try {
    const body = await req.json().catch(() => null);
    const parsed = inputSchema.safeParse(body);
    if (!parsed.success) return json({ ok: false, error: "Invalid input" }, 400, cors);

    const query = parsed.data.query ?? parsed.data.entity;
    if (!query) return json({ ok: false, error: "Invalid input" }, 400, cors);

    const slug = slugify(query);
    if (!slug) return json({ ok: false, error: "Invalid input" }, 400, cors);

    const docs = await retrieve(query);
    if (docs.length === 0) {
      return json(
        {
          ok: false,
          error: "No live sources found for that entity. Try the full registered name.",
        },
        200,
        cors,
      );
    }

    const { dossier, model } = await synthesize(query, docs, parsed.data.deep);
    const segment = parsed.data.segment ?? dossier.segment;
    const record = { ...dossier, segment };

    return json(
      {
        ok: true,
        slug,
        dossier: record,
        sourceCount: docs.length,
        synthesisModel: model,
        elapsedMs: Date.now() - started,
      },
      200,
      cors,
    );
  } catch (error) {
    if (error instanceof GeminiError) {
      console.error("research-entity synthesis failed", error.message, error.model);
      return json(
        {
          ok: false,
          error: "The Research Agent is busy right now. Please try the search again.",
          code: "synthesis_unavailable",
        },
        502,
        cors,
      );
    }

    console.error("research-entity failed", errorMessage(error));
    return json(
      {
        ok: false,
        error: "The research pipeline couldn't complete this dossier. Please try again.",
      },
      500,
      cors,
    );
  }
});
