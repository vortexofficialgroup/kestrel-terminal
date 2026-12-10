import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, AudioLines, FileSearch, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Command Center — Kestrel Terminal" },
      {
        name: "description",
        content:
          "Commercial pre-audit intelligence for B2B SaaS, financial technology, telecom and cloud companies.",
      },
      { property: "og:title", content: "Command Center — Kestrel Terminal" },
      {
        property: "og:description",
        content:
          "From 4–6 hours of manual audit scoping per system review to a cited dossier in seconds.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommandCenter,
});

const STEPS = [
  {
    icon: FileSearch,
    n: "01",
    title: "Type a company",
    body: "Name any B2B company or product: a payments API, a telecom platform, a SaaS tool.",
  },
  {
    icon: Sparkles,
    n: "02",
    title: "Kestrel researches",
    body: "It reads regulators, security standards, news and the company's own pages, then organises what matters.",
  },
  {
    icon: AudioLines,
    n: "03",
    title: "Walk in prepared",
    body: "Six audit modules, a source on every finding, and a 30-second spoken brief for the audit lead.",
  },
];

const TRUST = [
  { icon: ShieldCheck, t: "Every finding cited" },
  { icon: Lock, t: "Private by default" },
  { icon: AudioLines, t: "Voice brief included" },
];

const FRAMEWORKS = ["SOC 2", "ISO/IEC 27001", "PCI DSS", "ISO/IEC 20000"];

const ease = [0.22, 1, 0.36, 1] as const;

function CommandCenter() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 lg:px-8">
      {/* Hero */}
      <section className="grid items-center gap-14 pb-16 pt-14 lg:grid-cols-[1.05fr_1fr] lg:pb-24 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease }}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs text-muted-foreground shadow-[0_1px_2px_rgb(23_24_27/5%)]">
            <span className="size-1.5 rounded-full bg-gold" />
            Pre-audit intelligence for IT auditors
          </span>
          <h1 className="font-display mt-7 text-[52px] leading-[1.02] text-foreground md:text-[76px]">
            Every IT audit,
            <br />
            <span className="italic text-gold">researched</span> in ten seconds.
          </h1>
          <p className="mt-7 max-w-[30rem] text-[17px] leading-relaxed text-muted-foreground">
            Type a company name. Kestrel maps its likely control gaps and risks, with a source
            behind every finding, before the audit begins.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Button asChild variant="gold" size="lg">
              <Link to="/sandbox">
                Open Audit Sandbox <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="terminal" size="lg">
              <Link to="/roi-model">See the impact</Link>
            </Button>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
            {TRUST.map((t) => (
              <span key={t.t} className="flex items-center gap-2 text-[13px] text-muted-foreground">
                <t.icon className="size-4 text-gold" /> {t.t}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.15, ease }}
          className="relative"
        >
          <HeroPreview />
        </motion.div>
      </section>

      {/* Frameworks */}
      <section className="mb-20 border-y border-border py-7 lg:mb-28">
        <div className="flex flex-col items-center justify-between gap-5 md:flex-row">
          <div className="text-[13px] text-muted-foreground">Findings are mapped to the frameworks auditors already use</div>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
            {FRAMEWORKS.map((f) => (
              <span key={f} className="text-[15px] font-medium tracking-[-0.01em] text-foreground/70">
                {f}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Proof band */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease }}
        className="overflow-hidden rounded-[28px] bg-foreground px-8 py-12 text-background md:px-14 md:py-16"
      >
        <div className="grid gap-12 md:grid-cols-[1.2fr_1fr_1fr] md:items-end">
          <div>
            <div className="text-[13px] text-background/55">The problem</div>
            <h2 className="font-display mt-3 text-4xl leading-[1.08] md:text-[44px]">
              Auditors start every engagement with a blank page.
            </h2>
          </div>
          <div>
            <div className="font-display text-6xl leading-none text-background">4–6 hours</div>
            <div className="mt-3 text-sm leading-relaxed text-background/60">
              of manual research before each system review today
            </div>
          </div>
          <div>
            <div className="font-display text-6xl leading-none text-[#d9b46a]">10 seconds</div>
            <div className="mt-3 text-sm leading-relaxed text-background/60">
              to a first-pass dossier with sources, using Kestrel
            </div>
          </div>
        </div>
      </motion.section>

      {/* How it works */}
      <section className="py-24 lg:py-32">
        <div className="max-w-xl">
          <div className="text-[13px] text-gold">How it works</div>
          <h2 className="font-display mt-3 text-4xl leading-[1.08] md:text-5xl">
            From a name to a dossier, in three steps.
          </h2>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.1, ease }}
              className="panel glow-hover p-8"
            >
              <div className="flex items-center justify-between">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-secondary">
                  <s.icon className="size-5 text-gold" />
                </span>
                <span className="text-xs font-medium text-muted-foreground">Step {Number(s.n)}</span>
              </div>
              <h3 className="mt-8 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Closing call to action */}
      <section className="pb-24">
        <div className="panel flex flex-col items-start justify-between gap-8 p-10 md:flex-row md:items-center md:p-14">
          <div className="max-w-lg">
            <h2 className="font-display text-4xl leading-[1.08] md:text-[44px]">
              See it on a sample company.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Three fictional companies are ready to explore: a payments firm, a telecom operator
              and a SaaS platform.
            </p>
          </div>
          <Button asChild variant="gold" size="lg">
            <Link to="/sandbox">
              Explore the sandbox <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}

