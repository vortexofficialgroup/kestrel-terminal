import { Fingerprint, Scale, ShieldCheck, SlidersHorizontal, type LucideIcon } from "lucide-react";
import type { AgentIconName, AgentTone } from "@/lib/agents";
import { cn } from "@/lib/utils";

const ICONS: Record<AgentIconName, LucideIcon> = {
  shield: ShieldCheck,
  fingerprint: Fingerprint,
  scale: Scale,
  sliders: SlidersHorizontal,
};

const AGENT_TONE: Record<AgentTone, { text: string; bg: string; ring: string; border: string }> = {
  mint: {
    text: "text-mint",
    bg: "bg-mint/10",
    ring: "ring-mint/25",
    border: "border-mint/25",
  },
  azure: {
    text: "text-azure",
    bg: "bg-azure/10",
    ring: "ring-azure/25",
    border: "border-azure/25",
  },
  iris: {
    text: "text-iris",
    bg: "bg-iris/10",
    ring: "ring-iris/25",
    border: "border-iris/25",
  },
  gold: {
    text: "text-gold",
    bg: "bg-gold/10",
    ring: "ring-gold/25",
    border: "border-gold/25",
  },
};

export function AgentIcon({
  icon,
  tone,
  className,
}: {
  icon: AgentIconName;
  tone: AgentTone;
  className?: string;
}) {
  const Icon = ICONS[icon];
  const colors = AGENT_TONE[tone];
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-2xl border ring-1 ring-inset",
        colors.bg,
        colors.text,
        colors.border,
        colors.ring,
        className,
      )}
    >
      <Icon className="size-5" />
    </span>
  );
}
