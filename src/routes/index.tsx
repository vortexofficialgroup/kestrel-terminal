import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { AudioLines, ChevronRight, FileCheck2, HardDrive, Play, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kestrel — Know the risks before the audit starts" },
      {
        name: "description",
        content:
          "Type a company name and get a pre-audit dossier in about ten seconds: control gaps, likely findings and the frameworks they touch, each with its source.",
      },
      { property: "og:title", content: "Kestrel — Know the risks before the audit starts" },
      {
        property: "og:description",
        content: "Pre-audit research for IT auditors, from a company name to a sourced dossier.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Overview,
});

const SAMPLES = [
  { slug: "fablepay-sample", name: "FablePay", sector: "Payments" },
  { slug: "cloudline-telecom-sample", name: "Cloudline Telecom", sector: "Telecom and cloud" },
  { slug: "northstar-workflow-sample", name: "Northstar Workflow", sector: "Business software" },
];

const PARTS = [
  { t: "Control posture", d: "How mature the company's controls look, and how critical the system under review is." },
  { t: "Remediation roadmap", d: "How many findings are likely to need fixing each year, by workstream." },
  { t: "Evidence flow", d: "How long evidence, logs and finding closure take, and the exposure still open." },
  { t: "Framework coverage", d: "How the company lines up with each framework that applies to it." },
  { t: "Audit focus", d: "Which audit to run first, the signal behind it, and how confident Kestrel is." },
  { t: "Risk radar", d: "The main risks, ranked from critical to low, each linked to its source." },
];

const FRAMEWORKS = ["SOC 2", "ISO/IEC 27001", "PCI DSS", "ISO/IEC 20000"];

