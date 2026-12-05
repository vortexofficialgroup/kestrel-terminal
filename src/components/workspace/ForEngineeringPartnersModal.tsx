import { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const MODELS = [
  {
    num: "01",
    title: "White-Label OEM Module",
    sub: "Embed Kestrel receipt capture, Excel parser, and split-screen bookkeeping workspace inside custom fintech, expense, or ERP apps Zencloud builds for clients.",
  },
  {
    num: "02",
    title: "Headless Receipt-to-Ledger & Excel API",
    sub: "Send receipt photos, .xlsx, and .pdf via REST webhook; receive structured JSON journal entries, visual bounding-box citations, and formula-ready .xlsx workbooks.",
  },
  {
    num: "03",
    title: "SME & Enterprise Bookkeeping Accelerator",
    sub: "Deploy Kestrel directly to Zencloud clients to eliminate manual receipt entry and cut month-end close time by 80%.",
  },
];

const API_SNIPPET = `curl -X POST https://api.kestrelterminal.io/v1/workspaces/ingest \\
  -H "Authorization: Bearer $KESTREL_API_KEY" \\
  -H "Content-Type: multipart/form-data" \\
  -F "workspaceId=ws_123" \\
  -F "schemaVersion=2" \\
  -F "file=@receipt.jpg;type=image/jpeg"

# Response
{
  "ok": true,
  "schemaVersion": 2,
  "rows": [{ "Receipt_ID": "RCP-2026-014", "Gross_Amount": 31.43, "VAT_5_Pct": 1.43 }],
  "journal": [{ "Account Code": "6120", "Gross Amount": 31.43 }],
  "citations": [{ "label": "Total Amount", "page": 1, "bbox": { "x": 8, "y": 41, "width": 55, "height": 4 } }],
  "discrepancies": [],
  "workbookUrl": "https://api.kestrelterminal.io/v1/workspaces/ws_123/export.xlsx"
}`;

export function ForEngineeringPartnersModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-md sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-strong max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-[28px] p-0">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/8 bg-[oklch(0.2_0.016_275/92%)] px-5 py-4 backdrop-blur-2xl">
          <div>
            <div className="eyebrow">For engineering partners</div>
            <div className="display text-lg font-semibold">
              Built for Zencloud Technologies · Faisal Iqbal (CTAO)
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close">
            <X className="size-4" />
          </Button>
        </div>

        <div className="space-y-5 p-5">
          <p className="text-sm text-muted-foreground">
            Embed Kestrel as a white-label OEM module or headless API. Kestrel is a proprietary
            black-box engine — no third-party providers, infrastructure, or internal frameworks are
            exposed.
          </p>

          <div className="grid gap-3 lg:grid-cols-3">
            {MODELS.map((m) => (
              <div key={m.num} className="bento-quiet p-4">
                <div className="num text-mint font-mono">{m.num}</div>
                <h3 className="display mt-2 text-sm font-semibold">{m.title}</h3>
                <p className="mt-2 text-xs text-muted-foreground">{m.sub}</p>
              </div>
            ))}
          </div>

          <div className="bento-quiet p-4">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-sm font-semibold">
                Clean Black-Box API Preview · POST /v1/workspaces/ingest
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void navigator.clipboard.writeText(API_SNIPPET);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="gap-2"
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}{" "}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
            <pre className="num max-h-72 overflow-auto rounded-2xl border border-white/8 bg-black/30 p-3 text-[11px] text-muted-foreground">
              {API_SNIPPET}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
