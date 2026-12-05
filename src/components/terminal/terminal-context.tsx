import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { InstitutionalDossier } from "@/lib/dossier";

interface TerminalState {
  activeDossier: InstitutionalDossier;
  setActiveDossier: (d: InstitutionalDossier) => void;
  deskOpen: boolean;
  setDeskOpen: (v: boolean) => void;
  paletteOpen: boolean;
  setPaletteOpen: (v: boolean) => void;
}

const Ctx = createContext<TerminalState | null>(null);

export function TerminalProvider({ children }: { children: ReactNode }) {
  const [activeDossier, setActiveDossier] = useState<InstitutionalDossier>({
    entityName: "Sandbox Ready",
    sector: "UAE Financial Services",
    jurisdiction: "UAE",
    segment: "FINANCIAL_CORE_SYSTEMS",
    lastUpdatedIso: new Date().toISOString(),
    executiveSummary: "Select a sandbox preset to begin telemetry evaluation.",
    executiveBriefAudioScript: "Ready for evaluation.",
    auditPosture: {
      systemCriticalityTier: "Tier-1",
      controlMaturityPct: 0,
      openAuditFindingsRatio: 0,
      iso20000ComplianceScore: 0,
      meanTimeToRemediateDays: 0,
      auditRiskPosture: "LOW_RISK",
    },
    evidenceFlow: {
      evidenceCollectionDays: 0,
      logRetentionDays: 0,
      findingClosureDays: 0,
      openRiskExposureAEDMillions: 0,
      auditToolingMaturity: "Synthetic",
    },
    remediationRoadmap: [],
    preDeploymentCoveragePct: 0,
    regulatoryCoverage: [],
    eisaaPillarRouting: [],
    governanceRiskRadar: [],
    sources: [],
  });
  const [deskOpen, setDeskOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const value = useMemo(
    () => ({ activeDossier, setActiveDossier, deskOpen, setDeskOpen, paletteOpen, setPaletteOpen }),
    [activeDossier, deskOpen, paletteOpen],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useTerminal() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTerminal must be used inside TerminalProvider");
  return v;
}
