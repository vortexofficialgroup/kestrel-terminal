import { describe, expect, it } from "vitest";
import { companyRoiDefaults, computeRoi, ROI_DEFAULTS } from "./roi";

describe("IS audit capacity & risk-mitigation model", () => {
  it("uses the default commercial audit scenario inputs", () => {
    expect(ROI_DEFAULTS).toEqual({
      auditorCount: 150,
      weeklyHoursSaved: 5.0,
      avgLossPreventedAED: 2_500_000,
      detectionLiftPct: 18,
      seatPriceAED: 6_000,
    });
  });

  it("reclaims 150 × 5 × 48 = 36,000 auditor hours a year at defaults", () => {
    expect(computeRoi(ROI_DEFAULTS).annualHoursReclaimed).toBe(36_000);
  });

  it("prices the platform per seat: 150 seats × AED 6,000 = AED 900K a year", () => {
    expect(computeRoi(ROI_DEFAULTS).annualPlatformCostAED).toBe(900_000);
  });

  it("one pre-deployment audit at AED 2.5M exposure pays back the AED 900K platform cost", () => {
    expect(computeRoi(ROI_DEFAULTS).breakEvenAudits).toBe(1);
  });

  it("projects loss prevented as detections × average loss per audit", () => {
    const out = computeRoi(ROI_DEFAULTS);
    // 150 auditors × 8 audits × 18% = 216 detections × AED 2.5M
    expect(out.incrementalDetectionsPerYear).toBeCloseTo(216, 5);
    expect(out.lossPreventedAED).toBeCloseTo(540_000_000, 0);
    // (540M loss prevented + 36,000 h × AED 450) / 900K
    expect(out.roiMultiple).toBeCloseTo(618, 5);
  });

  it("uses synthesized company exposure and coverage to seed a capped impact estimate", () => {
    const inputs = companyRoiDefaults({
      openRiskExposureAEDMillions: 10,
      preDeploymentCoveragePct: 60,
    });

    expect(inputs).toMatchObject({
      avgLossPreventedAED: 10_000_000 / (150 * 8),
      detectionLiftPct: 40,
      companyRiskExposureAED: 10_000_000,
    });
    expect(computeRoi(inputs).lossPreventedAED).toBeCloseTo(4_000_000, 5);
    expect(computeRoi({ ...inputs, auditorCount: 1000 }).lossPreventedAED).toBe(10_000_000);
  });
});
