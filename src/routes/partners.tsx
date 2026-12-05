import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Sparkles, ShieldCheck, Layout, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhiteLabelToggle } from "@/components/terminal/white-label-toggle";
import { ApiContractPreview } from "@/components/terminal/api-contract-preview";

export const Route = createFileRoute("/partners")({
  head: () => ({
    meta: [
      {
        title: "For Engineering Partners — Kestrel Terminal",
      },
      {
        name: "description",
        content:
          "White-label OEM infrastructure, pre-sales deal-closer co-pilot, and internal engineering & AI governance gate for software engineering agencies and product studios expanding into the UAE.",
      },
      { property: "og:title", content: "For Engineering Partners — Kestrel Terminal" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PartnersPage,
});

function PartnersPage() {
  const [whiteLabel, setWhiteLabel] = useState(false);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">Pillar 3 · For Engineering Partners</div>
          <h1 className="mt-2 text-3xl font-semibold">For Engineering Partners</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            Built for software engineering agencies and product studios. Embed Kestrel Terminal as a
            white-label UAE regulatory infrastructure layer inside every fintech, payment, and AI
            platform you ship.
          </p>
        </div>
      </div>

      {/* White-Label Toggle */}
      <div className="mt-8">
        <WhiteLabelToggle enabled={whiteLabel} onChange={setWhiteLabel} />
      </div>

      {/* API Contract Preview */}
      <div className="mt-8">
        <ApiContractPreview />
      </div>

      {/* Commercial Adoption Pathways */}
      <div className="mt-10">
        <div className="eyebrow mb-4">Three Commercial Adoption Pathways</div>
        <div className="grid gap-4 lg:grid-cols-3">
          {[
            {
              num: "01",
              title: "White-Label OEM Infrastructure",
              sub: "Embed Kestrel Terminal into every UAE fintech, payment, or AI platform you ship. Differentiate from standard dev shops and generate recurring SaaS margin on top of engineering fees.",
              icon: Layout,
            },
            {
              num: "02",
              title: "Pre-Sales Deal-Closer Co-Pilot",
              sub: "Run prospective UAE bank or fintech architectures through Kestrel during sales cycles to deliver a branded UAE Regulatory Readiness Blueprint within 24 hours—cutting 6–12 month procurement stalls.",
              icon: Sparkles,
            },
            {
              num: "03",
              title: "Internal Engineering & AI Governance Gate",
              sub: "Plug Kestrel into your staging and CI/CD pipeline so Tech Leads can sign off on CBUAE, PDPL, and AI audit readiness prior to client handover.",
              icon: ShieldCheck,
            },
          ].map((card, i) => (
            <motion.div
              key={card.num}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="panel glow-hover p-6 group relative overflow-hidden"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="num text-gold font-mono">{card.num}</div>
                  <h3 className="mt-2 text-lg font-semibold">{card.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{card.sub}</p>
                </div>
                <card.icon className="size-5 text-gold/30 group-hover:text-gold transition-colors" />
              </div>
              <div className="mt-6 flex items-center gap-2">
                <Button variant="outline" size="sm" asChild>
                  <a href="#" className="text-[10px] uppercase tracking-wider">
                    Learn more <ArrowRight className="size-3 inline" />
                  </a>
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* UAE Sovereign Tenant Provisioning Strip */}
      <div className="mt-10 rounded-lg border border-white/12 bg-white/[0.04] p-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 size-5 text-gold shrink-0">
            <ShieldCheck className="size-5" />
          </div>
          <div>
            <div className="eyebrow mb-1">
              Milestone 1 · Dedicated UAE-Resident Production Tenant
            </div>
            <h3 className="mt-1 text-lg font-semibold text-foreground">
              Zero-Migration Production Onboarding
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Sandbox evaluations run on isolated synthetic environments. Upon partner activation,
              Milestone 1 provisions a dedicated, UAE-resident production tenant compliant with
              CBUAE Master System of Record and UAE IA / NESA residency mandates—with zero migration
              friction from sandbox testing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
