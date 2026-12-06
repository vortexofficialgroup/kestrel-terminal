// IS audit capacity & risk-mitigation model. Pure functions so the numbers are testable.

export interface RoiInputs {
  auditorCount: number;
  weeklyHoursSaved: number;
  avgLossPreventedAED: number;
  detectionLiftPct: number;
  companyRiskExposureAED?: number;
}

export const ROI_DEFAULTS: RoiInputs = {
  auditorCount: 150,
  weeklyHoursSaved: 5.0,
  avgLossPreventedAED: 2_500_000,
  detectionLiftPct: 18,
};

/** Model assumptions surfaced in the UI. */
export const ROI_ASSUMPTIONS = {
  workingWeeksPerYear: 48,
  loadedCostPerHourAED: 1_200,
  baselineAuditsPerAuditorPerYear: 8,
  annualPlatformCostAED: 60_000_000,
  pilotDays: 90,
};

export interface CompanyRoiContext {
  openRiskExposureAEDMillions: number;
  preDeploymentCoveragePct: number;
}

export function companyRoiDefaults(company: CompanyRoiContext): RoiInputs {
  const exposureAED = Number.isFinite(company.openRiskExposureAEDMillions)
    ? Math.max(0, company.openRiskExposureAEDMillions * 1_000_000)
    : 0;
  const annualAudits = ROI_DEFAULTS.auditorCount * ROI_ASSUMPTIONS.baselineAuditsPerAuditorPerYear;
  const coverageGapPct = Number.isFinite(company.preDeploymentCoveragePct)
    ? 100 - company.preDeploymentCoveragePct
    : 0;

  return {
    ...ROI_DEFAULTS,
    avgLossPreventedAED: exposureAED / annualAudits,
    detectionLiftPct: Math.max(0, Math.min(40, coverageGapPct)),
    companyRiskExposureAED: exposureAED,
  };
}

export interface RoiOutputs {
  annualHoursReclaimed: number;
  operationalEfficiencyAED: number;
  auditsPerYear: number;
  incrementalDetectionsPerYear: number;
  lossPreventedAED: number;
  breakEvenAudits: number;
  pilotLossPreventedAED: number;
  roiMultiple: number;
}

export function computeRoi(i: RoiInputs, a = ROI_ASSUMPTIONS): RoiOutputs {
  const annualHoursReclaimed = i.auditorCount * i.weeklyHoursSaved * a.workingWeeksPerYear;
  const operationalEfficiencyAED = annualHoursReclaimed * a.loadedCostPerHourAED;
  const auditsPerYear = i.auditorCount * a.baselineAuditsPerAuditorPerYear;
  const incrementalDetectionsPerYear = auditsPerYear * (i.detectionLiftPct / 100);
  const modeledLossPreventedAED = incrementalDetectionsPerYear * i.avgLossPreventedAED;
  const lossPreventedAED =
    i.companyRiskExposureAED === undefined
      ? modeledLossPreventedAED
      : Math.min(Math.max(0, i.companyRiskExposureAED), modeledLossPreventedAED);
  const expectedLossPreventedPerAudit =
    i.companyRiskExposureAED === undefined
      ? i.avgLossPreventedAED
      : (i.avgLossPreventedAED * i.detectionLiftPct) / 100;
  const breakEvenAudits =
    expectedLossPreventedPerAudit > 0
      ? Math.ceil(a.annualPlatformCostAED / expectedLossPreventedPerAudit)
      : Infinity;
  const pilotLossPreventedAED = lossPreventedAED * (a.pilotDays / 365);
  const roiMultiple = (lossPreventedAED + operationalEfficiencyAED) / a.annualPlatformCostAED;
  return {
    annualHoursReclaimed,
    operationalEfficiencyAED,
    auditsPerYear,
    incrementalDetectionsPerYear,
    lossPreventedAED,
    breakEvenAudits,
    pilotLossPreventedAED,
    roiMultiple,
  };
}

/** Loss prevented across detection-lift values 0–40% for the sensitivity curve. */
export function sensitivityCurve(i: RoiInputs, steps = 21) {
  return Array.from({ length: steps }, (_, k) => {
    const lift = (40 * k) / (steps - 1);
    const out = computeRoi({ ...i, detectionLiftPct: lift });
    return { lift: Number(lift.toFixed(1)), lossM: out.lossPreventedAED / 1_000_000 };
  });
}

export function formatAEDCompact(v: number): string {
  if (!Number.isFinite(v)) return "—";
  const abs = Math.abs(v);
  if (abs >= 1e9) return `AED ${(v / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `AED ${(v / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `AED ${(v / 1e3).toFixed(0)}K`;
  return `AED ${v.toFixed(0)}`;
}
