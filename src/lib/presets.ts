import type {
  AuditRiskPosture,
  DossierSource,
  AuditWorkstream,
  InstitutionalDossier,
  InstitutionalSegment,
  RadarCategory,
  Severity,
} from "./dossier";

// All preset company names, metrics, findings, and source documents are fictional.
// example.com is reserved for documentation and cannot identify a real source.

interface SampleScenario {
  slug: string;
  entityName: string;
  sector: string;
  segment: InstitutionalSegment;
  summary: string;
  brief: string;
  criticality: string;
  controlMaturity: number;
  findingsRatio: number;
  serviceScore: number;
  remediationDays: number;
  evidenceDays: number;
  logRetentionDays: number;
  closureDays: number;
  riskExposureMillions: number;
  tooling: string;
  preDeploymentCoverage: number;
  riskPosture: AuditRiskPosture;
  frameworks: Array<{ name: string; coverage: number }>;
  findings: Array<{ category: RadarCategory; severity: Severity; finding: string }>;
  services: Array<{
    pillar: AuditWorkstream;
    recommendedService: string;
    triggerSignal: string;
    estimatedRiskExposureAED: string;
    confidenceScore: number;
  }>;
}

const SCENARIOS: SampleScenario[] = [
  {
    slug: "fablepay-sample",
    entityName: "FablePay (Fictional Sample)",
    sector: "B2B payments & financial technology",
    segment: "FINANCIAL_CORE_SYSTEMS",
    summary:
      "Fictional B2B payments company preparing a pre-deployment review of its merchant settlement API and reconciliation engine. The sample scenario highlights incomplete approval separation, inconsistent idempotency checks, and recovery evidence that has not been exercised against a payment-processing interruption.",
    brief:
      "Good morning. Ahead of FablePay's fictional pre-audit, three control priorities stand out. First, the settlement API needs consistent idempotency and replay protection before release. Second, access to payment configuration and transaction approvals should be separated and independently reviewed. Third, recovery procedures need an evidenced exercise against a processing interruption. This is synthetic sample data, not a finding about a real company. Start with API design assurance and payment-control walkthroughs.",
    criticality: "Tier-1 payment processing",
    controlMaturity: 72,
    findingsRatio: 1.4,
    serviceScore: 76,
    remediationDays: 31,
    evidenceDays: 12,
    logRetentionDays: 365,
    closureDays: 35,
    riskExposureMillions: 8.6,
    tooling: "Defined — sample workflow and test evidence",
    preDeploymentCoverage: 68,
    riskPosture: "MODERATE_WATCH",
    frameworks: [
      { name: "PCI DSS v4.0", coverage: 76 },
      { name: "SOC 2 Type II", coverage: 71 },
      { name: "ISO/IEC 27001", coverage: 68 },
    ],
    findings: [
      {
        category: "Cybersecurity & Data Protection",
        severity: "WATCH",
        finding:
          "Sample API tests do not consistently demonstrate replay protection for settlement requests.",
      },
      {
        category: "Fraud & Internal Control Risk",
        severity: "CRITICAL",
        finding:
          "The fictional workflow allows one sample role to change payment settings and approve the same change.",
      },
      {
        category: "ISO 20000 / Service Continuity",
        severity: "WATCH",
        finding:
          "The sample recovery plan has not been exercised against a simulated payment-queue interruption.",
      },
    ],
    services: [
      {
        pillar: "Pre-Development System Audit",
        recommendedService: "Settlement API threat-model and replay-protection review",
        triggerSignal: "Idempotency behavior is not covered across all payment routes",
        estimatedRiskExposureAED: "Sample estimate: AED 8.6M",
        confidenceScore: 82,
      },
      {
        pillar: "Post-Development & Fraud Audit",
        recommendedService: "Payment configuration and approval-separation walkthrough",
        triggerSignal: "A sample role can change and approve payment settings",
        estimatedRiskExposureAED: "Sample estimate: AED 5.2M",
        confidenceScore: 78,
      },
      {
        pillar: "ISO 20000 & ITSM Governance",
        recommendedService: "Payment service recovery exercise",
        triggerSignal: "Queue-recovery evidence is missing from the sample release pack",
        estimatedRiskExposureAED: "Sample estimate: AED 2.1M",
        confidenceScore: 70,
      },
    ],
  },
  {
    slug: "cloudline-telecom-sample",
    entityName: "Cloudline Telecom (Fictional Sample)",
    sector: "Telecom, cloud hosting & managed services",
    segment: "TELECOM_CLOUD_ITSM",
    summary:
      "Fictional connectivity and managed-cloud provider preparing a pre-audit of its customer provisioning platform. This sample scenario focuses on tenant isolation, privileged support access, and incident escalation evidence across a multi-tenant service.",
    brief:
      "Good morning. Ahead of Cloudline Telecom's fictional pre-audit, three control priorities stand out. First, validate tenant isolation across provisioning and support tooling before the next release. Second, review privileged access and customer-data export approvals. Third, exercise incident escalation and service recovery with a realistic multi-tenant outage scenario. These are synthetic sample findings, not claims about a real telecom company. Begin with tenant-boundary tests and support-role access review.",
    criticality: "Tier-1 connectivity platform",
    controlMaturity: 66,
    findingsRatio: 2.1,
    serviceScore: 62,
    remediationDays: 48,
    evidenceDays: 20,
    logRetentionDays: 180,
    closureDays: 52,
    riskExposureMillions: 12.3,
    tooling: "Emerging — sample ticket and evidence workflow",
    preDeploymentCoverage: 54,
    riskPosture: "ELEVATED_REVIEW",
    frameworks: [
      { name: "ISO/IEC 27001", coverage: 67 },
      { name: "ISO/IEC 20000-1", coverage: 62 },
      { name: "SOC 2 Type II", coverage: 59 },
    ],
    findings: [
      {
        category: "Cybersecurity & Data Protection",
        severity: "CRITICAL",
        finding:
          "The fictional provisioning workflow lacks repeatable evidence that tenant boundaries are tested after configuration changes.",
      },
      {
        category: "Fraud & Internal Control Risk",
        severity: "WATCH",
        finding:
          "Sample support roles can export customer configuration without a second approval.",
      },
      {
        category: "ISO 20000 / Service Continuity",
        severity: "WATCH",
        finding:
          "The sample incident runbook does not define an escalation owner for a multi-tenant outage.",
      },
    ],
    services: [
      {
        pillar: "Pre-Development System Audit",
        recommendedService: "Tenant-isolation and provisioning design review",
        triggerSignal: "Isolation tests are not repeated after configuration changes",
        estimatedRiskExposureAED: "Sample estimate: AED 12.3M",
        confidenceScore: 85,
      },
      {
        pillar: "Post-Development & Fraud Audit",
        recommendedService: "Support access and customer-data export review",
        triggerSignal: "Exports lack an independent sample approval",
        estimatedRiskExposureAED: "Sample estimate: AED 7.4M",
        confidenceScore: 79,
      },
      {
        pillar: "ISO 20000 & ITSM Governance",
        recommendedService: "Incident escalation and service recovery exercise",
        triggerSignal: "The sample outage runbook has no named escalation owner",
        estimatedRiskExposureAED: "Sample estimate: AED 4.0M",
        confidenceScore: 73,
      },
    ],
  },
  {
    slug: "northstar-workflow-sample",
    entityName: "Northstar Workflow (Fictional Sample)",
    sector: "B2B SaaS & enterprise workflow software",
    segment: "B2B_SAAS",
    summary:
      "Fictional B2B SaaS vendor preparing a pre-deployment review of a new multi-tenant workflow engine. The sample scenario focuses on role changes, customer-data lifecycle controls, and release evidence for integrations.",
    brief:
      "Good morning. Ahead of Northstar Workflow's fictional pre-audit, three control priorities stand out. First, test tenant separation and authorization boundaries across the new workflow engine. Second, verify that administrative role changes require independent approval and are fully logged. Third, confirm integration releases have rollback and data-retention evidence. This synthetic scenario does not describe a real vendor. Start with multi-tenant authorization tests and a release-control walkthrough.",
    criticality: "Tier-1 multi-tenant SaaS",
    controlMaturity: 61,
    findingsRatio: 2.5,
    serviceScore: 64,
    remediationDays: 56,
    evidenceDays: 23,
    logRetentionDays: 120,
    closureDays: 60,
    riskExposureMillions: 10.1,
    tooling: "Developing — sample CI/CD and ticket evidence",
    preDeploymentCoverage: 49,
    riskPosture: "ELEVATED_REVIEW",
    frameworks: [
      { name: "SOC 2 Type II", coverage: 64 },
      { name: "ISO/IEC 27001", coverage: 61 },
      { name: "ISO/IEC 20000-1", coverage: 55 },
    ],
    findings: [
      {
        category: "Cybersecurity & Data Protection",
        severity: "CRITICAL",
        finding:
          "The fictional workflow engine has incomplete authorization tests for cross-tenant resource access.",
      },
      {
        category: "Security & Governance",
        severity: "WATCH",
        finding:
          "Sample administrator-role changes do not consistently include a second approver and a linked change record.",
      },
      {
        category: "ISO 20000 / Service Continuity",
        severity: "WATCH",
        finding:
          "The sample integration release checklist does not include rollback evidence for data-schema changes.",
      },
    ],
    services: [
      {
        pillar: "Pre-Development System Audit",
        recommendedService: "Multi-tenant authorization and data-flow design review",
        triggerSignal: "Cross-tenant authorization tests are incomplete",
        estimatedRiskExposureAED: "Sample estimate: AED 10.1M",
        confidenceScore: 88,
      },
      {
        pillar: "Post-Development & Fraud Audit",
        recommendedService: "Administrator change and audit-log walkthrough",
        triggerSignal: "Sample role changes lack independent approval evidence",
        estimatedRiskExposureAED: "Sample estimate: AED 6.0M",
        confidenceScore: 80,
      },
      {
        pillar: "IS Auditor Capacity & Training",
        recommendedService: "SaaS release assurance and evidence-readiness workshop",
        triggerSignal: "The sample release process has no consistent rollback evidence",
        estimatedRiskExposureAED: "Sample estimate: AED 2.8M",
        confidenceScore: 74,
      },
    ],
  },
];

