import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/site-shell";
import { AgentCard } from "@/components/site/agent-card";
import { AGENTS } from "@/lib/agents";

export const Route = createFileRoute("/agents/")({
  head: () => ({
    meta: [
      { title: "Agent packages — Kestrel Terminal" },
      {
        name: "description",
        content:
          "Four financial agents: UAE FTA pre-audit, forensic fraud watchdog, month-end close and custom spend control.",
      },
      { property: "og:title", content: "Agent packages — Kestrel Terminal" },
      {
        property: "og:description",
        content:
          "Pre-audit UAE invoices, catch ledger fraud, reconcile the close and enforce spend policy before payouts.",
      },
    ],
  }),
  component: AgentsPage,
});

function AgentsPage() {
  return (
    <SiteShell>
      <section className="mx-auto w-full max-w-[1240px] px-3 pt-10 sm:px-5 sm:pt-14">
        <div className="max-w-3xl">
          <div className="eyebrow">Agent packages</div>
          <h1 className="display mt-3 text-4xl font-semibold leading-[0.98] sm:text-6xl">
            Four agents. <span className="text-spectral animate-shimmer">One control plane.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-[15px]">
            Each package targets a different risk and a different team, but they share one
            workspace, one evidence model and one export. Start where the exposure is highest.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            <Button size="lg" asChild className="group gap-2">
              <Link to="/sandbox">
                Open the live sandbox
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link to="/">Back to overview</Link>
            </Button>
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {AGENTS.map((agent) => (
            <AgentCard key={agent.slug} agent={agent} />
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="bento overflow-hidden p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow">At a glance</div>
              <h2 className="display mt-2 text-2xl font-semibold leading-tight sm:text-3xl">
                Compare the packages.
              </h2>
            </div>
            <p className="max-w-sm text-xs leading-5 text-muted-foreground">
              Every agent is copyright-safe by construction: public regulation, accounting
              mathematics, statistical probability or the buyer's own rules.
            </p>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[9px] uppercase tracking-[0.14em] text-muted-foreground">
                  <th className="pb-3 pr-4 font-medium">Agent</th>
                  <th className="pb-3 pr-4 font-medium">Target clients</th>
                  <th className="pb-3 pr-4 font-medium">Defensible basis</th>
                  <th className="pb-3 font-medium">Output delivered</th>
                </tr>
              </thead>
              <tbody>
                {AGENTS.map((agent) => (
                  <tr key={agent.slug} className="border-b border-white/6 align-top">
                    <td className="py-4 pr-4">
                      <Link
                        to="/agents/$slug"
                        params={{ slug: agent.slug }}
                        className="group inline-flex items-center gap-1.5 font-semibold text-foreground"
                      >
                        <span className="num text-[10px] text-muted-foreground">{agent.index}</span>
                        <span className="group-hover:text-mint">{agent.shortName}</span>
                        <ArrowUpRight className="size-3 text-muted-foreground transition-colors group-hover:text-mint" />
                      </Link>
                    </td>
                    <td className="py-4 pr-4 leading-5 text-muted-foreground">{agent.audience}</td>
                    <td className="py-4 pr-4 leading-5 text-muted-foreground">{agent.basis}</td>
                    <td className="py-4 leading-5 text-muted-foreground">
                      <span className="inline-flex items-start gap-1.5">
                        <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-mint" />
                        {agent.output}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="mx-auto mt-16 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="bento spotlight relative overflow-hidden p-7 text-center sm:p-12">
          <div className="pointer-events-none absolute -left-24 -top-24 size-72 rounded-full bg-[radial-gradient(circle,oklch(0.86_0.16_166/16%),transparent_68%)] blur-2xl" />
          <div className="relative">
            <h2 className="display mx-auto max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
              Not sure where to start?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted-foreground">
              Run a sample scenario in the sandbox and see how each agent reports exceptions before
              you connect real data.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <Button size="lg" asChild>
                <Link to="/sandbox">Open the live sandbox</Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <Link to="/agents/$slug" params={{ slug: AGENTS[0]!.slug }}>
                  Start with FTA pre-audit
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
