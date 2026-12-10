import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { FileText, Printer, RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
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
import { PROVIDER_LABEL } from "@/lib/dossier";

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
  description: string;
  min: number;
  max: number;
  step: number;
  fmt: (v: number) => string;
}> = [
  {
    key: "auditorCount",
    label: "Auditors on the team",
    description: "How many auditors would use Kestrel.",
    min: 25,
    max: 1000,
    step: 5,
    fmt: (v) => `${v} auditors`,
  },
  {
    key: "weeklyHoursSaved",
    label: "Hours saved per auditor each week",
    description: "Time each auditor gets back from faster scoping and evidence gathering.",
    min: 0.5,
    max: 12,
    step: 0.5,
    fmt: (v) => `${v.toFixed(1)} hrs`,
  },
  {
    key: "avgLossPreventedAED",
    label: "Risk at stake per audit",
    description:
      "Company exposure each audit covers. The yearly total is capped at this company's exposure.",
    min: 0,
    max: 20_000_000,
    step: 1_000,
    fmt: (v) => formatAEDCompact(v),
  },
  {
    key: "detectionLiftPct",
    label: "Share of audit gaps closed",
    description: "How much of the uncovered control area the audit program could close.",
    min: 0,
    max: 40,
    step: 0.5,
    fmt: (v) => `${v.toFixed(1)}%`,
  },
  {
    key: "seatPriceAED",
    label: "Price per auditor seat, per year",
    description: "Kestrel's yearly cost is seats × this price.",
    min: 1_000,
    max: 30_000,
    step: 500,
    fmt: (v) => `AED ${v.toLocaleString()}`,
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
  // Phones: show a live result bar while the full results are off screen.
  const resultsRef = useRef<HTMLDivElement>(null);
  const [resultsInView, setResultsInView] = useState(true);
  useEffect(() => {
    const el = resultsRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setResultsInView(!!e?.isIntersecting), {
      rootMargin: "0px 0px -35% 0px",
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const out = useMemo(() => computeRoi(inputs), [inputs]);
  const annualPlatformCost = out.annualPlatformCostAED;
  const annualModeledBenefit = out.operationalEfficiencyAED + out.lossPreventedAED;
  const chartScale = Math.max(annualPlatformCost, annualModeledBenefit);
  const efficiencyWidth = (out.operationalEfficiencyAED / chartScale) * 100;
  const lossPreventedWidth = (out.lossPreventedAED / chartScale) * 100;
  const breakEvenPosition = (annualPlatformCost / chartScale) * 100;
  const companyRiskExposureAED = companyInputs.companyRiskExposureAED ?? 0;
  const sources = activeDossier.sources ?? [];
  const sourceNumbers = new Map(sources.map((source, index) => [source.url, index + 1]));
  const sourceCitations = (refs?: number[]) =>
    (refs ?? [])
      .filter((index) => Number.isInteger(index) && index >= 0 && index < sources.length)
      .map((index) => `[${index + 1}]`)
      .join(", ");
  const breakEvenLabel = Number.isFinite(out.breakEvenAudits)
    ? `${out.breakEvenAudits} pre-deployment audits`
    : "Not reached under current assumptions";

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
    <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-8 sm:pt-10 lg:px-8 lg:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-5 sm:gap-4">
        <div>
          <div className="text-[13px] font-medium text-gold">Impact Model for {activeDossier.entityName}</div>
          <h1 className="mt-2 text-[34px] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-[40px] md:text-[52px]">
            What Kestrel is worth to a team.
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-muted-foreground">
            Move the settings to match a team. Every result updates as you go, using this company
            dossier’s exposure and coverage.
          </p>
        </div>
        <div className="grid w-full grid-cols-[auto_1fr] gap-2 sm:flex sm:w-auto">
          <Button variant="terminal" onClick={() => setInputs(companyInputs)}>
            <RotateCcw /> Reset
          </Button>
          <Button variant="gold" onClick={openSheet}>
            <FileText /> <span className="sm:hidden">Export pilot plan</span>
            <span className="hidden sm:inline">Export 90-Day Pilot Charter</span>
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:mt-8 sm:gap-6 xl:grid-cols-12">
        <section className="panel p-5 sm:p-6 xl:col-span-4">
          <div className="border-b border-border pb-4">
            <h2 className="text-base font-semibold">Scenario controls</h2>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Drag a slider to change one assumption.
            </p>
          </div>
          <div className="mt-4 rounded-xl bg-secondary p-4">
            <div className="eyebrow !text-[10px]">Synthesized dossier assumptions</div>
            <div className="mt-2 text-base font-medium">{activeDossier.entityName}</div>
            <div className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Modeled open risk exposure: {formatAEDCompact(companyRiskExposureAED)} ·
              Pre-deployment coverage: {activeDossier.preDeploymentCoveragePct.toFixed(0)}%
            </div>
            <div className="mt-3 border-t border-border pt-3 text-[11px] leading-relaxed text-muted-foreground">
              Starting values come from this synthesized dossier. Figures are estimates; review the
              assumptions below before relying on them.
            </div>
          </div>
          {SLIDERS.map((s) => (
            <div key={s.key} className="border-b border-border py-5 last-of-type:border-b-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <label className="text-sm font-medium">{s.label}</label>
                  <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">
                    {s.description}
                  </p>
                </div>
                <span className="num shrink-0 rounded-full bg-primary/[0.07] px-2.5 py-0.5 text-[13px] font-semibold text-primary">{s.fmt(inputs[s.key])}</span>
              </div>
              <Slider
                className="mt-4"
                min={s.min}
                max={s.max}
                step={s.step}
                value={[inputs[s.key]]}
                onValueChange={([v]) => setInputs((p) => ({ ...p, [s.key]: v ?? p[s.key] }))}
                aria-label={s.label}
              />
            </div>
          ))}
          <div className="mt-2 rounded-xl bg-secondary p-4">
            <div className="eyebrow !text-[10px]">Fixed model assumptions</div>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Shared calculation constants applied to every scenario.
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-y-2 text-xs">
              <dt className="text-muted-foreground">Working weeks / yr</dt>
              <dd className="num text-right">{ROI_ASSUMPTIONS.workingWeeksPerYear}</dd>
              <dt className="text-muted-foreground">Loaded auditor cost / hr</dt>
              <dd className="num text-right">
                AED {ROI_ASSUMPTIONS.loadedCostPerHourAED.toLocaleString()}
              </dd>
              <dt className="text-muted-foreground">Baseline audits / auditor / yr</dt>
              <dd className="num text-right">{ROI_ASSUMPTIONS.baselineAuditsPerAuditorPerYear}</dd>
              <dt className="text-muted-foreground">Annual platform cost</dt>
              <dd className="num text-right">{formatAEDCompact(annualPlatformCost)}</dd>
            </dl>
          </div>
        </section>

        <div ref={resultsRef} className="scroll-mt-20 space-y-4 sm:space-y-6 xl:sticky xl:top-20 xl:col-span-8 xl:self-start">
          <div>
            <div className="mb-4 border-b border-border pb-4">
              <h2 className="text-base font-semibold">Projected impact</h2>
              <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-muted-foreground">
                Company-specific estimates combine modeled team capacity with exposure and coverage
                figures from the active synthesized dossier.
              </p>
            </div>
            <div className="grid gap-3 sm:gap-4 md:grid-cols-3">
              <OutputCard
                eyebrow="Audit capacity reclaimed"
                value={`${Math.round(out.annualHoursReclaimed).toLocaleString()} hrs`}
                description="Estimated annual time returned to the modeled audit team."
                sub={`${formatAEDCompact(out.operationalEfficiencyAED)} operating cost efficiency / yr`}
              />
              <OutputCard
                eyebrow="Estimated company exposure addressed"
                value={formatAEDCompact(out.lossPreventedAED)}
                description="Modeled annual risk impact, capped at this company's dossier exposure."
                sub={`${inputs.detectionLiftPct.toFixed(1)}% modeled against ${activeDossier.entityName}`}
                gold
              />
              <OutputCard
                eyebrow="Break-even coverage"
                value={`${Number.isFinite(out.breakEvenAudits) ? out.breakEvenAudits : "—"} audits`}
                description="Estimated number of audits needed to cover the annual platform-cost assumption."
                sub={`Closing ${out.breakEvenAudits} pre-deployment audit${out.breakEvenAudits === 1 ? "" : "s"} pays back 100% of annual platform cost`}
              />
            </div>
          </div>

          <ValueChart
            benefit={annualModeledBenefit}
            multiple={out.roiMultiple}
            efficiency={out.operationalEfficiencyAED}
            exposure={out.lossPreventedAED}
            cost={annualPlatformCost}
            scale={chartScale}
          />
        </div>
      </div>

      <AnimatePresence>
        {!resultsInView && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            onClick={() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
            aria-label="Show the full results"
            className="fixed bottom-4 left-4 right-4 z-40 flex items-center sm:left-5 sm:right-auto sm:w-[340px] justify-between gap-3 rounded-2xl bg-primary px-4 py-2.5 text-left text-primary-foreground shadow-[0_18px_40px_-16px_rgb(14_58_44/60%)] xl:hidden no-print"
          >
            <span className="min-w-0">
              <span className="block text-[11px] text-primary-foreground/70">Value a year</span>
              <span className="num block text-[19px] font-semibold leading-tight tracking-[-0.02em]">
                {formatAEDCompact(annualModeledBenefit)}
              </span>
            </span>
            <span className="num shrink-0 rounded-full bg-white/12 px-2.5 py-1 text-[12px] font-medium">
              {out.roiMultiple.toFixed(1)}× the cost
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <Dialog open={sheetOpen} onOpenChange={setSheetOpen}>
        <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto bg-white p-2 text-slate-900 sm:p-6">
          <DialogHeader>
            <DialogTitle className="text-slate-950">
              Executive Audit Impact & Pilot Brief
            </DialogTitle>
          </DialogHeader>
          <div
            id="term-sheet"
            className="report-sheet space-y-7 bg-white p-4 text-sm text-slate-900 sm:p-6"
          >
            <div className="flex items-start justify-between gap-6 border-b border-slate-200 pb-5">
              <div>
                <div className="eyebrow !text-[10px] !text-amber-700">
                  Kestrel Terminal · Confidential draft
                </div>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  {activeDossier.entityName}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Company-specific audit impact assessment and 90-day pilot charter
                </p>
              </div>
              <div className="num shrink-0 text-right text-[11px] text-slate-500">
                {saved ? (
                  <>
                    Ref · {saved.id.slice(0, 8).toUpperCase()}
                    <br />
                    {new Date(saved.createdAt).toLocaleDateString("en-GB")}
                  </>
                ) : saveState === "saving" ? (
                  "Saving…"
                ) : (
                  <>
                    Draft · prepared
                    <br />
                    {new Date().toLocaleDateString("en-GB")}
                  </>
                )}
              </div>
            </div>
            <ReportSection title="Executive summary">
              {activeDossier.executiveSummary}
            </ReportSection>

            <section className="report-section">
              <ReportHeading>Modeled impact snapshot</ReportHeading>
              <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                <ReportMetric
                  label="Annual capacity reclaimed"
                  value={`${Math.round(out.annualHoursReclaimed).toLocaleString()} hrs`}
                />
                <ReportMetric
                  label="Modeled annual exposure addressed"
                  value={formatAEDCompact(out.lossPreventedAED)}
                />
                <ReportMetric
                  label={`${ROI_ASSUMPTIONS.pilotDays}-day modeled impact`}
                  value={formatAEDCompact(out.pilotLossPreventedAED)}
                />
                <ReportMetric
                  label="Modeled value / platform cost"
                  value={`${out.roiMultiple.toFixed(1)}×`}
                />
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                Estimates are scenario outputs, not guaranteed savings. The exposure impact is
                capped at the total risk exposure in the synthesized dossier.
              </p>
            </section>

            <section className="report-section">
              <ReportHeading>Company and control profile</ReportHeading>
              <ReportTable
                rows={[
                  ["Sector", activeDossier.sector],
                  ["Jurisdiction", activeDossier.jurisdiction],
                  ["System criticality", activeDossier.auditPosture.systemCriticalityTier],
                  [
                    "Risk posture",
                    `${activeDossier.auditPosture.auditRiskPosture.replaceAll("_", " ")} ${sourceCitations(activeDossier.auditPosture.sourceRefs)}`,
                  ],
                  [
                    "Control maturity",
                    `${activeDossier.auditPosture.controlMaturityPct.toFixed(0)}% ${sourceCitations(activeDossier.auditPosture.sourceRefs)}`,
                  ],
                  [
                    "Pre-deployment coverage",
                    `${activeDossier.preDeploymentCoveragePct.toFixed(0)}%`,
                  ],
                  [
                    "Modeled open risk exposure",
                    `${formatAEDCompact(companyRiskExposureAED)} ${sourceCitations(activeDossier.evidenceFlow.sourceRefs)}`,
                  ],
                  [
                    "Dossier last updated",
                    new Date(activeDossier.lastUpdatedIso).toLocaleDateString("en-GB"),
                  ],
                ]}
              />
            </section>

            <section className="report-section">
              <ReportHeading>Impact model assumptions</ReportHeading>
              <ReportTable
                rows={[
                  ["Active IS auditors modeled", `${inputs.auditorCount}`],
                  [
                    "Scoping and evidence hours saved / auditor / week",
                    `${inputs.weeklyHoursSaved.toFixed(1)} hrs`,
                  ],
                  [
                    "Company risk exposure allocated / modeled audit",
                    formatAEDCompact(inputs.avgLossPreventedAED),
                  ],
                  ["Coverage gap addressed", `${inputs.detectionLiftPct.toFixed(1)}%`],
                  [
                    "Baseline audits / auditor / year",
                    `${ROI_ASSUMPTIONS.baselineAuditsPerAuditorPerYear}`,
                  ],
                  [
                    "Loaded auditor cost",
                    `AED ${ROI_ASSUMPTIONS.loadedCostPerHourAED.toLocaleString()} / hour`,
                  ],
                  ["Annual platform cost assumption", formatAEDCompact(annualPlatformCost)],
                  ["Break-even estimate", breakEvenLabel],
                ]}
              />
              <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
                Company risk exposure is allocated across the modeled annual audit volume.
                Operational efficiency uses the loaded hourly-cost assumption. Validate all
                assumptions with the company before making decisions.
              </p>
            </section>

            <section className="report-section">
              <ReportHeading>Priority risk signals</ReportHeading>
              {activeDossier.governanceRiskRadar.length > 0 ? (
                <ol className="mt-3 space-y-3">
                  {activeDossier.governanceRiskRadar.map((finding, index) => {
                    const sourceIndex = sourceNumbers.get(finding.sourceUrl);
                    return (
                      <li
                        key={`${finding.category}-${index}`}
                        className="rounded-lg border border-slate-200 p-3"
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold uppercase tracking-wide text-slate-700">
                            {finding.severity}
                          </span>
                          <span className="text-slate-500">{finding.category}</span>
                          {sourceIndex && (
                            <span className="num text-amber-800">[{sourceIndex}]</span>
                          )}
                        </div>
                        <p className="mt-1 text-[13px] leading-relaxed text-slate-800">
                          {finding.finding}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <p className="mt-2 text-slate-600">No risk signals are listed in this dossier.</p>
              )}
            </section>

            <section className="report-section">
              <ReportHeading>Recommended audit workstreams</ReportHeading>
              <div className="mt-3 space-y-3">
                {activeDossier.auditWorkstreamRouting.map((route, index) => (
                  <div
                    key={`${route.pillar}-${index}`}
                    className="rounded-lg border border-slate-200 p-3"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-semibold text-slate-900">{route.pillar}</h3>
                      <span className="num text-xs text-slate-500">
                        {route.confidenceScore}% confidence
                        {sourceCitations(route.sourceRefs) &&
                          ` · ${sourceCitations(route.sourceRefs)}`}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] font-medium text-slate-800">
                      {route.recommendedService}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {route.triggerSignal}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Estimated exposure: {route.estimatedRiskExposureAED}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            <section className="report-section">
              <ReportHeading>Framework coverage</ReportHeading>
              <ReportTable
                rows={activeDossier.regulatoryCoverage.map((item) => [
                  item.framework,
                  `${item.coveragePct.toFixed(0)}%`,
                  `${item.regulator} · ${item.ecosystemPartner}`,
                ])}
                headers={["Framework", "Coverage", "Regulator / ecosystem"]}
              />
            </section>

            <section className="report-section">
              <ReportHeading>90-day pilot plan</ReportHeading>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <PilotMilestone title="Weeks 1–2 · Scope">
                  Confirm company systems, stakeholders, risk tolerance, and evidence access.
                </PilotMilestone>
                <PilotMilestone title="Weeks 3–6 · Assess">
                  Run prioritized pre-deployment reviews against the dossier’s risk signals and
                  selected workstreams.
                </PilotMilestone>
                <PilotMilestone title="Weeks 7–12 · Evaluate">
                  Validate findings, measure evidence hours saved, and agree remediation owners and
                  next steps.
                </PilotMilestone>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                Success measures: time-logged evidence hours saved, validation and ownership of
                prioritized findings, and documented disposition of recommended controls.
              </p>
            </section>

            <section className="report-section">
              <ReportHeading>Source register</ReportHeading>
              {sources.length > 0 ? (
                <ol className="mt-3 space-y-2">
                  {sources.map((source, index) => (
                    <li key={`${source.url}-${index}`} className="break-inside-avoid text-xs">
                      <div className="font-medium text-slate-800">
                        <span className="num mr-1 text-amber-800">[{index + 1}]</span>
                        {source.title}
                        <span className="ml-1 font-normal text-slate-500">
                          · {PROVIDER_LABEL[source.provider]}
                        </span>
                      </div>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 block break-all text-[10px] text-blue-800 underline"
                      >
                        {source.url}
                      </a>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-2 text-xs text-slate-600">
                  No source URLs were provided in this dossier.
                </p>
              )}
              <p className="mt-3 text-[10px] leading-relaxed text-slate-500">
                Dossier sections and recommendations are synthesized research outputs. Source
                citations identify supporting references where provided; independently verify
                claims, assumptions, and applicability before relying on this report.
              </p>
            </section>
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

function ReportSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="report-section">
      <ReportHeading>{title}</ReportHeading>
      <p className="mt-2 leading-relaxed text-slate-700">{children}</p>
    </section>
  );
}

function ReportHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="border-b border-slate-200 pb-2 text-xs font-semibold uppercase tracking-[0.12em] text-slate-800">
      {children}
    </h3>
  );
}

function ReportTable({ rows, headers }: { rows: string[][]; headers?: string[] }) {
  return (
    <>
    {headers && (
      // Phones: one block per row instead of a squeezed table.
      <div className="mt-3 divide-y divide-slate-200 text-xs sm:hidden print:hidden">
        {rows.map((row) => (
          <dl key={row.join("|")} className="py-2.5">
            {row.map((cell, index) => (
              <div key={`${cell}-${index}`} className={index === 0 ? "font-medium text-slate-900" : "mt-1 flex gap-2"}>
                {index > 0 && <dt className="shrink-0 text-slate-500">{headers[index]}:</dt>}
                <dd className="text-slate-700">{cell}</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
    )}
    <table className={`mt-3 w-full border-collapse text-left text-xs ${headers ? "hidden sm:table print:table" : ""}`}>
      {headers && (
        <thead>
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                className="border-b border-slate-300 px-2 py-2 font-semibold text-slate-700"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
      )}
      <tbody>
        {rows.map((row) => (
          <tr key={row.join("|")} className="border-b border-slate-200 last:border-0">
            {row.map((cell, index) => (
              <td
                key={`${cell}-${index}`}
                className={`px-2 py-2 align-top text-slate-700 ${index === 0 && !headers ? "font-medium text-slate-500" : ""}`}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
    </>
  );
}

function ReportMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
      <div className="text-[10px] font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="num mt-1 text-lg font-semibold text-slate-950">{value}</div>
    </div>
  );
}

function PilotMilestone({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
      <h4 className="text-xs font-semibold text-slate-900">{title}</h4>
      <p className="mt-1 text-xs leading-relaxed text-slate-600">{children}</p>
    </div>
  );
}

function OutputCard({
  eyebrow,
  value,
  description,
  sub,
  gold,
}: {
  eyebrow: string;
  value: string;
  description: string;
  sub: string;
  gold?: boolean;
}) {
  return (
    <div className="panel flex flex-col p-4 sm:p-5">
      <div className="text-[12px] text-muted-foreground">{eyebrow}</div>
      <div
        className={`num mt-2 text-[26px] font-semibold tracking-[-0.025em] ${
          gold ? "text-primary" : "text-foreground"
        }`}
      >
        {value}
      </div>
      <p className="mt-2 text-[12px] leading-relaxed text-muted-foreground">{description}</p>
      <div className="mt-auto border-t border-border pt-3 text-[12px] leading-relaxed text-foreground/80">
        {sub}
      </div>
    </div>
  );
}

/** Interactive value-vs-cost bar: hover a segment or legend card to focus it. */
function ValueChart({
  benefit,
  multiple,
  efficiency,
  exposure,
  cost,
  scale,
}: {
  benefit: number;
  multiple: number;
  efficiency: number;
  exposure: number;
  cost: number;
  scale: number;
}) {
  const [focus, setFocus] = useState<"eff" | "exp" | "cost" | null>(null);
  const pct = (v: number) => Math.max(0, Math.min(100, (v / Math.max(scale, 1)) * 100));
  const effW = pct(efficiency);
  const expW = Math.min(100 - effW, pct(exposure));
  const costX = pct(cost);
  const items = [
    { id: "eff" as const, label: "Time saved, in money", value: efficiency, dot: "bg-chart-3", note: "Hours returned to the team × the cost of an auditor hour." },
    { id: "exp" as const, label: "Risk reduced", value: exposure, dot: "bg-chart-1", note: "Share of this company's estimated exposure the audit addresses." },
    { id: "cost" as const, label: "Kestrel cost per year", value: cost, dot: "bg-primary", note: "Seats × price per seat. The value must pass this line." },
  ];
  const dim = (id: string) => (focus && focus !== id ? "opacity-35" : "opacity-100");
  return (
    <section className="panel p-5 sm:p-6 md:p-7">
      <div className="text-[12px] font-medium text-gold">Value against cost</div>
      <h3 className="mt-1 text-lg font-semibold">Does it pay for itself?</h3>
      <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-muted-foreground">
        The bar shows the yearly value. The dark line shows what Kestrel costs. Hover or tap any
        part to focus it.
      </p>
      <div className="mt-5 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="num text-[38px] font-semibold leading-none tracking-[-0.04em] text-foreground sm:text-[44px]">{formatAEDCompact(benefit)}</span>
        <span className="text-[14px] text-muted-foreground">
          a year in value · <span className="font-medium text-foreground">{multiple.toFixed(1)}×</span> what Kestrel costs
        </span>
      </div>

      <div className="mt-12" role="img" aria-label={`Yearly value ${formatAEDCompact(benefit)} against a yearly cost of ${formatAEDCompact(cost)}.`}>
        <div className="relative">
        <div className="flex h-5 gap-[2px] overflow-hidden rounded-full bg-secondary">
          <motion.div
            className={`h-full cursor-pointer rounded-l-full bg-chart-3 transition-opacity ${dim("eff")}`}
            animate={{ width: `${effW}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => setFocus("eff")}
            onMouseLeave={() => setFocus(null)}
          />
          <motion.div
            className={`h-full cursor-pointer bg-chart-1 transition-opacity ${dim("exp")} ${effW + expW >= 99.5 ? "rounded-r-full" : ""}`}
            animate={{ width: `${expW}%` }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            onMouseEnter={() => setFocus("exp")}
            onMouseLeave={() => setFocus(null)}
          />
        </div>
        <motion.div
          className={`absolute -top-3 -bottom-3 z-10 w-[2px] rounded-full bg-primary transition-opacity ${dim("cost")}`}
          animate={{ left: `${costX}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          onMouseEnter={() => setFocus("cost")}
          onMouseLeave={() => setFocus(null)}
        >
          <span
            className={`absolute -top-8 whitespace-nowrap rounded-full bg-primary px-2.5 py-1 text-[11px] text-primary-foreground ${
              costX < 15 ? "left-0" : costX > 85 ? "right-0" : "left-1/2 -translate-x-1/2"
            }`}
          >
            Cost · {formatAEDCompact(cost)}
          </span>
        </motion.div>
        </div>
        <div className="mt-5 flex justify-between text-[11px] text-muted-foreground">
          <span>AED 0</span>
          <span>{formatAEDCompact(scale)}</span>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {items.map((it) => (
          <div
            key={it.id}
            onMouseEnter={() => setFocus(it.id)}
            onMouseLeave={() => setFocus(null)}
            onClick={() => setFocus((f) => (f === it.id ? null : it.id))}
            className={`cursor-default rounded-2xl border p-4 transition-all ${
              focus === it.id ? "border-hairline-strong bg-secondary/60" : "border-border"
            }`}
          >
            <div className="flex items-center gap-2 text-[12px] text-muted-foreground">
              <span className={`size-2 rounded-full ${it.dot}`} />
              {it.label}
            </div>
            <div className="num mt-1.5 text-lg font-semibold tracking-[-0.02em]">{formatAEDCompact(it.value)}</div>
            <div className="mt-1 text-[12px] leading-snug text-muted-foreground">
              {it.note}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[12px] leading-relaxed text-muted-foreground">
        Estimates, not guaranteed savings. Change the settings to test your own team.
      </p>
    </section>
  );
}
