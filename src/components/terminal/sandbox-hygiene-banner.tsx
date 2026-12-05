import { AlertTriangle } from "lucide-react";

export function SandboxHygieneBanner() {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-white/12 bg-white/[0.03] px-4 py-3 text-xs text-muted-foreground">
      <AlertTriangle className="size-4 shrink-0 text-amber animate-pulse" />
      <span className="font-medium">
        SANDBOX TELEMETRY MODE
        <span className="num">·</span>
        Synthetic Evaluation Fixtures Only (Do Not Submit Live Customer PII or Production
        Credentials). Dedicated UAE-Resident Production Tenants Provisioned Upon Partner Onboarding.
      </span>
    </div>
  );
}
