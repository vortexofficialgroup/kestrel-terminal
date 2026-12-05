import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import type { Agent } from "@/lib/agents";
import { cn } from "@/lib/utils";
import { AgentIcon } from "./agent-icon";

export function AgentCard({ agent, className }: { agent: Agent; className?: string }) {
  return (
    <Link
      to="/agents/$slug"
      params={{ slug: agent.slug }}
      className={cn("bento bento-interactive group flex flex-col p-6 text-left", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <AgentIcon icon={agent.icon} tone={agent.tone} className="size-11 rounded-2xl" />
          <span className="num text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Agent {agent.index}
          </span>
        </div>
        <ArrowUpRight className="size-4 text-muted-foreground/70 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
      </div>

      <h3 className="display mt-5 text-xl font-semibold leading-snug">{agent.name}</h3>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">{agent.tagline}</p>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {agent.chips.slice(0, 3).map((chip) => (
          <span
            key={chip}
            className="rounded-full border border-white/10 bg-white/[0.035] px-2.5 py-1 text-[10px] text-muted-foreground"
          >
            {chip}
          </span>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/8 pt-4">
        <span className="truncate text-[10px] text-muted-foreground">{agent.audience}</span>
        <span className="shrink-0 text-[10px] font-medium text-foreground">View agent</span>
      </div>
    </Link>
  );
}
