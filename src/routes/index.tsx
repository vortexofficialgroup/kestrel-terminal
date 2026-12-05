import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Building2,
  Check,
  FileSpreadsheet,
  Fingerprint,
  Gauge,
  Globe2,
  Landmark,
  Layers,
  Lock,
  ScanLine,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  UploadCloud,
  Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/site-shell";
import { ControlPlane } from "@/components/site/agent-console";
import { AgentCard } from "@/components/site/agent-card";
import { AGENTS } from "@/lib/agents";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kestrel Terminal — Four financial agents for the close" },
      {
        name: "description",
        content:
          "Pre-audit UAE FTA invoices, catch ledger fraud, reconcile month-end close and enforce spend policy before money moves.",
      },
      { property: "og:title", content: "Kestrel Terminal — Four financial agents for the close" },
      {
        property: "og:description",
        content:
          "Four purpose-built agents for UAE tax pre-audit, forensic fraud detection, month-end close and spend control.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const STEPS = [
  {
    icon: UploadCloud,
    title: "Ingest",
    body: "Excel, CSV, bank PDFs and receipt images land in one workspace, with page and cell references kept.",
  },
  {
    icon: Layers,
    title: "Normalise",
    body: "Dates, currencies, vendors and accounts are cleaned, mapped and linked back to the original source.",
  },
  {
    icon: Workflow,
    title: "Run the agents",
    body: "Tax, forensic, reconciliation and policy checks execute on the full dataset — not a sample.",
  },
  {
    icon: FileSpreadsheet,
    title: "Prove and export",
    body: "Every decision stays traceable to its source and exports as a formula-intact .xlsx working paper.",
  },
];

const PRINCIPLES = [
  {
    icon: Landmark,
    title: "Public regulation, not opinion",
    body: "UAE VAT Executive Regulations and FTA tax decrees drive the pre-audit rules.",
  },
  {
    icon: Gauge,
    title: "Mathematics, not guesswork",
    body: "Double-entry matching, anomaly heuristics and statistical tests explain every flag.",
  },
  {
    icon: Lock,
    title: "Your rules, your control",
    body: "Spend control executes the buyer's own procurement and approval rules.",
  },
  {
    icon: ScanLine,
    title: "Evidence, not black boxes",
    body: "Each exception points to the document, page, cell or field that triggered it.",
  },
];

const AUDIENCES = [
  {
    icon: Landmark,
    title: "UAE & GCC tax teams",
    body: "SMEs, enterprises and accounting firms preparing VAT and e-invoice filings.",
    tags: ["TRN", "PINT AE", "14-day rule"],
  },
  {
    icon: Globe2,
    title: "US, UK & Middle East finance",
    body: "Controllers and internal audit teams scanning full ledgers for fraud signals.",
    tags: ["Duplicates", "Split bills", "Digit tests"],
  },
  {
    icon: ShoppingCart,
    title: "High-volume operators",
    body: "E-commerce, logistics and SaaS scale-ups closing across banks and gateways.",
    tags: ["Bank PDFs", "Gateways", "FX"],
  },
  {
    icon: Building2,
    title: "Mid-market & enterprise",
    body: "Custom builds that enforce procurement, budgets and approval chains pre-payout.",
    tags: ["Budgets", "Approvals", "Payouts"],
  },
];