const LAST_UPDATED = "2026-12-06T00:00:00.000Z";

function buildPreset(scenario: SampleScenario): InstitutionalDossier & { slug: string } {
  const sources: DossierSource[] = [
    {
      title: `${scenario.entityName} — fictional architecture review`,
      url: `https://example.com/kestrel-samples/${scenario.slug}/architecture`,
      provider: "REFERENCE",
    },
    {
      title: `${scenario.entityName} — fictional controls checklist`,
      url: `https://example.com/kestrel-samples/${scenario.slug}/controls`,
      provider: "REFERENCE",
    },
  ];

  return {
    slug: scenario.slug,
    schemaVersion: 2,
    isPreset: true,
    entityName: scenario.entityName,
    tickerOrRegistry: "Fictional company · sample data only",
    sector: scenario.sector,
    jurisdiction: "Fictional scenario",
    segment: scenario.segment,
    lastUpdatedIso: LAST_UPDATED,
    executiveSummary: scenario.summary,
    executiveBriefAudioScript: scenario.brief,
    auditPosture: {
      systemCriticalityTier: scenario.criticality,
      controlMaturityPct: scenario.controlMaturity,
      openAuditFindingsRatio: scenario.findingsRatio,
      iso20000ComplianceScore: scenario.serviceScore,
      meanTimeToRemediateDays: scenario.remediationDays,
      auditRiskPosture: scenario.riskPosture,
      sourceRefs: [0, 1],
    },
    evidenceFlow: {
      evidenceCollectionDays: scenario.evidenceDays,
      logRetentionDays: scenario.logRetentionDays,
      findingClosureDays: scenario.closureDays,
      openRiskExposureAEDMillions: scenario.riskExposureMillions,
      auditToolingMaturity: scenario.tooling,
      sourceRefs: [0, 1],
    },
    remediationRoadmap: [
      { period: "2026", findingsToRemediate: 18, workstream: "Pre-Development Control" },
      { period: "2027", findingsToRemediate: 12, workstream: "Post-Development Audit" },
      { period: "2028", findingsToRemediate: 7, workstream: "Fraud & Access Hardening" },
      { period: "2029", findingsToRemediate: 3, workstream: "Pre-Development Control" },
    ],
    preDeploymentCoveragePct: scenario.preDeploymentCoverage,
    regulatoryCoverage: scenario.frameworks.map(({ name, coverage }) => ({
      framework: name,
      coveragePct: coverage,
      regulator: "Industry framework",
      ecosystemPartner: "Fictional sample",
    })),
    auditWorkstreamRouting: scenario.services.map((service) => ({
      ...service,
      sourceRefs: [0, 1],
    })),
    governanceRiskRadar: scenario.findings.map((item, index) => ({
      ...item,
      sourceTitle: sources[index % sources.length]!.title,
      sourceUrl: sources[index % sources.length]!.url,
      searchProvider: "REFERENCE",
    })),
    sources,
  };
}

export const PRESET_DOSSIERS = SCENARIOS.map(buildPreset);

export function findPreset(slug: string | undefined) {
  if (!slug) return undefined;
  return PRESET_DOSSIERS.find((dossier) => dossier.slug === slug);
}
