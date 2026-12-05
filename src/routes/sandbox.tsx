import { useState, useCallback } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Copy, Zap, Play, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { SandboxHygieneBanner } from "@/components/terminal/sandbox-hygiene-banner";
import { TelemetryMatrix } from "@/components/terminal/telemetry-matrix";
import { ReadinessBrief } from "@/components/terminal/readiness-brief";
import { SANDBOX_PRESETS, findPreset } from "@/lib/presets";
import { TELEMETRY_PRESETS, simulateLatency } from "@/lib/telemetry";

export const Route = createFileRoute("/sandbox")({
  validateSearch: (s: Record<string, unknown>): { preset?: string } => ({
    ...(typeof s["preset"] === "string" ? { preset: s["preset"] } : {}),
  }),
  head: () => ({
    meta: [
      {
        title: "UAE Integration Sandbox — Kestrel Terminal",
      },
      {
        name: "description",
        content:
          "Interactive UAE financial integration telemetry sandbox. Three pre-loaded executive demo presets: AlTareq Open Finance, Agentic AI Lending, DIFC Mainland AED Settlement.",
      },
      { property: "og:title", content: "UAE Integration Sandbox — Kestrel Terminal" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Sandbox,
});

function Sandbox() {
  const { preset } = Route.useSearch();
  const navigate = useNavigate({ from: "/sandbox" });
  const [activePreset, setActivePreset] = useState<string | null>(preset ?? SANDBOX_PRESETS[0]!.id);
  const [evaluating, setEvaluating] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);

  const p = activePreset ? findPreset(activePreset) : null;
  const result = p ? TELEMETRY_PRESETS[p.resultKey] : null;

  const runPreset = useCallback(async (id: string) => {
    setEvaluating(true);
    setActivePreset(id);
    await simulateLatency(250);
    setEvaluating(false);
    toast.success(`Evaluation complete · ${findPreset(id)?.label}`);
  }, []);

  const copyPayload = useCallback(() => {
    if (!p) return;
    navigator.clipboard.writeText(p.payload);
    toast.success("Payload copied to clipboard");
  }, [p]);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Pillar 2 · Interactive UAE Integration Sandbox</div>
          <h1 className="mt-2 text-3xl font-semibold">Live UAE Integration Sandbox</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Deterministic telemetry evaluation on synthetic fixture payloads. Zero manual typing
            required — select a preset and run in under 60 seconds.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const custom = JSON.stringify(
                {
                  transaction_id: "txn_custom_001",
                  domain: "custom",
                  metadata: { jurisdiction: "UAE" },
                },
                null,
                2,
              );
              navigator.clipboard.writeText(custom);
              toast.success("Custom JSON template copied");
            }}
          >
            <FileText className="size-3.5" /> Custom JSON Template
          </Button>
        </div>
      </div>

      {/* Sandbox Data Hygiene Banner */}
      <div className="mt-4">
        <SandboxHygieneBanner />
      </div>

      {/* Preset selector */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {SANDBOX_PRESETS.map((preset) => {
          const active = activePreset === preset.id;
          return (
            <button
              key={preset.id}
              onClick={() => runPreset(preset.id)}
              className={`group relative overflow-hidden rounded-xl border p-4 transition-all duration-300 ${
                active
                  ? "!border-gold/50 shadow-gold bg-white/[0.05]"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="eyebrow !text-[10px]">{preset.subtitle}</div>
                  <h3 className="mt-1 text-sm font-semibold text-foreground">{preset.label}</h3>
                </div>
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04]">
                  <Play className="size-3.5 text-gold transition-transform duration-300 group-hover:rotate-90" />
                </div>
              </div>
              {active && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3 flex items-center gap-1 text-[10px] text-gold"
                >
                  <Zap className="size-3.5 animate-pulse" />
                  <span className="font-medium">Running evaluation…</span>
                </motion.div>
              )}
            </button>
          );
        })}
      </div>

      {/* Simulated payload */}
      <div className="mt-6 rounded-lg border border-white/12 bg-white/[0.03] p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="eyebrow">Simulated Synthetic Payload</div>
          <Button variant="ghost" size="sm" onClick={copyPayload}>
            <Copy className="size-3.5" /> Copy Payload
          </Button>
        </div>
        <pre className="rounded-lg border border-white/10 bg-white/[0.02] p-3 text-xs font-mono text-muted-foreground overflow-x-auto">
          {p ? p.payload : "Select a preset to view the simulated payload."}
        </pre>
      </div>

      {/* Evaluation controls */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <Button
          variant="gold"
          size="lg"
          disabled={evaluating || !p}
          onClick={() => runPreset(activePreset!)}
        >
          {evaluating ? <Zap className="size-4 animate-spin" /> : <Zap className="size-4" />}
          {evaluating ? "Evaluating Telemetry…" : "Run Deterministic Evaluation"}
        </Button>
        <Button variant="terminal" size="lg" onClick={() => setBriefOpen(true)} disabled={!result}>
          <FileText className="size-3.5" />
          Generate UAE Readiness Brief
        </Button>
      </div>

      {/* Telemetry results */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mt-8"
        >
          <TelemetryMatrix
            checks={result.checks}
            score={result.score}
            rating={result.rating}
            domain={result.domain}
          />
          <div className="mt-6 rounded-lg border border-white/12 bg-white/[0.03] p-4">
            <div className="eyebrow mb-2">Remediation Policy Patch</div>
            <pre className="rounded-lg border border-white/10 bg-white/[0.02] p-3 text-xs font-mono text-muted-foreground overflow-x-auto">
              {JSON.stringify(result.jsonPatch, null, 2)}
            </pre>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(JSON.stringify(result.jsonPatch, null, 2));
                toast.success("Remediation patch copied");
              }}
            >
              <Copy className="size-3.5" /> Copy Patch
            </Button>
          </div>
        </motion.div>
      )}

      {/* Readiness Brief Dialog */}
      <ReadinessBrief open={briefOpen} onOpenChange={setBriefOpen} presetId={activePreset!} />
    </div>
  );
}
