import { Printer } from "lucide-react";
import { TELEMETRY_PRESETS, type TelemetryCheck, type TelemetryResult } from "@/lib/telemetry";
import { findPreset } from "@/lib/presets";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ReadinessBriefProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  presetId: string;
}

export function ReadinessBrief({ open, onOpenChange, presetId }: ReadinessBriefProps) {
  const preset = findPreset(presetId);
  const result: TelemetryResult | undefined = preset
    ? TELEMETRY_PRESETS[preset.resultKey]
    : undefined;

  const cryptoHash = Array.from(crypto.getRandomValues(new Uint32Array(4)))
    .map((n) => n.toString(16).padStart(8, "0"))
    .join("");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0">
        <div className="border-b border-white/12 p-6 flex items-center justify-between">
          <div>
            <div className="eyebrow">Executive Client Deliverable</div>
            <DialogTitle className="mt-1 text-2xl font-semibold tracking-tight">
              UAE Regulatory & Integration Readiness Assessment
            </DialogTitle>
            <DialogDescription className="mt-2 text-sm text-muted-foreground">
              Prepared for prospective UAE banking & fintech partners · Zencloud Technologies
            </DialogDescription>
          </div>
          <div className="num text-right text-xs text-muted-foreground">
            Verification ID
            <br />
            <span className="font-semibold text-foreground">KX-{cryptoHash}</span>
          </div>
        </div>

        <div className="p-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-white/12 bg-white/[0.03] p-4">
              <div className="eyebrow">Assessment Summary</div>
              <div className="mt-2 text-3xl font-semibold text-foreground">
                {result?.score ?? "—"} / 100
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                {result?.rating ?? "Assessment pending"}
              </div>
              <div className="mt-3 text-xs text-muted-foreground">
                Domain: {result?.domain ?? preset?.label ?? "—"}
              </div>
            </div>
            <div className="rounded-lg border border-white/12 bg-white/[0.03] p-4">
              <div className="eyebrow">Regulatory Coverage</div>
              <ul className="mt-2 space-y-2 text-xs text-muted-foreground">
                <li>CBUAE Open Finance (Circular 3/2025)</li>
                <li>DIFC (DFSA) & ADGM (FSRA)</li>
                <li>UAE IA / NESA Data Sovereignty</li>
                <li>UAE Federal PDPL</li>
                <li>CBUAE AI & Algorithmic Governance</li>
              </ul>
            </div>
          </div>

          {result && (
            <div className="mt-6 rounded-lg border border-white/12 bg-white/[0.03] p-4">
              <div className="eyebrow mb-2">Control Matrix</div>
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-white/12 text-[10px] uppercase tracking-wider text-muted-foreground">
                    <th className="pb-2 font-normal">Control</th>
                    <th className="pb-2 text-right font-normal">Status</th>
                    <th className="pb-2 pr-3 text-right font-normal">Citation</th>
                  </tr>
                </thead>
                <tbody>
                  {result.checks.map((c: TelemetryCheck, i: number) => (
                    <tr key={i} className="border-b border-white/6 py-3">
                      <td className="text-xs font-medium text-foreground">{c.label}</td>
                      <td className="text-right">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                            c.status === "PASS"
                              ? "border-emerald/40 bg-emerald/10 text-emerald"
                              : c.status === "WARN"
                                ? "border-amber/40 bg-amber/10 text-amber"
                                : "border-rose/50 bg-rose/10 text-rose"
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="pr-3 text-right text-xs text-muted-foreground">
                        {c.citation ?? "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="mt-6 rounded-lg border border-white/12 bg-white/[0.03] p-4">
            <div className="eyebrow mb-2">Remediation Policy Patch</div>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-white/12 bg-white/[0.02] p-3 text-xs font-mono text-muted-foreground">
              {JSON.stringify(result?.jsonPatch ?? {}, null, 2)}
            </pre>
          </div>
        </div>

        <div className="border-t border-white/12 p-6 flex justify-end">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2 text-xs text-muted-foreground transition-all hover:border-white/20 hover:text-foreground"
          >
            <Printer className="size-3.5" /> Print / Export PDF
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