function LandingPage() {
  return (
    <SiteShell>
      <section className="mx-auto w-full max-w-[1240px] px-3 pt-8 sm:px-5 sm:pt-12">
        <div className="grid items-center gap-8 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-mint/25 bg-mint/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-mint">
              <span className="size-1.5 animate-pulse-dot rounded-full bg-mint" />
              Four agents · One evidence model
            </div>

            <h1 className="display mt-6 max-w-2xl text-[2.9rem] font-semibold leading-[0.94] text-foreground sm:text-6xl xl:text-[4.6rem]">
              Catch it <span className="text-spectral animate-shimmer">before it clears.</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-6 text-muted-foreground sm:text-[15px]">
              Kestrel Terminal runs four purpose-built agents across UAE tax pre-audit, forensic
              fraud detection, month-end close and spend control — so exceptions are found while
              they are still fixable.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-2.5">
              <Button size="lg" asChild className="group gap-2">
                <Link to="/agents">
                  Meet the four agents
                  <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="gap-2">
                <Link to="/sandbox">
                  <Sparkles className="size-4" />
                  Open the live sandbox
                </Link>
              </Button>
            </div>

            <div className="mt-8 grid max-w-xl grid-cols-2 gap-x-5 gap-y-3 border-t border-white/8 pt-5 sm:grid-cols-4">
              {[
                { value: "15-digit", label: "TRN checks" },
                { value: "AED 10k", label: "invoice gate" },
                { value: "100k+", label: "rows per scan" },
                { value: ".xlsx", label: "formula-intact" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="num text-sm font-semibold text-foreground">{stat.value}</div>
                  <div className="mt-0.5 text-[9px] uppercase tracking-[0.1em] text-muted-foreground">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <ControlPlane className="lg:pl-2" />
        </div>
      </section>

      <section className="mx-auto mt-10 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="bento flex flex-wrap items-center justify-between gap-4 px-5 py-4">
          <span className="eyebrow">Built for</span>
          <div className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-muted-foreground">
            {[
              "UAE & GCC SMEs",
              "Accounting firms",
              "US · UK finance teams",
              "E-commerce & logistics",
              "SaaS scale-ups",
              "Enterprise custom builds",
            ].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <BadgeCheck className="size-3.5 text-mint" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      <section id="agents" className="mx-auto mt-16 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">The agent packages</div>
            <h2 className="display mt-2 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
              Four agents. One control plane.
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              Each agent runs a different control on the same evidence model. Start with the risk
              that costs you most, then add the rest.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild className="gap-1.5">
            <Link to="/agents">
              View all agents
              <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {AGENTS.map((agent) => (
            <AgentCard key={agent.slug} agent={agent} />
          ))}
        </div>
      </section>

      <section id="how-it-works" className="mx-auto mt-16 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="bento overflow-hidden p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow">How it works</div>
              <h2 className="display mt-2 max-w-xl text-3xl font-semibold leading-tight sm:text-4xl">
                From messy files to defensible output.
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-5 text-muted-foreground">
              The agents share one pipeline, so a finding in tax, fraud, close or policy points to
              the same source record.
            </p>
          </div>

          <div className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                className="relative rounded-2xl border border-white/8 bg-black/15 p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-10 place-items-center rounded-xl border border-mint/25 bg-mint/10 text-mint">
                    <step.icon className="size-4" />
                  </span>
                  <span className="num text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-sm font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="why-kestrel" className="mx-auto mt-16 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="grid gap-4 lg:grid-cols-12">
          <article className="bento spotlight relative overflow-hidden p-6 sm:p-8 lg:col-span-5">
            <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-[radial-gradient(circle,oklch(0.86_0.16_166/18%),transparent_68%)] blur-2xl" />
            <div className="eyebrow">Why Kestrel</div>
            <h2 className="display mt-2 text-3xl font-semibold leading-tight sm:text-4xl">
              Defensible by design.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              The agents do not invent compliance. They apply public regulation, accounting
              mathematics, statistical forensics and the buyer's own policy — and show their work.
            </p>
            <div className="mt-6 space-y-3">
              {PRINCIPLES.map((principle) => (
                <div key={principle.title} className="flex items-start gap-3">
                  <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-mint/20 bg-mint/10 text-mint">
                    <Check className="size-3.5" />
                  </span>
                  <div>
                    <div className="text-xs font-semibold">{principle.title}</div>
                    <div className="mt-0.5 text-[11px] leading-5 text-muted-foreground">
                      {principle.body}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </article>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            <div className="bento bento-interactive p-6">
              <span className="grid size-11 place-items-center rounded-2xl border border-mint/25 bg-mint/10 text-mint">
                <ShieldCheck className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">Pre-audit, not post-mortem</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                Find TRN, invoice-type, issuance and PINT AE gaps while the supplier can still
                reissue.
              </p>
            </div>
            <div className="bento bento-interactive p-6">
              <span className="grid size-11 place-items-center rounded-2xl border border-azure/25 bg-azure/10 text-azure">
                <Fingerprint className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">Full-ledger forensics</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                Duplicate bills, split thresholds and digit anomalies across every row, ranked by
                evidence.
              </p>
            </div>
            <div className="bento bento-interactive p-6">
              <span className="grid size-11 place-items-center rounded-2xl border border-iris/25 bg-iris/10 text-iris">
                <Layers className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">Close with the formulas intact</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                Reconcile bank, gateway and receipts, then export a workbook that keeps every
                formula and source link.
              </p>
            </div>
            <div className="bento bento-interactive p-6">
              <span className="grid size-11 place-items-center rounded-2xl border border-gold/25 bg-gold/10 text-gold">
                <Lock className="size-5" />
              </span>
              <h3 className="mt-4 text-base font-semibold">Policy before payout</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                Block out-of-policy spend and missing approvals before the payment run, not after.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">Where it fits</div>
            <h2 className="display mt-2 text-3xl font-semibold leading-tight sm:text-4xl">
              Built for your seat at the table.
            </h2>
          </div>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {AUDIENCES.map((audience) => (
            <article key={audience.title} className="bento bento-interactive p-5">
              <span className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-foreground">
                <audience.icon className="size-4" />
              </span>
              <h3 className="mt-4 text-sm font-semibold">{audience.title}</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{audience.body}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {audience.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/10 bg-white/[0.035] px-2 py-0.5 font-mono text-[9px] text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="bento spotlight relative overflow-hidden p-7 text-center sm:p-12">
          <div className="pointer-events-none absolute -left-24 -top-24 size-80 rounded-full bg-[radial-gradient(circle,oklch(0.74_0.18_296/18%),transparent_68%)] blur-2xl" />
          <div className="pointer-events-none absolute -bottom-28 -right-20 size-80 rounded-full bg-[radial-gradient(circle,oklch(0.86_0.16_166/16%),transparent_68%)] blur-2xl" />
          <div className="relative">
            <div className="eyebrow">Start now</div>
            <h2 className="display mx-auto mt-2 max-w-2xl text-3xl font-semibold leading-tight sm:text-5xl">
              Start with the books you already have.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Open the sandbox with sample scenarios or import your own workbook, bank statement or
              receipts. Every agent runs on the same workspace.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
              <Button size="lg" asChild className="group gap-2">
                <Link to="/sandbox">
                  Open the live sandbox
                  <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button variant="gold" size="lg" asChild className="gap-2">
                <Link to="/agents">Explore the agents</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
