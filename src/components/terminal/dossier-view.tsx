import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ExternalLink, Mic, ShieldCheck } from "lucide-react";
import type { InstitutionalDossier, Severity } from "@/lib/dossier";
import { SEGMENTS, PROVIDER_LABEL } from "@/lib/dossier";
import { AudioBrief } from "./audio-brief";
import { useTerminal } from "./terminal-context";
import { SourceBadge, SourceBadges } from "./source-badge";

const RATING_STYLE = {
  LOW_RISK: "bg-emerald/10 text-emerald",
  MODERATE_WATCH: "bg-amber/10 text-amber",
  ELEVATED_REVIEW: "bg-crimson/10 text-crimson",
} as const;
const RATING_LABEL = {
  LOW_RISK: "Low risk",
  MODERATE_WATCH: "Moderate watch",
  ELEVATED_REVIEW: "Elevated review",
} as const;

const SEVERITY_STYLE: Record<Severity, string> = {
  INFO: "bg-secondary text-muted-foreground",
  WATCH: "bg-amber/10 text-amber",
  CRITICAL: "bg-crimson/10 text-crimson",
};

const reveal = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.08 * i, duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
});

function Module({
  index,
  title,
  code,
  description,
  children,
  className = "",
}: {
  index: number;
  title: string;
  code: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section {...reveal(index)} className={`panel p-5 sm:p-6 md:p-8 ${className}`}>
      <div className="mb-5 flex sm:mb-6 items-start justify-between gap-4">
        <div>
          <div className="text-[12px] text-gold">Part {index}</div>
          <h3 className="mt-1 text-lg font-semibold">{title}</h3>
          <p className="mt-1.5 max-w-3xl text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      {children}
    </motion.section>
  );
}

function Metric({
  label,
  value,
  tone,
  small,
}: {
  label: string;
  value: string;
  tone?: string | undefined;
  small?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-secondary/60 px-4 py-3.5 transition-colors duration-300 hover:bg-secondary">
      <div className="text-[12px] text-muted-foreground">{label}</div>
      <div
        className={`mt-1 ${small ? "text-[14px] font-medium leading-snug" : "num text-xl"} ${tone ?? "text-foreground"}`}
      >
        {value}
      </div>
    </div>
  );
}