const PRINCIPLES = [
  {
    icon: FileCheck2,
    t: "A source on every finding",
    d: "Each line links to the page it came from, so the auditor can check it before relying on it.",
  },
  {
    icon: HardDrive,
    t: "Saved in your browser",
    d: "Dossiers you generate are kept on your own device, not in a Kestrel database.",
  },
  {
    icon: AudioLines,
    t: "A 30-second spoken brief",
    d: "The audit lead can hear the three priorities on the way to the client.",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;

function Overview() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = q.trim();
    void navigate({ to: "/sandbox", search: v ? { focus: "search", q: v } : { focus: "search" } });
  };

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-[1200px] px-5 pt-10 sm:pt-14 lg:px-8 lg:pt-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:gap-16">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="text-[42px] font-semibold leading-[1.02] tracking-[-0.045em] text-foreground sm:text-[60px] lg:text-[72px]"
          >
            Know the risks before the audit starts.
          </motion.h1>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease }}
            className="lg:pb-2"
          >
            <p className="max-w-[34rem] text-[16px] leading-[1.6] text-muted-foreground sm:text-[17px]">
              Type a company name. In about ten seconds Kestrel builds a pre-audit dossier: control
              gaps, likely findings and the frameworks they touch, each with its source.
            </p>
            <form
              onSubmit={submit}
              className="mt-6 flex flex-col gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-[0_1px_2px_rgb(17_20_18/5%),0_12px_32px_-20px_rgb(17_20_18/25%)] focus-within:border-hairline-strong sm:flex-row sm:items-center sm:gap-2"
            >
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <Search className="ml-3 size-4 shrink-0 text-muted-foreground" />
                <label htmlFor="hero-search" className="sr-only">
                  Company name
                </label>
                <input
                  id="hero-search"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Company name"
                  enterKeyHint="search"
                  className="h-12 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground/80 sm:h-11 sm:text-[15px]"
                />
              </div>
              <Button type="submit" variant="gold" className="h-12 w-full rounded-xl px-5 text-[15px] sm:h-11 sm:w-auto sm:text-[14px]">
                Build dossier
              </Button>
            </form>
            {/* Phones: a plain list of samples */}
            <div className="mt-6 sm:hidden">
              <div className="text-[13px] text-muted-foreground">Or open a sample dossier</div>
              <ul className="mt-2 divide-y divide-border rounded-2xl border border-border bg-card">
                {SAMPLES.map((s) => (
                  <li key={s.slug}>
                    <Link
                      to="/sandbox"
                      search={{ entity: s.slug }}
                      className="flex items-center justify-between gap-3 px-4 py-3.5 active:bg-secondary"
                    >
                      <span className="min-w-0">
                        <span className="block text-[15px] font-medium">{s.name}</span>
                        <span className="block text-[13px] text-muted-foreground">{s.sector}</span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            {/* Tablet and laptop: chips */}
            <div className="mt-4 hidden flex-wrap items-center gap-2 text-[13px] text-muted-foreground sm:flex">
              <span className="mr-1">Or open a sample:</span>
              {SAMPLES.map((s) => (
                <Link
                  key={s.slug}
                  to="/sandbox"
                  search={{ entity: s.slug }}
                  className="rounded-full border border-border bg-card px-3 py-1 text-foreground transition-colors hover:border-hairline-strong hover:bg-secondary"
                >
                  {s.name}
                </Link>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease }}
          className="relative z-10 mt-10 sm:mt-12 lg:mt-16"
        >
          <ProductFrame />
        </motion.div>
      </section>

      {/* Time band (the frame overlaps its top) */}
      <section className="-mt-28 bg-primary pb-16 pt-40 text-primary-foreground sm:-mt-40 sm:pb-20 sm:pt-56 lg:-mt-56 lg:pb-24 lg:pt-[19rem]">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-5 lg:grid-cols-[1fr_1.25fr] lg:gap-12 lg:items-center lg:px-8">
          <div>
            <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.035em] sm:text-[34px] md:text-[42px]">
              The research before an audit takes hours. Kestrel does the first pass in seconds.
            </h2>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/65">
              Auditors still gather public information by hand before every system review. Kestrel
              gives them a sourced first draft to check and build on.
            </p>
          </div>
          <TimeCompare />
        </div>
      </section>

      {/* Dossier contents */}
      <section className="mx-auto max-w-[1200px] px-5 py-16 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <h2 className="text-[28px] font-semibold leading-[1.12] tracking-[-0.035em] sm:text-[32px] md:text-[38px]">
              Every dossier has the same six parts.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">
              The same structure for every company makes reviews quick to compare. Findings are
              mapped to the frameworks auditors already use.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {FRAMEWORKS.map((f) => (
                <span
                  key={f}
                  className="rounded-full bg-secondary px-3 py-1 text-[13px] font-medium text-foreground/80"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
          <ol className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
            {PARTS.map((p, i) => (
              <li key={p.t} className="flex gap-4 border-t border-border py-5 sm:py-6">
                <span className="num mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/[0.07] text-[13px] font-semibold text-primary">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[16px] font-semibold tracking-[-0.015em]">{p.t}</h3>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-muted-foreground">{p.d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-12 grid gap-6 rounded-3xl bg-secondary p-6 sm:mt-16 sm:gap-8 sm:p-8 md:grid-cols-3 md:p-10">
          {PRINCIPLES.map((p) => (
            <div key={p.t} className="flex gap-4 md:block">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary shadow-[0_1px_2px_rgb(17_20_18/6%)]">
                <p.icon className="size-[18px]" />
              </span>
              <div>
                <h3 className="text-[16px] font-semibold tracking-[-0.015em] md:mt-4">{p.t}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground md:mt-1.5">{p.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Closing */}
      <section className="mx-auto max-w-[1200px] px-5 pb-16 sm:pb-20 lg:px-8 lg:pb-24">
        <div className="flex flex-col gap-7 rounded-3xl border border-border p-6 sm:p-8 md:flex-row md:items-center md:justify-between md:p-12">
          <div className="max-w-xl">
            <h2 className="text-[26px] font-semibold leading-[1.15] tracking-[-0.035em] sm:text-[30px] md:text-[36px]">
              See a full dossier, then put a number on it.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Three fictional companies are ready to open. The Impact Model turns a dossier into
              hours and money for your own team.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:flex sm:flex-wrap">
            <Button asChild variant="gold" size="lg">
              <Link to="/sandbox">Open the sandbox</Link>
            </Button>
            <Button asChild variant="terminal" size="lg">
              <Link to="/roi-model">Estimate the value</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------- */

function TimeCompare() {
  const rows = [
    { label: "Manual desk research", value: "4–6 hours", w: 100, tone: "bg-white/85" },
    { label: "Kestrel first draft", value: "About 10 seconds", w: 1.2, tone: "bg-[#d9a94a]" },
  ];
  return (
    <div className="rounded-3xl bg-white/[0.06] p-7 ring-1 ring-white/10 md:p-9">
      <div className="text-[14px] font-medium text-white/80">Time to a first view of one system</div>
      <div className="mt-7 space-y-7">
        {rows.map((r, i) => (
          <div key={r.label}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[14px] text-white/70">{r.label}</span>
              <span className="num whitespace-nowrap text-[19px] font-semibold tracking-[-0.02em] text-white sm:text-[22px]">{r.value}</span>
            </div>
            <div className="mt-3 h-3 rounded-full bg-white/10">
              <motion.div
                className={`h-full rounded-full ${r.tone}`}
                style={{ minWidth: 10 }}
                initial={{ width: 0 }}
                whileInView={{ width: `${r.w}%` }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, delay: i * 0.15, ease }}
              />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-7 text-[12px] leading-relaxed text-white/50">
        The manual figure is Kestrel's estimate for one system review. Generated findings still need
        the auditor's review.
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- */

const ROADMAP = [
  { y: "2026", n: 18, c: "bg-chart-1", w: "Pre-development control" },
  { y: "2027", n: 12, c: "bg-chart-2", w: "Post-development audit" },
  { y: "2028", n: 7, c: "bg-chart-3", w: "Fraud and access hardening" },
  { y: "2029", n: 3, c: "bg-chart-1", w: "Pre-development control" },
];

const RADAR = [
  { sev: "Critical", tone: "bg-crimson/10 text-crimson", t: "One role can change payment settings and approve the same change.", src: 2 },
  { sev: "Watch", tone: "bg-amber/10 text-amber", t: "API tests don't consistently show replay protection for settlement requests.", src: 1 },
  { sev: "Watch", tone: "bg-amber/10 text-amber", t: "The recovery plan hasn't been exercised against a payment-queue outage.", src: 1 },
];

/** The product, drawn from the FablePay sample dossier. */
function ProductFrame() {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <div className="overflow-hidden rounded-[22px] border border-border bg-card shadow-[0_2px_4px_rgb(17_20_18/4%),0_50px_100px_-50px_rgb(17_20_18/45%)]">
      {/* window bar (desktop and tablet) */}
      <div className="hidden items-center gap-3 border-b border-border bg-secondary/60 px-4 py-3 sm:flex">
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
          <span className="size-2.5 rounded-full bg-foreground/15" />
        </div>
        <div className="mx-auto min-w-0 truncate whitespace-nowrap rounded-lg bg-card px-4 py-1 text-[12px] text-muted-foreground ring-1 ring-border">
          kestrel-terminal.vercel.app/sandbox
        </div>
        <div className="hidden w-[42px] sm:block" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
        {/* left: header, metrics, brief */}
        <div className="border-b border-border p-5 sm:p-6 md:p-8 lg:border-b-0 lg:border-r">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-amber/10 px-2.5 py-0.5 text-[12px] font-medium text-amber">
              Moderate watch
            </span>
            <span className="text-[12px] text-muted-foreground">Sample dossier, fictional company</span>
          </div>
          <div className="mt-3 text-[24px] font-semibold tracking-[-0.035em] sm:text-[28px]">FablePay</div>
          <div className="text-[14px] text-muted-foreground">B2B payments and financial technology</div>

          <dl className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-6 sm:gap-3">
            {[
              { k: "Control maturity", v: "72%" },
              { k: "Pre-deployment coverage", v: "68%" },
              { k: "Mean time to fix", v: "31 days" },
              { k: "Open risk exposure", v: "AED 8.6M" },
            ].map((m) => (
              <div key={m.k} className="rounded-xl bg-secondary px-3.5 py-3 sm:px-4">
                <dt className="text-[12px] text-muted-foreground">{m.k}</dt>
                <dd className="num mt-0.5 text-[18px] font-semibold tracking-[-0.02em] sm:text-[20px]">{m.v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5 rounded-xl border border-border px-4 py-3.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[12px] text-muted-foreground">Start the audit with</span>
              <span className="num text-[12px] font-medium text-primary">82% confidence</span>
            </div>
            <div className="mt-1 text-[14px] font-medium leading-snug">
              Settlement API threat model and replay-protection review
            </div>
          </div>

          <div className="mt-3 hidden items-center gap-3 rounded-xl border border-border px-3 py-2.5 sm:flex">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Play className="ml-0.5 size-3.5 fill-current" />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-medium">30-second brief</div>
              <div className="truncate text-[12px] text-muted-foreground">
                Three control priorities stand out…
              </div>
            </div>
            <div className="ml-auto hidden items-center gap-[3px] sm:flex" aria-hidden="true">
              {[6, 12, 8, 16, 10, 18, 9, 14, 7, 12, 5].map((h, i) => (
                <span key={i} className="w-[3px] rounded-full bg-primary/25" style={{ height: h }} />
              ))}
            </div>
          </div>
        </div>

        {/* right: chart and radar */}
        <div className="p-5 sm:p-6 md:p-8">
          <div className="flex items-baseline justify-between gap-3">
            <div className="text-[14px] font-semibold tracking-[-0.01em]">Findings to fix, by year</div>
            <div className="truncate text-[12px] text-muted-foreground">
              {hover === null ? "40 in total" : `${ROADMAP[hover]!.w}`}
            </div>
          </div>
          <div className="mt-4 flex h-[112px] items-end gap-3 border-b border-border sm:h-[132px] sm:gap-4" onMouseLeave={() => setHover(null)}>
            {ROADMAP.map((r, i) => (
              <div
                key={r.y}
                className="flex h-full flex-1 cursor-default flex-col items-center justify-end"
                onMouseEnter={() => setHover(i)}
                onClick={() => setHover((h) => (h === i ? null : i))}
              >
                <span
                  className={`num mb-1 text-[12px] font-medium transition-opacity ${
                    hover === null || hover === i ? "opacity-100" : "opacity-30"
                  }`}
                >
                  {r.n}
                </span>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${(r.n / 18) * 80}%` }}
                  transition={{ duration: 0.9, delay: 0.6 + i * 0.08, ease }}
                  className={`w-full max-w-[52px] rounded-t-[6px] ${r.c} transition-opacity ${
                    hover === null || hover === i ? "opacity-100" : "opacity-30"
                  }`}
                />
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-3 sm:gap-4">
            {ROADMAP.map((r) => (
              <div key={r.y} className="num flex-1 text-center text-[12px] text-muted-foreground">
                {r.y}
              </div>
            ))}
          </div>

          <div className="mt-6 hidden text-[14px] font-semibold tracking-[-0.01em] sm:block">Risk radar</div>
          <ul className="mt-3 hidden divide-y divide-border rounded-xl border border-border sm:block">
            {RADAR.map((r) => (
              <li key={r.t} className="flex items-start gap-3 px-3.5 py-3">
                <span className={`mt-px shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium ${r.tone}`}>
                  {r.sev}
                </span>
                <span className="flex-1 text-[13px] leading-snug">{r.t}</span>
                <span className="hidden shrink-0 rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground sm:inline">
                  Source {r.src}
                </span>
              </li>
            ))}
          </ul>
          <Link
            to="/sandbox"
            search={{ entity: "fablepay-sample" }}
            className="mt-5 flex h-11 items-center justify-center rounded-xl border border-border text-[14px] font-medium transition-colors hover:bg-secondary sm:hidden"
          >
            Open the full sample dossier
          </Link>
        </div>
      </div>
    </div>
  );
}
