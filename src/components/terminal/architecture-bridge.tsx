import { useState } from "react";
import { ArrowRight, RefreshCw } from "lucide-react";
import { DOMAINS } from "@/lib/telemetry";

function DomainPill({
  active,
  onClick,
  domain,
}: {
  active: boolean;
  onClick: () => void;
  domain: (typeof DOMAINS)[number];
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-xs transition-all duration-300 border ${
        active
          ? "bg-gold-gradient text-gold-foreground shadow-gold border-transparent"
          : "border-white/10 bg-white/[0.04] text-muted-foreground hover:border-white/20 hover:text-foreground"
      }`}
    >
      {domain.label}
    </button>
  );
}

function Column({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="flex flex-col h-full">
      <div className="eyebrow mb-2">{title}</div>
      <div className="flex-1 rounded-lg border border-white/12 bg-white/[0.03] p-4 overflow-y-auto">
        <ul className="space-y-3">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-sm">
              <div className="mt-0.5 size-1.5 rounded-full bg-gold shrink-0" />
              <p className="leading-relaxed text-muted-foreground">{item}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function TelemetryChecks({ checks }: { checks: readonly string[] }) {
  return (
    <div className="mt-4 rounded-lg border border-white/12 bg-white/[0.03] p-4">
      <div className="eyebrow mb-2">Key Telemetry Checks</div>
      <div className="grid gap-2">
        {checks.map((check, i) => (
          <div
            key={i}
            className="flex items-center gap-2 rounded-md border border-white/10 bg-white/[0.02] px-3 py-2"
          >
            <span className="size-1.5 rounded-full bg-emerald shadow-[0_0_8px_oklch(0.7_0.15_163/90%)]" />
            <span className="text-xs font-mono text-foreground">{check}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArchitectureBridge() {
  const [activeId, setActiveId] = useState<(typeof DOMAINS)[number]["id"]>("open_banking");
  const domain = DOMAINS.find((d) => d.id === activeId)!;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <div className="eyebrow">US-to-UAE Fintech Architecture Bridge</div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">
            Map your stack to the Kestrel UAE Translation Layer
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Built for US/global engineering teams entering the UAE. Switch across four architectural
            domains for instant state transitions.
          </p>
        </div>
        <div className="hidden flex items-center gap-1 lg:flex">
          {DOMAINS.map((d) => (
            <DomainPill
              key={d.id}
              active={activeId === d.id}
              onClick={() => setActiveId(d.id)}
              domain={d}
            />
          ))}
        </div>
      </div>

      <div className="mt-6 flex gap-1.5 overflow-x-auto pb-2 lg:static lg:overflow-visible lg:pb-0">
        {DOMAINS.map((d) => (
          <DomainPill
            key={d.id}
            active={activeId === d.id}
            onClick={() => setActiveId(d.id)}
            domain={d}
          />
        ))}
      </div>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Column title="Standard Global / US Fintech Stack" items={domain.baseline.split(" · ")} />
        <Column
          title="Kestrel Automated UAE Translation Layer"
          items={domain.translation.split(" · ")}
        />
      </div>

      <TelemetryChecks checks={domain.telemetry} />

      <div className="mt-6 rounded-lg border border-white/12 bg-white/[0.03] p-4 flex items-center gap-3">
        <RefreshCw className="size-4 text-gold animate-spin" />
        <span className="text-xs font-mono text-gold">
          Deterministic client-side state · Instant transitions · 180–320ms simulated latency
        </span>
      </div>
    </div>
  );
}