const PREVIEW_BARS = [
  { y: "2026", a: 9, b: 6, c: 3 },
  { y: "2027", a: 6, b: 5, c: 3 },
  { y: "2028", a: 3, b: 3, c: 2 },
  { y: "2029", a: 2, b: 1, c: 1 },
];

/** A live-looking dossier card for the hero, drawn in code (sample data). */
function HeroPreview() {
  const max = 18;
  return (
    <div className="relative">
      <div className="rounded-[28px] border border-border bg-card p-7 shadow-[0_2px_4px_rgb(23_24_27/4%),0_40px_80px_-40px_rgb(23_24_27/35%)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-muted-foreground">Pre-audit dossier · sample</div>
            <div className="mt-1.5 text-xl font-semibold">FablePay</div>
            <div className="text-[13px] text-muted-foreground">B2B payments · UAE</div>
          </div>
          <span className="rounded-full bg-[#a8701b]/10 px-3 py-1 text-xs font-medium text-amber">
            Moderate watch
          </span>
        </div>

        <div className="mt-7 grid grid-cols-3 gap-3">
          {[
            { k: "Control maturity", v: "72%" },
            { k: "Coverage", v: "68%" },
            { k: "Time to fix", v: "31 days" },
          ].map((m) => (
            <div key={m.k} className="rounded-2xl bg-secondary/70 px-4 py-3.5">
              <div className="text-[11px] text-muted-foreground">{m.k}</div>
              <div className="num mt-1 text-lg">{m.v}</div>
            </div>
          ))}
        </div>

        <div className="mt-7">
          <div className="flex items-baseline justify-between">
            <div className="text-[13px] font-medium">Findings to fix, by year</div>
            <div className="flex gap-3 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-1" />Controls</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-2" />Audit</span>
              <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-chart-3" />Access</span>
            </div>
          </div>
          <div className="mt-4 flex h-36 items-end gap-5 border-b border-border px-2">
            {PREVIEW_BARS.map((b, i) => (
              <div key={b.y} className="flex h-full flex-1 flex-col items-center justify-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${((b.a + b.b + b.c) / max) * 100}%` }}
                  transition={{ duration: 0.9, delay: 0.5 + i * 0.1, ease }}
                  className="flex w-full max-w-[44px] flex-col-reverse gap-[2px] overflow-hidden rounded-t-[6px]"
                >
                  <div className="bg-chart-1" style={{ flex: b.a }} />
                  <div className="bg-chart-2" style={{ flex: b.b }} />
                  <div className="bg-chart-3" style={{ flex: b.c }} />
                </motion.div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex gap-5 px-2 text-muted-foreground">
            {PREVIEW_BARS.map((b) => (
              <div key={b.y} className="num flex-1 text-center text-[11px] text-muted-foreground">
                {b.y}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-border px-4 py-3.5">
          <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-crimson" /> Critical · Fraud & internal control
          </div>
          <div className="mt-1 text-[13px] leading-snug">
            One role can both change and approve payment settings.
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 1.1, ease }}
        className="absolute -bottom-6 -left-4 hidden items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-[0_20px_40px_-24px_rgb(23_24_27/40%)] sm:flex md:-left-8"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-foreground text-background">
          <AudioLines className="size-4" />
        </span>
        <div>
          <div className="text-[13px] font-medium">30-second brief</div>
          <div className="text-[11px] text-muted-foreground">Ready to play</div>
        </div>
      </motion.div>
    </div>
  );
}
