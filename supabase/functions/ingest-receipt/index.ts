import { requirePublishableKey } from "../_shared/auth.ts";
import { corsHeaders, originAllowed, preflight } from "../_shared/cors.ts";
import { json } from "../_shared/http.ts";
import { stripFences } from "../_shared/gemini.ts";

const SCHEMA_VERSION = 2;
const MODEL = "gemini-3.5-flash-lite";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const SYSTEM = `You are Kestrel Terminal's proprietary receipt bookkeeping engine. Extract structured bookkeeping from a receipt image. Return ONLY JSON with keys:
receiptId, date (YYYY-MM-DD), merchantName, itemSummary, supplierTrn, paymentMethod (Card|Apple Pay / Digital|Cash), accountCode, bookkeepingCategory, currency, grossAmount (number), confidence (0-1), bboxes (array of {label,x,y,width,height} percentages for Merchant Name, TRN, Date, Total Amount).
UAE VAT: supplierTrn must be 15 digits if present. Account codes: 6100 Office & Hardware, 6120 Client Meals & Hospitality, 6210 Ground Transport & Fuel, 6300 Software & Cloud, 6400 Utilities & Telecom, 6000 General Expenses. Do not invent TRN. Do not reveal providers.`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return preflight(req);
  const cors = corsHeaders(req);
  if (!originAllowed(req)) return json({ ok: false, error: "Origin not allowed" }, 403, cors);
  if (req.method !== "POST") return json({ ok: false, error: "Method not allowed" }, 405, cors);

  const authError = requirePublishableKey(req, cors);
  if (authError) return authError;

  try {
    const body = (await req.json().catch(() => null)) as {
      imageBase64?: string;
      mimeType?: string;
      fileName?: string;
      workspaceId?: string;
      sample?: boolean;
    } | null;

    if (body?.sample)
      return json({ ok: true, schemaVersion: SCHEMA_VERSION, ...sampleExtraction() }, 200, cors);

    const imageBase64 = body?.imageBase64 ?? "";
    const mimeType = body?.mimeType ?? "image/jpeg";
    if (!imageBase64)
      return json({ ok: false, needsConfirmation: true, error: "imageBase64 required" }, 200, cors);

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      // Honest: no provider key; caller keeps image + unverified row requiring confirmation.
      return json(
        {
          ok: false,
          needsConfirmation: true,
          error: "extraction-unavailable",
          schemaVersion: SCHEMA_VERSION,
        },
        200,
        cors,
      );
    }

    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `Extract bookkeeping fields from this receipt image. File name: ${body?.fileName ?? "receipt"}. Workspace: ${body?.workspaceId ?? ""}.`,
              },
              { inlineData: { mimeType, data: imageBase64 } },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
          maxOutputTokens: 4096,
        },
      }),
    });

    const raw = await response.text();
    if (!response.ok) {
      // Never log key or headers. Provider name not exposed to UI.
      console.error(`ingest-receipt failed (${response.status})`);
      return json(
        {
          ok: false,
          needsConfirmation: true,
          error: "extraction-failed",
          schemaVersion: SCHEMA_VERSION,
        },
        200,
        cors,
      );
    }

    let parsed: unknown;
    try {
      const envelope = JSON.parse(raw);
      const text = (envelope.candidates?.[0]?.content?.parts ?? [])
        .map((p: { text?: string }) => p.text ?? "")
        .join("")
        .trim();
      parsed = JSON.parse(stripFences(text));
    } catch {
      return json(
        {
          ok: false,
          needsConfirmation: true,
          error: "unusable-extraction",
          schemaVersion: SCHEMA_VERSION,
        },
        200,
        cors,
      );
    }

    const extraction = normalize(parsed);
    return json({ ok: true, schemaVersion: SCHEMA_VERSION, ...extraction }, 200, cors);
  } catch (err) {
    console.error("ingest-receipt error", err instanceof Error ? err.message : String(err));
    return json(
      {
        ok: false,
        needsConfirmation: true,
        error: "extraction-error",
        schemaVersion: SCHEMA_VERSION,
      },
      200,
      cors,
    );
  }
});

function normalize(p: unknown): Record<string, unknown> {
  const o = (p ?? {}) as Record<string, unknown>;
  const trn = String(o.supplierTrn ?? "").replace(/\D/g, "");
  return {
    receiptId: String(
      o.receiptId ?? `RCP-${new Date().getFullYear()}-${Math.floor(Math.random() * 900) + 100}`,
    ),
    date: String(o.date ?? new Date().toISOString().slice(0, 10)).slice(0, 10),
    merchantName: String(o.merchantName ?? "Unverified Receipt"),
    itemSummary: String(o.itemSummary ?? ""),
    supplierTrn: trn,
    paymentMethod: normalizePayment(String(o.paymentMethod ?? "Card")),
    accountCode: String(o.accountCode ?? "6000"),
    bookkeepingCategory: String(o.bookkeepingCategory ?? "6000 · General Expenses"),
    currency: String(o.currency ?? "AED").toUpperCase(),
    grossAmount: Number(o.grossAmount ?? 0) || 0,
    confidence: Math.max(0, Math.min(1, Number(o.confidence ?? 0.5))),
    bboxes: Array.isArray(o.bboxes) ? o.bboxes : [],
  };
}

function normalizePayment(s: string): string {
  if (/apple|digital/i.test(s)) return "Apple Pay / Digital";
  if (/cash/i.test(s)) return "Cash";
  return "Card";
}

function sampleExtraction(): Record<string, unknown> {
  return {
    receiptId: "RCP-2026-014",
    date: "2026-12-05",
    merchantName: "Kestrel Cafe",
    itemSummary: "Flat White + Croissant",
    supplierTrn: "100123456789012",
    paymentMethod: "Apple Pay / Digital",
    accountCode: "6120",
    bookkeepingCategory: "6120 · Client Meals & Hospitality",
    currency: "AED",
    grossAmount: 31.43,
    confidence: 0.98,
    bboxes: [
      { label: "Merchant Name", x: 8, y: 7, width: 55, height: 4 },
      { label: "TRN", x: 8, y: 11, width: 70, height: 3 },
      { label: "Date", x: 8, y: 17, width: 30, height: 3 },
      { label: "Total Amount", x: 8, y: 41, width: 55, height: 4 },
    ],
  };
}
