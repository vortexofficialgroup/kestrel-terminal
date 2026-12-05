import { ChevronRight } from "lucide-react";
import { TelemetryCheck, TelemetryStatus, STATUS_STYLE } from "@/lib/telemetry";

interface TelemetryCardProps {
  check: TelemetryCheck;
}

function TelemetryCard({ check }: TelemetryCardProps) {
  return (
    <div
      className={`rounded-lg border p-3 transition-all duration-300 ${STATUS_STYLE[check.status]}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider">
            {check.status === "PASS" ? (
              <span className="text-emerald">PASS</span>
            ) : check.status === "WARN" ? (
              <span className="text-amber">WARN</span>
            ) : (
              <span className="text-rose">FAIL</span>
            )}
            {check.citation && (
              <span className="num text-muted-foreground">· {check.citation}</span>
            )}
          </div>
          <div className="mt-1 text-sm font-medium text-foreground">{check.label}</div>
          {check.detail && <div className="mt-1 text-xs text-muted-foreground">{check.detail}</div>}
        </div>
        <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
      </div>
    </div>
  );
}

interface TelemetryMatrixProps {
  checks: TelemetryCheck[];
  score: number;
  rating: string;
  domain: string;
}

export function TelemetryMatrix({ checks, score, rating, domain }: TelemetryMatrixProps) {
  const passCount = checks.filter((c) => c.status === "PASS").length;
  const warnCount = checks.filter((c) => c.status === "WARN").length;
  const failCount = checks.filter((c) => c.status === "FAIL").length;

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="eyebrow">Telemetry Status Matrix · {domain}</div>
          <div className="mt-1 text-3xl font-semibold text-foreground">{score} / 100</div>
          <div className="mt-1 text-sm text-muted-foreground">{rating}</div>
        </div>
        <div className="flex gap-2">
          <div className="rounded-lg border border-emerald/40 bg-emerald/10 px-3 py-1.5 text-xs">
            <span className="text-emerald font-semibold">{passCount}</span>
            <span className="num ml-0.5 text-emerald">PASS</span>
          </div>
          <div className="rounded-lg border border-amber/40 bg-amber/10 px-3 py-1.5 text-xs">
            <span className="text-amber font-semibold">{warnCount}</span>
            <span className="num ml-0.5 text-amber">WARN</span>
          </div>
          <div className="rounded-lg border border-rose/50 bg-rose/10 px-3 py-1.5 text-xs">
            <span className="text-rose font-semibold">{failCount}</span>
            <span className="num ml-0.5 text-rose">FAIL</span>
          </div>
        </div>
      </div>
      <div className="grid gap-2">
        {checks.map((check, i) => (
          <TelemetryCard key={i} check={check} />
        ))}
      </div>
    </div>
  );
}
