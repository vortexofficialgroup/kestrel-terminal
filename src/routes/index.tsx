import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kestrel Terminal — UAE Regulatory & Open Finance Telemetry Engine" },
      {
        name: "description",
        content:
          "Ship CBUAE-Ready Financial & AI Infrastructure in the UAE—In Days, Not Quarters. Automated Open Finance (AlTareq / Nebras) integration telemetry, DIFC/ADGM regulatory mapping, and auditable AI governance.",
      },
      {
        property: "og:title",
        content: "Kestrel Terminal — UAE Regulatory & Open Finance Telemetry Engine",
      },
      {
        property: "og:description",
        content:
          "Plug-and-play UAE Financial Integration & Compliance Telemetry Layer for Zencloud Technologies partners.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CommandCenter,
});

const REGULATORY_BADGES = [
  "CBUAE Open Finance (Circular 3/2025 • AlTareq / Nebras)",
  "DIFC (DFSA) & ADGM (FSRA)",
  "UAE IA / NESA Data Sovereignty",
  "UAE Federal PDPL",
  "CBUAE AI & Algorithmic Governance",
] as const;

function CommandCenter() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-6 lg:py-12">
      {/* Hero */}
      <section className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="eyebrow flex items-center gap-2">
            <span className="relative flex size-1.5">
              <span className="absolute inset-0 rounded-full bg-gold" />
              <span className="absolute inset-0 rounded-full bg-gold blur-[4px] opacity-80" />
            </span>
            UAE REGULATORY & OPEN FINANCE TELEMETRY ENGINE • GITEX DUBAI EDITION
          </div>
          <h1 className="mt-4 text-4xl font-semibold leading-[1.05] md:text-6xl">
            Ship CBUAE-Ready Financial & AI Infrastructure in the UAE—In Days, Not Quarters.
          </h1>
          <p className="mt-5 max-w-2xl text-base text-muted-foreground md:text-lg">
            Automated Open Finance (AlTareq / Nebras) integration telemetry, DIFC/ADGM regulatory
            mapping, and auditable AI governance built for modern fintech engineering teams.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg">
              <Link to="/sandbox">
                Launch Live UAE Integration Sandbox <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="terminal" size="lg">
              <Link to="/partners">
                Explore Partner & White-Label Architecture <ArrowRight />
              </Link>
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="panel top-hairline grid grid-cols-2 gap-px overflow-hidden !p-0"
        >
          {REGULATORY_BADGES.map((badge, i) => (
            <div
              key={badge}
              className="p-4 transition-colors duration-500 hover:bg-white/[0.04] bg-white/[0.015]"
            >
              <div className="num text-[10px] font-mono text-muted-foreground">{badge}</div>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Capability strip */}
      <section className="mt-14 grid gap-4 lg:grid-cols-3">
        {[
          {
            title: "Open Finance & Payments",
            sub: "AlTareq / Nebras API Hub routing, mTLS trust framework, FIDO2 biometric SCA",
          },
          {
            title: "Data Sovereignty & PDPL",
            sub: "UAE IA / NESA tier-1 isolation, cross-border PII transfer guardrails",
          },
          {
            title: "AI Governance Gate",
            sub: "Deterministic audit trails, HITL escalation, regulator-ready explainability",
          },
          {
            title: "DIFC/ADGM Settlement",
            sub: "Mainland AED escrow segregation, real-time AML/CFT velocity telemetry",
          },
        ].map((c, i) => (
          <div key={c.title} className="panel glow-hover p-6">
            <div className="eyebrow !text-[10px]">{i + 1}</div>
            <h3 className="mt-2 text-lg font-semibold">{c.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{c.sub}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
