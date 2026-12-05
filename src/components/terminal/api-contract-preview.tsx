import { Code, SendHorizontal } from "lucide-react";

export function ApiContractPreview() {
  const requestPayload = {
    transaction_id: "txn_synthetic_001",
    consent_id: "consent_synthetic_001",
    inference_id: "inference_synthetic_001",
    metadata: {
      jurisdiction: "UAE",
      domain: "open_finance",
      pii_tokenized: true,
      residency_lock: true,
    },
  };

  const responseVerdict = {
    verdict: "PASS",
    readiness_score: 92,
    violated_controls: [],
    audit_receipt_hash: "kx_a7f3c9e1b2d4",
    latency_ms: 38,
  };

  return (
    <div className="space-y-4">
      <div className="eyebrow">Black-Box API & Webhook Contract</div>
      <div className="rounded-lg border border-white/12 bg-white/[0.03] p-4">
        <div className="flex items-center gap-2 mb-3">
          <Code className="size-4 shrink-0 text-gold" />
          <span className="text-sm font-semibold text-foreground">
            POST https://api.kestrelterminal.io/v1/telemetry/evaluate
          </span>
        </div>
        <div className="flex gap-4">
          <div className="flex-1">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
              Request
            </div>
            <pre className="rounded-lg border border-white/10 bg-white/[0.02] p-3 text-xs font-mono text-muted-foreground">
              {JSON.stringify(requestPayload, null, 2)}
            </pre>
          </div>
          <div className="w-12 flex flex-col justify-between">
            <SendHorizontal className="size-4 text-amber animate-pulse" />
          </div>
          <div className="flex-1">
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground mb-1">
              Response (&lt; 42ms)
            </div>
            <pre className="rounded-lg border border-white/10 bg-white/[0.02] p-3 text-xs font-mono text-muted-foreground">
              {JSON.stringify(responseVerdict, null, 2)}
            </pre>
          </div>
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-emerald shadow-[0_0_8px_oklch(0.7_0.15_163/90%)]" />
          Synchronous compliance verdict · No internal stack exposed
        </div>
      </div>
    </div>
  );
}
