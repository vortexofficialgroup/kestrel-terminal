import { useState } from "react";
import { Check, ChevronRight, TriangleAlert } from "lucide-react";
import { AGENTS, type Agent, type PreviewTone } from "@/lib/agents";
import { cn } from "@/lib/utils";
import { AgentIcon } from "./agent-icon";

const STATUS: Record<PreviewTone, string> = {
  mint: "border-mint/30 bg-mint/10 text-mint",
  amber: "border-amber/30 bg-amber/10 text-amber",
  crimson: "border-crimson/30 bg-crimson/10 text-crimson",
  azure: "border-azure/30 bg-azure/10 text-azure",
  iris: "border-iris/30 bg-iris/10 text-iris",
  gold: "border-gold/30 bg-gold/10 text-gold",
};

export function AgentConsole({ agent, className }: { agent: Agent; className?: string }) {
  return (
    <div className={cn("glass-strong relative overflow-hidden rounded-[26px] p-5", className)}>
      <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(circle,oklch(0.74_0.18_296/16%),transparent_68%)] blur-2xl" />
      <div className="relative flex items-center gap-3">
        <AgentIcon icon={agent.icon} tone={agent.tone} className="size-10 rounded-xl" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-xs font-semibold">{agent.shortName}</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-mint/20 bg-mint/[0.07] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wider text-mint">
              <span className="size-1 animate-pulse-dot rounded-full bg-mint" />
              Running
            </span>
          </div>
          <div className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
            {agent.preview.headline}
          </div>
        </div>
        <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[8px] uppercase tracking-wider text-muted-foreground sm:inline">
          {agent.preview.note}
        </span>
      </div>

      <div className="relative mt-4 grid grid-cols-3 gap-2">
        {agent.metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-white/8 bg-black/20 px-2.5 py-2"
          >
            <div className="num text-sm font-semibold text-foreground">{metric.value}</div>
            <div className="mt-0.5 text-[8px] uppercase leading-3 tracking-[0.08em] text-muted-foreground">
              {metric.label}
            </div>
          </div>
        ))}
      </div>

      <div className="relative mt-4 space-y-1.5">
        {agent.preview.rows.map((row) => {
          const needsAttention = row.tone === "amber" || row.tone === "crimson";
          return (
            <div
              key={row.label}
              className="flex items-center gap-3 rounded-xl border border-white/7 bg-black/15 px-3 py-2.5"
            >
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-md border",
                  STATUS[row.tone],
                )}
              >
                {needsAttention ? (
                  <TriangleAlert className="size-3" />
                ) : (
                  <Check className="size-3" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11px] font-medium leading-4">{row.label}</div>
                <div className="truncate font-mono text-[9px] text-muted-foreground">
                  {row.meta}
                </div>
              </div>
              <span
                className={cn(
                  "shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-medium",
                  STATUS[row.tone],
                )}
              >
                {row.status}
              </span>
            </div>
          );
        })}
      </div>

      <div className="relative mt-3 flex items-center justify-between border-t border-white/8 pt-3">
        <span className="text-[9px] text-muted-foreground">Sample output · illustrative data</span>
        <span className="inline-flex items-center gap-1 text-[9px] font-medium text-foreground">
          Every finding links to source
          <ChevronRight className="size-3" />
        </span>
      </div>
    </div>
  );
}

export function ControlPlane({ className }: { className?: string }) {
  const [active, setActive] = useState(0);
  const agent = AGENTS[active] ?? AGENTS[0]!;

  return (
    <div className={cn("relative", className)}>
      <div className="no-scrollbar -mx-1 mb-2 flex gap-1 overflow-x-auto px-1">
        {AGENTS.map((item, index) => {
          const selected = index === active;
          return (
            <button
              key={item.slug}
              type="button"
              onClick={() => setActive(index)}
              aria-pressed={selected}
              className={cn(
                "whitespace-nowrap rounded-full border px-3 py-1.5 text-[10px] font-medium transition-all duration-300",
                selected
                  ? "border-white/16 bg-white/10 text-foreground shadow-[inset_0_1px_0_0_oklch(1_0_0/10%)]"
                  : "border-white/8 bg-white/[0.02] text-muted-foreground hover:border-white/14 hover:text-foreground",
              )}
            >
              <span className="num mr-1.5 text-[9px] text-muted-foreground">{item.index}</span>
              {item.shortName}
            </button>
          );
        })}
      </div>
      <AgentConsole agent={agent} />
    </div>
  );
}
