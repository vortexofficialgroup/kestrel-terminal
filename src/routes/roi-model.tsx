import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, Printer, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { useTerminal } from "@/components/terminal/terminal-context";
import { savePilotSimulation } from "@/lib/pilot.functions";
import {
  companyRoiDefaults,
  computeRoi,
  formatAEDCompact,
  ROI_ASSUMPTIONS,
  type RoiInputs,
} from "@/lib/roi";

export const Route = createFileRoute("/roi-model")({
  head: () => ({
    meta: [
      { title: "IS Audit Capacity & Risk-Mitigation Simulator — Kestrel Terminal" },
      {
        name: "description",
        content:
          "Model audit capacity, risk reduction and pilot break-even for B2B SaaS, financial technology, telecom and cloud companies.",
      },
      {
        property: "og:title",
        content: "IS Audit Capacity & Risk-Mitigation Simulator — Kestrel Terminal",
      },
      {
        property: "og:description",
        content: "How does modeled risk reduction compare with platform cost? Model it live.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RoiModel,
});

type RoiSliderKey = Exclude<keyof RoiInputs, "companyRiskExposureAED">;

const SLIDERS: Array<{
  key: RoiSliderKey;
  label: string;
  min: number;
  max: number;
  step: number;
  fmt: (v: number) => string;
}> = [
  {
    key: "auditorCount",
    label: "Active commercial audit professionals",
    min: 25,
    max: 1000,
    step: 5,
    fmt: (v) => `${v} auditors`,
  },
  {
    key: "weeklyHoursSaved",
    label: "Manual scoping & evidence hours saved / auditor / week",
    min: 0.5,
    max: 12,
    step: 0.5,
    fmt: (v) => `${v.toFixed(1)} hrs`,
  },
  {
    key: "avgLossPreventedAED",
    label: "Company risk exposure at stake per modeled audit",
    min: 0,
    max: 20_000_000,
    step: 1_000,
    fmt: (v) => formatAEDCompact(v),
  },
  {
    key: "detectionLiftPct",
    label: "Pre-deployment coverage gap addressed",
    min: 0,
    max: 40,
    step: 0.5,
    fmt: (v) => `${v.toFixed(1)}%`,
  },
];

function RoiModel() {
  const { activeDossier } = useTerminal();
  const companyInputs = useMemo(
    () =>
      companyRoiDefaults({
        openRiskExposureAEDMillions: activeDossier.evidenceFlow.openRiskExposureAEDMillions,
        preDeploymentCoveragePct: activeDossier.preDeploymentCoveragePct,
      }),
    [
      activeDossier.evidenceFlow.openRiskExposureAEDMillions,
      activeDossier.preDeploymentCoveragePct,
    ],
  );
  const [inputs, setInputs] = useState<RoiInputs>(companyInputs);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [saved, setSaved] = useState<{ id: string; createdAt: string } | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "draft">("idle");
  useEffect(() => setInputs(companyInputs), [companyInputs]);
  const out = useMemo(() => computeRoi(inputs), [inputs]);
  const annualPlatformCost = ROI_ASSUMPTIONS.annualPlatformCostAED;
  const annualModeledBenefit = out.operationalEfficiencyAED + out.lossPreventedAED;
  const chartScale = Math.max(annualPlatformCost, annualModeledBenefit);
  const efficiencyWidth = (out.operationalEfficiencyAED / chartScale) * 100;
  const lossPreventedWidth = (out.lossPreventedAED / chartScale) * 100;
  const breakEvenPosition = (annualPlatformCost / chartScale) * 100;
  const companyRiskExposureAED = companyInputs.companyRiskExposureAED ?? 0;

  const openSheet = () => {
    setSheetOpen(true);
    setSaved(null);
    setSaveState("saving");
    const res = savePilotSimulation({ data: inputs, companyName: activeDossier.entityName });
    if (res?.ok) {
      setSaved({ id: res.id, createdAt: res.createdAt });
      setSaveState("saved");
      return;
    }
    setSaveState("draft");
    toast.error(res.error);
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">B2B pre-audit · Capacity & risk impact</div>
          <h1 className="mt-2 text-3xl font-semibold">
            {activeDossier.entityName} · Audit Impact Model
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Model audit capacity and estimated risk mitigation using this company dossier’s risk
            exposure and pre-deployment coverage.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="terminal" onClick={() => setInputs(companyInputs)}>
            <RotateCcw /> Reset
          </Button>
          <Button variant="gold" onClick={openSheet}>
            <FileText /> Export 90-Day Pilot Charter
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[380px_1fr]">
        <div className="panel top-hairline space-y-7 p-5">
          <div className="rounded-lg border border-gold/20 bg-gold/[0.04] p-3">
            <div className="eyebrow !text-[10px]">Synthesized dossier assumptions</div>
            <div className="mt-1 text-sm font-medium">{activeDossier.entityName}</div>
            <div className="mt-1 text-xs text-muted-foreground">
              Modeled open risk exposure: {formatAEDCompact(companyRiskExposureAED)} ·
              Pre-deployment coverage: {activeDossier.preDeploymentCoveragePct.toFixed(0)}%
            </div>
            <div className="mt-2 text-[10px] text-muted-foreground">
              Estimates only; adjust the assumptions below before using them.
            </div>
          </div>
          {SLIDERS.map((s) => (
            <div key={s.key}>
              <div className="flex items-baseline justify-between gap-3">
                <label className="text-sm text-muted-foreground">{s.label}</label>
                <span className="num text-sm text-gold">{s.fmt(inputs[s.key])}</span>
              </div>
              <Slider
                className="mt-3"
                min={s.min}
                max={s.max}
                step={s.step}
                value={[inputs[s.key]]}
                onValueChange={([v]) => setInputs((p) => ({ ...p, [s.key]: v ?? p[s.key] }))}
                aria-label={s.label}
              />
            </div>
          ))}
          <div className="border-t border-border pt-4">
            <div className="eyebrow !text-[10px]">Model assumptions</div>
            <dl className="mt-2 grid grid-cols-2 gap-y-1.5 text-xs">
              <dt className="text-muted-foreground">Working weeks / yr</dt>
              <dd className="num text-right">{ROI_ASSUMPTIONS.workingWeeksPerYear}</dd>
              <dt className="text-muted-foreground">Loaded auditor cost / hr</dt>
              <dd className="num text-right">
                AED {ROI_ASSUMPTIONS.loadedCostPerHourAED.toLocaleString()}
              </dd>
              <dt className="text-muted-foreground">Baseline audits / auditor / yr</dt>
              <dd className="num text-right">{ROI_ASSUMPTIONS.baselineAuditsPerAuditorPerYear}</dd>
              <dt className="text-muted-foreground">Annual platform cost</dt>
              <dd className="num text-right">
                {formatAEDCompact(ROI_ASSUMPTIONS.annualPlatformCostAED)}
              </dd>
            </dl>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <OutputCard
              eyebrow="Audit capacity reclaimed"
              value={`${Math.round(out.annualHoursReclaimed).toLocaleString()} hrs`}
              sub={`${formatAEDCompact(out.operationalEfficiencyAED)} operating cost efficiency / yr`}
            />
            <OutputCard
              eyebrow="Estimated company exposure addressed"
              value={formatAEDCompact(out.lossPreventedAED)}
              sub={`${inputs.detectionLiftPct.toFixed(1)}% modeled against ${activeDossier.entityName}`}
              gold
            />
            <OutputCard
              eyebrow="Break-even coverage"
              value={`${Number.isFinite(out.breakEvenAudits) ? out.breakEvenAudits : "—"} audits`}
              sub={`Closing ${out.breakEvenAudits} pre-deployment audit${out.breakEvenAudits === 1 ? "" : "s"} pays back 100% of annual platform cost`}
            />
          </div>

          <div className="panel top-hairline p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold">Annual modeled value vs. break-even cost</h3>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  Projected value compared with the annual platform cost
                </div>
              </div>
              <div className="num text-right text-xs text-muted-foreground">
                <span className="block text-lg text-emerald">
                  {formatAEDCompact(annualModeledBenefit)}
                </span>
                <span>{out.roiMultiple.toFixed(1)}x annual cost</span>
              </div>
            </div>
            <div
              className="mt-8"
              role="img"
              aria-label={`Annual modeled benefit ${formatAEDCompact(annualModeledBenefit)} compared with annual platform cost ${formatAEDCompact(annualPlatformCost)}. Break-even is marked on the scale.`}
            >
              <div className="relative">
                <div className="relative h-9 overflow-hidden rounded-md border border-white/10 bg-white/[0.035]">
                  <div
                    className="absolute inset-y-0 left-0 bg-emerald/80"
                    style={{ width: `${efficiencyWidth}%` }}
                  />
                  <div
                    className="absolute inset-y-0 bg-gold/85"
                    style={{
                      left: `${efficiencyWidth}%`,
                      width: `${lossPreventedWidth}%`,
                    }}
                  />
                </div>
                <div
                  className="absolute -top-3 bottom-0 z-10 w-0.5 bg-foreground shadow-[0_0_8px_oklch(1_0_0/70%)]"
                  style={{ left: `${breakEvenPosition}%` }}
                >
                  <span
                    className={`absolute -top-6 whitespace-nowrap rounded border border-white/15 bg-background px-2 py-0.5 text-[10px] text-foreground ${
                      breakEvenPosition < 20
                        ? "left-0"
                        : breakEvenPosition > 80
                          ? "right-0"
                          : "left-1/2 -translate-x-1/2"
                    }`}
                  >
                    Break-even · {formatAEDCompact(annualPlatformCost)}
                  </span>
                </div>
              </div>
              <div className="mt-2 flex justify-between text-[10px] text-muted-foreground">
                <span>AED 0</span>
                <span>{formatAEDCompact(chartScale)}</span>
              </div>
              <div className="mt-5 grid gap-3 text-xs sm:grid-cols-3">
                <div className="flex items-start gap-2">
                  <span className="mt-1 size-2 shrink-0 rounded-sm bg-emerald" />
                  <div>
                    <div className="text-muted-foreground">Operating efficiency</div>
                    <div className="num mt-0.5">
                      {formatAEDCompact(out.operationalEfficiencyAED)}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="mt-1 size-2 shrink-0 rounded-sm bg-gold" />
                  <div>
                    <div className="text-muted-foreground">Modeled loss avoided</div>
                    <div className="num mt-0.5">{formatAEDCompact(out.lossPreventedAED)}</div>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <span className="ml-1 mt-1 h-3 w-0.5 shrink-0 bg-foreground" />
                  <div>
                    <div className="text-muted-foreground">Annual platform cost</div>
                    <div className="num mt-0.5">{formatAEDCompact(annualPlatformCost)}</div>
                  </div>
                </div>
              </div>
              <p className="mt-4 text-[11px] text-muted-foreground">
                Risk reduction is an estimate, not guaranteed cash savings. The vertical marker
                shows the annual platform cost the modeled benefit must cover.
              </p>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>90-Day {activeDossier.entityName} Pre-Audit Pilot Charter</DialogTitle>
          </DialogHeader>
          <div id="term-sheet" className="space-y-4 text-sm">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <div className="font-semibold">Kestrel Terminal × {activeDossier.entityName}</div>
                <div className="text-xs text-muted-foreground">Prepared for client evaluation</div>
              </div>
              <div className="num text-right text-[11px] text-muted-foreground">
                {saved ? (
                  <>
                    Ref {saved.id.slice(0, 8).toUpperCase()}
                    <br />
                    {new Date(saved.createdAt).toLocaleDateString("en-GB")}
                  </>
                ) : saveState === "saving" ? (
                  "Saving…"
                ) : (
                  <>
                    Draft
                    <br />
                    {new Date().toLocaleDateString("en-GB")}
                  </>
                )}
              </div>
            </div>
            <Section title="Scope">
              Proof-of-value for {Math.min(30, inputs.auditorCount)} commercial audit professionals
              over {ROI_ASSUMPTIONS.pilotDays} days, with pre-deployment control reviews and
              browser-local scenario storage.
            </Section>
            <table className="w-full text-sm">
              <tbody>
                {[
                  ["Active IS auditors modelled", `${inputs.auditorCount}`],
                  [
                    "Manual scoping & evidence hours saved / auditor / week",
                    inputs.weeklyHoursSaved.toFixed(1),
                  ],
                  [
                    "Company risk exposure at stake per modeled audit",
                    formatAEDCompact(inputs.avgLossPreventedAED),
                  ],
                  [
                    "Pre-deployment coverage gap addressed",
                    `${inputs.detectionLiftPct.toFixed(1)}%`,
                  ],
                  [
                    "Annual audit capacity reclaimed",
                    `${Math.round(out.annualHoursReclaimed).toLocaleString()} hrs`,
                  ],
                  ["Projected loss prevented / yr", formatAEDCompact(out.lossPreventedAED)],
                  [
                    "Projected loss prevented in pilot window",
                    formatAEDCompact(out.pilotLossPreventedAED),
                  ],
                  ["Break-even", `${out.breakEvenAudits} pre-deployment audits`],
                ].map(([k, v]) => (
                  <tr key={k} className="border-t border-border">
                    <td className="py-1.5 text-muted-foreground">{k}</td>
                    <td className="num py-1.5 text-right">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Section title="Milestones">
              Weeks 1–2: scope the client environment · Weeks 3–6: run pre-deployment control
              reviews · Weeks 7–12: evaluate hours saved and prioritized risks.
            </Section>
            <Section title="Success criteria">
              ≥ {inputs.weeklyHoursSaved.toFixed(1)} evidence hours saved per auditor per week
              (time-logged), 100% of dossier findings source-cited, and ≥ {out.breakEvenAudits}{" "}
              attributable pre-deployment audits in the pilot pipeline.
            </Section>
            <Section title="Governance">
              Client-controlled access, data minimization, browser-local saved scenarios and
              independent review of all generated findings before business decisions.
            </Section>
          </div>
          <div className="flex justify-end gap-2 pt-2 no-print">
            <Button variant="terminal" onClick={() => window.print()}>
              <Printer /> Print / Save PDF
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="eyebrow !text-[10px]">{title}</div>
      <p className="mt-1 leading-relaxed">{children}</p>
    </div>
  );
}

function OutputCard({
  eyebrow,
  value,
  sub,
  gold,
}: {
  eyebrow: string;
  value: string;
  sub: string;
  gold?: boolean;
}) {
  return (
    <div
      className={`panel glow-hover top-hairline group relative overflow-hidden p-5 ${
        gold ? "shadow-gold !border-gold/35" : ""
      }`}
    >
      {gold && (
        <span className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-gold/15 blur-3xl" />
      )}
      <div className="eyebrow !text-[10px]">{eyebrow}</div>
      <div
        className={`num mt-2 text-3xl transition-all duration-500 ${
          gold ? "text-gold drop-shadow-[0_0_22px_oklch(0.8_0.13_90/35%)]" : "text-foreground"
        }`}
      >
        {value}
      </div>
      <div className="mt-2 text-xs text-muted-foreground">{sub}</div>
    </div>
  );
}
