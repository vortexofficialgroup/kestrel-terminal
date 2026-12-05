import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/site/site-shell";
import { AgentConsole } from "@/components/site/agent-console";
import { AgentCard } from "@/components/site/agent-card";
import { AgentIcon } from "@/components/site/agent-icon";
import { AGENTS, findAgent } from "@/lib/agents";

export const Route = createFileRoute("/agents/$slug")({
  head: ({ params }) => {
    const agent = findAgent(params.slug);
    return {
      meta: [
        { title: agent ? `${agent.name} — Kestrel Terminal` : "Agent — Kestrel Terminal" },
        {
          name: "description",
          content: agent?.tagline ?? "Kestrel Terminal financial agents.",
        },
        {
          property: "og:title",
          content: agent ? `${agent.name} — Kestrel Terminal` : "Agent — Kestrel Terminal",
        },
        {
          property: "og:description",
          content: agent?.summary ?? "Kestrel Terminal financial agents.",
        },
      ],
    };
  },
  component: AgentDetailPage,
});

function AgentDetailPage() {
  const { slug } = Route.useParams();
  const agent = findAgent(slug);

  if (!agent) throw notFound();

  const others = AGENTS.filter((item) => item.slug !== agent.slug);

  return (
    <SiteShell>
      <section className="mx-auto w-full max-w-[1240px] px-3 pt-8 sm:px-5 sm:pt-10">
        <Link
          to="/agents"
          className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          All agents
        </Link>

        <div className="mt-5 grid items-start gap-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10">
          <div>
            <div className="flex items-center gap-3">
              <AgentIcon icon={agent.icon} tone={agent.tone} className="size-12 rounded-2xl" />
              <div>
                <div className="num text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  Agent {agent.index}
                </div>
                <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-mint">
                  {agent.shortName}
                </div>
              </div>
            </div>

            <h1 className="display mt-5 text-4xl font-semibold leading-[0.98] sm:text-5xl">
              {agent.name}
            </h1>
            <p className="mt-3 text-base font-medium text-foreground/90">{agent.tagline}</p>
            <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground">{agent.summary}</p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/8 bg-black/15 p-4">
                <div className="eyebrow">Target clients</div>
                <p className="mt-1.5 text-xs leading-5 text-foreground/90">{agent.audience}</p>
              </div>
              <div className="rounded-2xl border border-white/8 bg-black/15 p-4">
                <div className="eyebrow">Defensible basis</div>
                <p className="mt-1.5 text-xs leading-5 text-foreground/90">{agent.basis}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <Button size="lg" asChild className="group gap-2">
                <Link to="/sandbox">
                  Run it in the sandbox
                  <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild className="gap-2">
                <Link to="/agents">Compare agents</Link>
              </Button>
            </div>
          </div>

          <AgentConsole agent={agent} />
        </div>
      </section>

      <section className="mx-auto mt-14 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">What it checks</div>
            <h2 className="display mt-2 text-3xl font-semibold leading-tight sm:text-4xl">
              The work behind the output.
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/20 bg-mint/[0.06] px-3 py-1 text-[10px] font-medium text-mint">
            <BadgeCheck className="size-3.5" />
            {agent.checks.length} control checks
          </span>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {agent.checks.map((check, index) => (
            <article key={check.title} className="bento bento-interactive p-5">
              <div className="flex items-center justify-between">
                <span className="num text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="grid size-6 place-items-center rounded-md border border-mint/20 bg-mint/10 text-mint">
                  <Check className="size-3.5" />
                </span>
              </div>
              <h3 className="mt-3 text-sm font-semibold">{check.title}</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{check.detail}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-14 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="grid gap-4 lg:grid-cols-12">
          <article className="bento spotlight relative overflow-hidden p-6 sm:p-8 lg:col-span-7">
            <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-[radial-gradient(circle,oklch(0.86_0.16_166/16%),transparent_68%)] blur-2xl" />
            <div className="eyebrow">Built on</div>
            <h2 className="display mt-2 text-2xl font-semibold leading-tight sm:text-3xl">
              {agent.basis}
            </h2>
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {agent.basisPoints.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2 rounded-xl border border-white/8 bg-black/15 px-3 py-2.5"
                >
                  <Check className="mt-0.5 size-3.5 shrink-0 text-mint" />
                  <span className="text-[11px] leading-5 text-muted-foreground">{point}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="bento flex flex-col p-6 sm:p-8 lg:col-span-5">
            <div className="eyebrow">Output delivered</div>
            <h2 className="display mt-2 text-2xl font-semibold leading-tight">What you receive.</h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{agent.output}</p>

            <div className="mt-5 grid grid-cols-3 gap-2">
              {agent.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-xl border border-white/8 bg-black/20 px-2.5 py-3"
                >
                  <div className="num text-sm font-semibold text-foreground">{metric.value}</div>
                  <div className="mt-0.5 text-[8px] uppercase leading-3 tracking-[0.08em] text-muted-foreground">
                    {metric.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {agent.chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/10 bg-white/[0.035] px-2.5 py-1 text-[10px] text-muted-foreground"
                >
                  {chip}
                </span>
              ))}
            </div>

            <div className="mt-auto pt-6">
              <Button variant="terminal" className="w-full justify-between" asChild>
                <Link to="/sandbox">
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="size-4 text-mint" />
                    Try it on sample data
                  </span>
                  <ChevronRight className="size-4" />
                </Link>
              </Button>
            </div>
          </article>
        </div>
      </section>

      <section className="mx-auto mt-14 w-full max-w-[1240px] px-3 sm:px-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">Keep exploring</div>
            <h2 className="display mt-2 text-2xl font-semibold leading-tight sm:text-3xl">
              The rest of the control plane.
            </h2>
          </div>
          <Button variant="outline" size="sm" asChild className="gap-1.5">
            <Link to="/agents">
              All agents
              <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {others.map((other) => (
            <AgentCard key={other.slug} agent={other} />
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