export function DossierView({
  dossier,
  cacheKey,
}: {
  dossier: InstitutionalDossier;
  cacheKey: string;
}) {
  const d = dossier;
  const { setDeskOpen } = useTerminal();
  const remediationRoadmap = Array.isArray(d.remediationRoadmap) ? d.remediationRoadmap : [];
  const regulatoryCoverage = Array.isArray(d.regulatoryCoverage) ? d.regulatoryCoverage : [];
  const auditWorkstreamRouting = Array.isArray(d.auditWorkstreamRouting)
    ? d.auditWorkstreamRouting
    : [];
  const governanceRiskRadar = Array.isArray(d.governanceRiskRadar) ? d.governanceRiskRadar : [];
  const sources = Array.isArray(d.sources) ? d.sources : [];
  const fm = d.auditPosture;
  const ef = d.evidenceFlow;
  const seg = SEGMENTS.find((s) => s.id === d.segment);
  const findingsTone =
    fm.openAuditFindingsRatio <= 1.5
      ? "text-emerald"
      : fm.openAuditFindingsRatio <= 2.5
        ? "text-amber"
        : "text-crimson";

  const years = ["2026", "2027", "2028", "2029"];
  const roadmap = years.map((y) => {
    const row: Record<string, number | string> = {
      period: y,
      "Pre-Development Control": 0,
      "Post-Development Audit": 0,
      "Fraud & Access Hardening": 0,
    };
    remediationRoadmap
      .filter((m) => m.period === y)
      .forEach((m) => {
        row[m.workstream] = (row[m.workstream] as number) + m.findingsToRemediate;
      });
    return row;
  });

  const evidenceCycleDays = ef.evidenceCollectionDays + ef.findingClosureDays;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <motion.div {...reveal(0)}>
        <div className="panel p-5 sm:p-7 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-secondary px-3 py-1 text-[12px] text-muted-foreground">
              {seg?.label}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-[12px] font-medium ${RATING_STYLE[fm.auditRiskPosture]}`}
            >
              {RATING_LABEL[fm.auditRiskPosture]}
            </span>
            {d.isPreset ? (
              <span className="text-[12px] text-muted-foreground">Fictional sample</span>
            ) : (
              <span className="text-[12px] text-amber">
                AI estimate · {sources.length} public sources
              </span>
            )}
          </div>
          <h2 className="mt-4 text-[28px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[34px] md:text-[44px]">{d.entityName}</h2>
          <div className="mt-1 text-sm text-muted-foreground">
            {d.sector} · {d.jurisdiction}
            {d.tickerOrRegistry ? <span> · {d.tickerOrRegistry}</span> : null}
          </div>
          <p className="mt-4 max-w-3xl text-[14.5px] leading-relaxed text-foreground/90 sm:text-[15px]">
            {d.executiveSummary}
          </p>
          {!d.isPreset ? (
            <p className="mt-4 max-w-3xl rounded-md border border-amber/30 bg-amber/[0.06] px-3 py-2 text-xs leading-relaxed text-foreground/80">
              Scores and figures below are AI estimates drawn from public web sources, not verified
              audit findings. Use them to scope a review, then confirm with the company&apos;s own
              evidence.
            </p>
          ) : null}
          <div className="mt-5 sm:mt-6">
            <AudioBrief script={d.executiveBriefAudioScript} cacheKey={cacheKey} />
          </div>
          <button
            type="button"
            onClick={() => setDeskOpen(true)}
            className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border text-[15px] font-medium transition-colors active:bg-secondary sm:hidden"
          >
            <Mic className="size-4 text-primary" /> Ask the AuditDesk about {d.entityName.replace(/ \(Fictional Sample\)$/, "")}
          </button>
          <div className="mt-4 text-[12px] text-muted-foreground">
            Updated{" "}
            {new Date(d.lastUpdatedIso).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "UTC",
            })}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-12">
        {/* 1 Control posture */}
        <Module
          index={1}
          title="Control posture and audit maturity"
          code="M-01"
          description="A baseline view of criticality, control maturity, unresolved findings, and readiness for pre-deployment assurance."
          className="xl:col-span-5"
        >
          <div className="grid grid-cols-2 gap-3">
            <Metric
              label="System criticality"
              value={fm.systemCriticalityTier}
              tone="text-gold"
              small
            />
            <Metric label="Control maturity" value={`${fm.controlMaturityPct.toFixed(0)}%`} />
            <Metric
              label="Open findings ratio"
              value={`${fm.openAuditFindingsRatio.toFixed(1)}x`}
              tone={findingsTone}
            />
            <Metric label="ISO 20000 score" value={`${fm.iso20000ComplianceScore.toFixed(0)}%`} />
            <Metric
              label="Mean time to remediate"
              value={`${Math.round(fm.meanTimeToRemediateDays)} days`}
            />
            <Metric
              label="Pre-deployment coverage"
              value={`${Math.round(d.preDeploymentCoveragePct)}%`}
            />
          </div>
          <div className="mt-3">
            <SourceBadges refs={fm.sourceRefs} sources={sources} />
          </div>
        </Module>

        {/* 3 Remediation roadmap */}
        <Module
          index={2}
          title="Remediation roadmap"
          code="M-03"
          description="How many findings are planned for fixing each year, split across control, audit, and access workstreams."
          className="xl:col-span-7"
        >
          <StackedBars
            rows={roadmap.map((r) => ({
              label: String(r["period"]),
              values: SERIES.map((k) => Number(r[k.key]) || 0),
            }))}
            unit="findings"
          />
        </Module>

        {/* 2 Evidence flow */}
        <Module
          index={3}
          title="Evidence flow and remediation speed"
          code="M-02"
          description="Highlights the time needed to gather evidence, retain logs, and close findings, alongside the modeled exposure that remains open."
          className="xl:col-span-6"
        >
          <HBars
            max={365}
            unit="days"
            rows={[
              { k: "Evidence collection", v: ef.evidenceCollectionDays, c: "bg-chart-2", note: "Time to gather the evidence an auditor needs." },
              { k: "Log retention", v: ef.logRetentionDays, c: "bg-chart-1", note: "How long system logs are kept for review." },
              { k: "Finding closure", v: ef.findingClosureDays, c: "bg-chart-3", note: "Time to fix and close a finding." },
            ]}
          />
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Metric label="Evidence to closure" value={`${Math.round(evidenceCycleDays)} days`} />
            <Metric
              label="Open risk exposure"
              value={`AED ${Math.round(ef.openRiskExposureAEDMillions)}M`}
              tone="text-gold"
            />
          </div>
          <div className="mt-5 flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Audit tooling maturity:{" "}
              <span className="text-foreground">{ef.auditToolingMaturity}</span>
            </span>
            <SourceBadges refs={ef.sourceRefs} sources={sources} />
          </div>
        </Module>

        {/* 4 Industry framework coverage */}
        <Module
          index={4}
          title="Framework coverage"
          code="M-04"
          description="Summarizes the dossier’s estimated alignment with relevant standards and the regulator or ecosystem associated with each framework."
          className="xl:col-span-6"
        >
          <HBars
            max={100}
            unit="%"
            rows={regulatoryCoverage.map((c) => ({
              k: c.framework,
              v: c.coveragePct,
              c: "bg-chart-1",
              note: `${c.regulator} · ${c.ecosystemPartner}`,
            }))}
          />
          <div className="mt-6 grid grid-cols-2 gap-3">
            <Metric
              label="Average coverage"
              value={
                regulatoryCoverage.length
                  ? `${Math.round(regulatoryCoverage.reduce((a, c) => a + c.coveragePct, 0) / regulatoryCoverage.length)}%`
                  : "—"
              }
            />
            <Metric label="Frameworks checked" value={String(regulatoryCoverage.length)} />
          </div>
        </Module>

        {/* 5 commercial audit workstream routing */}
        <Module
          index={5}
          title="Audit focus"
          code="M-05"
          description="Maps observed signals to recommended audit services, explains why each workstream is relevant, and shows its estimated exposure and confidence."
          className="xl:col-span-12"
        >
          {/* Phones: one card per workstream */}
          <ul className="space-y-3 md:hidden">
            {auditWorkstreamRouting.map((r, i) => (
              <li key={i} className="rounded-2xl border border-border p-4">
                <div className="text-[12px] text-gold">{r.pillar}</div>
                <div className="mt-1 text-[15px] font-medium leading-snug">{r.recommendedService}</div>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">{r.triggerSignal}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-3 text-[12px] text-muted-foreground">
                  <span>
                    Exposure <span className="num font-medium text-foreground">{r.estimatedRiskExposureAED}</span>
                  </span>
                  <span>
                    Confidence{" "}
                    <span
                      className={`num font-medium ${r.confidenceScore >= 75 ? "text-emerald" : r.confidenceScore >= 55 ? "text-amber" : "text-foreground"}`}
                    >
                      {r.confidenceScore}%
                    </span>
                  </span>
                  <span className="ml-auto">
                    <SourceBadges refs={r.sourceRefs} sources={sources} />
                  </span>
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[12px] text-muted-foreground">
                  <th className="pb-2 font-normal">Audit workstream / service</th>
                  <th className="pb-2 font-normal">Trigger</th>
                  <th className="pb-2 text-right font-normal">Risk exposure</th>
                  <th className="pb-2 pl-3 text-right font-normal">Conf.</th>
                </tr>
              </thead>
              <tbody>
                {auditWorkstreamRouting.map((r, i) => (
                  <tr key={i} className="border-t border-border align-top">
                    <td className="py-4 pr-5">
                      <div className="text-[12px] text-gold">{r.pillar}</div>
                      <div className="mt-1 text-sm">{r.recommendedService}</div>
                    </td>
                    <td className="py-4 pr-5 text-sm leading-relaxed text-muted-foreground">
                      {r.triggerSignal} <SourceBadges refs={r.sourceRefs} sources={sources} />
                    </td>
                    <td className="num py-4 text-right text-sm whitespace-nowrap">
                      {r.estimatedRiskExposureAED}
                    </td>
                    <td className="py-4 pl-5 text-right">
                      <span
                        className={`num text-xs ${r.confidenceScore >= 75 ? "text-emerald" : r.confidenceScore >= 55 ? "text-amber" : "text-muted-foreground"}`}
                      >
                        {r.confidenceScore}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Module>

        {/* 6 Governance radar */}
        <Module
          index={6}
          title="Risk radar"
          code="M-06"
          description="Prioritized security, fraud, governance, and continuity signals to validate with company stakeholders before treating them as confirmed findings."
          className="xl:col-span-12"
        >
          <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {governanceRiskRadar.map((c, i) => (
              <li
                key={i}
                className="flex gap-3 rounded-2xl border border-border p-4 transition-colors hover:bg-secondary/50 sm:min-h-32 sm:p-5"
              >
                {c.severity === "CRITICAL" ? (
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-crimson" />
                ) : (
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-muted-foreground">{c.category}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${SEVERITY_STYLE[c.severity]}`}
                    >
                      {c.severity.toLowerCase()}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed">{c.finding}</p>
                  {c.sourceUrl && (
                    <a
                      href={c.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 flex items-start gap-1.5 text-[11px] leading-snug text-muted-foreground hover:text-gold"
                    >
                      <ExternalLink className="mt-px size-3 shrink-0" />
                      <span>
                        {c.sourceTitle} <span className="whitespace-nowrap">· {PROVIDER_LABEL[c.searchProvider]}</span>
                      </span>
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </Module>
      </div>

      {/* Sources */}
      <motion.section {...reveal(7)} className="panel p-5 sm:p-6 md:p-8">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold">Source ledger</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
              Trace cited claims and recommendations back to their originating references. Select
              any source to inspect it.
            </p>
          </div>
          <span className="eyebrow shrink-0 !text-[10px]">{sources.length} references</span>
        </div>
        <ol className="grid gap-x-8 gap-y-3 md:grid-cols-2">
          {sources.map((s, i) => (
            <li key={s.url + i} className="flex items-center gap-2 text-xs">
              <SourceBadge index={i} source={s} />
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="line-clamp-1 text-muted-foreground hover:text-foreground"
              >
                {s.title}
              </a>
            </li>
          ))}
        </ol>
      </motion.section>
    </div>
  );
}

const SERIES = [
  { key: "Pre-Development Control", label: "Pre-development control", dot: "bg-chart-1" },
  { key: "Post-Development Audit", label: "Post-development audit", dot: "bg-chart-2" },
  { key: "Fraud & Access Hardening", label: "Fraud & access hardening", dot: "bg-chart-3" },
] as const;

/** Interactive stacked columns: hover a year for its breakdown, click a legend item to hide a series. */
function StackedBars({ rows, unit }: { rows: { label: string; values: number[] }[]; unit: string }) {
  const [hidden, setHidden] = useState<boolean[]>(SERIES.map(() => false));
  const [hover, setHover] = useState<number | null>(null);
  const totals: number[] = rows.map((r) => r.values.reduce((t, v, i) => t + (hidden[i] ? 0 : v), 0));
  const tot = (i: number) => totals[i] ?? 0;
  const raw = Math.max(1, ...totals);
  const step = raw <= 10 ? 2 : raw <= 25 ? 5 : raw <= 60 ? 10 : 25;
  const top = Math.ceil(raw / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2">
        {SERIES.map((s, i) => (
          <button
            key={s.key}
            onClick={() => setHidden((h) => h.map((x, j) => (j === i ? !x : x)))}
            aria-pressed={!hidden[i]}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12px] transition-all ${
              hidden[i] ? "border-border text-muted-foreground/60 line-through" : "border-border bg-card text-foreground hover:bg-secondary"
            }`}
          >
            <span className={`size-2 rounded-full ${s.dot} ${hidden[i] ? "opacity-30" : ""}`} />
            {s.label}
          </button>
        ))}
      </div>
      <div className="relative flex h-64 gap-3 pl-8">
        <div className="pointer-events-none absolute inset-0 left-8">
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-dashed border-border" style={{ bottom: `${(t / top) * 100}%` }}>
              <span className="num absolute -left-8 -top-2 w-6 text-right text-[11px] text-muted-foreground">{t}</span>
            </div>
          ))}
        </div>
        {rows.map((r, ri) => (
          <div
            key={r.label}
            className="relative flex h-full flex-1 cursor-default flex-col items-center justify-end"
            onMouseEnter={() => setHover(ri)}
            onMouseLeave={() => setHover(null)}
          >
            <div className={`absolute inset-x-1 inset-y-0 rounded-xl transition-colors ${hover === ri ? "bg-secondary/70" : ""}`} />
            <motion.div
              initial={{ height: 0 }}
              whileInView={{ height: `${(tot(ri) / top) * 100}%` }}
              animate={{ height: `${(tot(ri) / top) * 100}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: ri * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`relative flex w-full max-w-[56px] flex-col-reverse gap-[2px] overflow-hidden rounded-t-[8px] transition-opacity ${hover !== null && hover !== ri ? "opacity-45" : ""}`}
            >
              {r.values.map((v, i) =>
                hidden[i] || v === 0 ? null : (
                  <div key={i} className={SERIES[i]?.dot} style={{ flex: v }} />
                ),
              )}
            </motion.div>
            <AnimatePresence>
              {hover === ri && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute z-20 w-52 rounded-2xl border border-border bg-card p-3.5 text-left shadow-[0_18px_40px_-18px_rgb(23_24_27/35%)]"
                  style={{ bottom: `calc(${(tot(ri) / top) * 100}% + 10px)` }}
                >
                  <div className="text-[12px] text-muted-foreground">{r.label}</div>
                  <div className="num mt-0.5 text-lg">
                    {tot(ri)} <span className="text-[12px] text-muted-foreground">{unit}</span>
                  </div>
                  <div className="mt-2 space-y-1">
                    {SERIES.map((s, i) =>
                      hidden[i] ? null : (
                        <div key={s.key} className="flex items-center justify-between gap-2 text-[12px]">
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <span className={`size-2 rounded-full ${s.dot}`} />
                            {s.label}
                          </span>
                          <span className="num">{r.values[i]}</span>
                        </div>
                      ),
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-3 pl-8">
        {rows.map((r) => (
          <div key={r.label} className="num flex-1 text-center text-[12px] text-muted-foreground">
            {r.label}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Horizontal meters with a hover card explaining each value. */
function HBars({
  rows,
  max,
  unit,
}: {
  rows: { k: string; v: number; c: string; note?: string }[];
  max: number;
  unit: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const fmt = (v: number) => (unit === "%" ? `${Math.round(v)}%` : `${Math.round(v)} ${unit}`);
  return (
    <ul className="space-y-1">
      {rows.map((r, i) => (
        <li
          key={r.k}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(null)}
          className={`relative rounded-2xl px-3 py-3 transition-colors ${hover === i ? "bg-secondary/70" : ""}`}
        >
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <span className="truncate">{r.k}</span>
            <span className="num shrink-0 text-[13px]">{fmt(r.v)}</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary">
            <motion.div
              initial={{ width: 0 }}
              whileInView={{ width: `${Math.min(100, (r.v / max) * 100)}%` }}
              animate={{ width: `${Math.min(100, (r.v / max) * 100)}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`h-full rounded-full ${r.c}`}
            />
          </div>
          <AnimatePresence>
            {hover === i && r.note && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.18 }}
                className="overflow-hidden text-[12px] text-muted-foreground"
              >
                <div className="pt-2">{r.note}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      ))}
    </ul>
  );
}

export function DossierSkeleton({ stage }: { stage: number }) {
  const stages = [
    "Research Agent · retrieving sources",
    "Search Agent · fallback enrichment",
    "Orchestration core · synthesizing audit dossier",
    "Citing & saving",
  ];
  return (
    <div className="space-y-4">
      <div className="panel p-5">
        <div className="flex flex-wrap gap-4">
          {stages.map((s, i) => (
            <div
              key={s}
              className={`flex items-center gap-2 text-xs ${i < stage ? "text-emerald" : i === stage ? "text-gold" : "text-muted-foreground"}`}
            >
              <span
                className={`size-1.5 rounded-full ${i < stage ? "bg-emerald" : i === stage ? "bg-gold animate-pulse-dot" : "bg-hairline-strong"}`}
              />
              <span className="num">{s}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 h-7 w-2/3 animate-pulse rounded bg-muted" />
        <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-muted" />
        <div className="mt-5 space-y-2">
          <div className="h-3 w-full animate-pulse rounded bg-muted" />
          <div className="h-3 w-5/6 animate-pulse rounded bg-muted" />
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-12">
        {[5, 7, 5, 7].map((span, i) => (
          <div
            key={i}
            className={`panel h-56 p-4 ${span === 5 ? "lg:col-span-5" : "lg:col-span-7"}`}
          >
            <div className="h-4 w-40 animate-pulse rounded bg-muted" />
            <div className="mt-4 grid grid-cols-3 gap-2">
              {Array.from({ length: 6 }).map((_, k) => (
                <div
                  key={k}
                  className="h-14 animate-pulse rounded bg-muted/70"
                  style={{ animationDelay: `${k * 80}ms` }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
