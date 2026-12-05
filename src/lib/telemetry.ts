// Deterministic telemetry check logic for UAE regulatory evaluation.
// All outputs are client-side simulated for demo resilience.
// Never exposes internal stack, database vendor, or AI orchestration.

export type TelemetryStatus = "PASS" | "WARN" | "FAIL";

export interface TelemetryCheck {
  label: string;
  status: TelemetryStatus;
  citation?: string;
  detail?: string;
}

export interface TelemetryResult {
  domain: string;
  score: number;
  rating: string;
  checks: TelemetryCheck[];
  remediation: string;
  jsonPatch: Record<string, unknown>;
}

export const TELEMETRY_PRESETS: Record<string, TelemetryResult> = {
  altareq_open_finance: {
    domain: "AlTareq Open Finance & Payment Initiation",
    score: 78,
    rating: "Remediation Required",
    checks: [
      {
        label: "AlTareq Consent Scope",
        status: "PASS",
        citation: "CBUAE Circular 3/2025",
        detail: "Cryptographic consent lifecycle validated.",
      },
      {
        label: "Nebras mTLS Trust Anchor",
        status: "PASS",
        citation: "Nebras API Hub Trust Framework",
        detail: "TPP certificate chain verified.",
      },
      {
        label: "Auth Method",
        status: "FAIL",
        citation: "CBUAE Notice 2025/3057",
        detail: "SMS_OTP_FALLBACK detected — FIDO2 biometric SCA required.",
      },
      {
        label: "Audit Header X-Kestrel-Trace",
        status: "WARN",
        citation: "CBUAE Open Finance Audit Standard",
        detail: "Missing immutable ISO-8601 timestamp.",
      },
    ],
    remediation:
      "Step-up to FIDO2 biometric authentication and enforce ISO-8601 consent logging on all AlTareq scopes.",
    jsonPatch: {
      auth: {
        method: "FIDO2_BIOMETRIC_STEP_UP",
        sca_enforced: true,
        notice: "CBUAE_2025_3057",
      },
      consent: {
        logging_format: "ISO-8601",
        audit_hash_required: true,
        lifecycle: "cryptographic",
      },
      headers: {
        "X-Kestrel-Trace": "immutable_timestamp_required",
      },
    },
  },
  agentic_ai_lending: {
    domain: "Agentic AI Lending & Credit Governance",
    score: 84,
    rating: "Policy Gate Triggered",
    checks: [
      {
        label: "UAE PDPL PII Masking",
        status: "PASS",
        citation: "UAE Federal PDPL",
        detail: "Emirates ID & IBAN tokenized prior to inference.",
      },
      {
        label: "Decision Explainability Tree",
        status: "PASS",
        citation: "CBUAE AI & Algorithmic Governance",
        detail: "Deterministic decision audit trail generated.",
      },
      {
        label: "Adverse Action HITL Trigger",
        status: "FAIL",
        citation: "CBUAE AI Governance Gate",
        detail: "Auto-rejection above 250,000 AED without credit officer sign-off.",
      },
    ],
    remediation:
      "Enforce human-in-the-loop escalation for all adverse credit decisions above AED 250,000.",
    jsonPatch: {
      governance: {
        hitl_threshold_aed: 250000,
        hitl_required: true,
        escalation_role: "credit_officer",
      },
      pii: {
        tokenization: "emirates_id_iban",
        redaction_pipeline: "pre_inference",
      },
      explainability: {
        trace_id_required: true,
        decision_tree: "deterministic",
      },
      webhook: {
        endpoint: "/v1/telemetry/human-review",
        condition: "amount_aed > 250000 AND decision == adverse",
      },
    },
  },
  difc_settlement: {
    domain: "DIFC Mainland AED Settlement & Ledger Audit",
    score: 96,
    rating: "Audit-Ready",
    checks: [
      {
        label: "Onshore CBUAE-Licensed Escrow Segregation",
        status: "PASS",
        citation: "CBUAE Escrow Account Mapping",
        detail: "DIFC/Mainland ring-fencing ledger tag applied.",
      },
      {
        label: "DIFC/Mainland Ring-Fencing Ledger Tag",
        status: "PASS",
        citation: "Nov 2026 Federal Decree-Law on Financial Free Zones",
        detail: "Cross-jurisdiction AED settlement segregated.",
      },
      {
        label: "Real-Time Sanctions & AML Velocity Hook",
        status: "PASS",
        citation: "CBUAE AML/CFT Framework",
        detail: "Real-time velocity telemetry active.",
      },
    ],
    remediation:
      "Architecture is audit-ready. Maintain escrow segregation and AML velocity monitoring.",
    jsonPatch: {
      settlement: {
        escrow_segregation_flag: true,
        cbuae_licensed_onshore: true,
        aed_rail_sync: "real_time",
      },
      ledger: {
        ring_fencing_tag: "difc_mainland_aed",
        decree_law: "nov_2026_federal_decree_law",
      },
      aml: {
        velocity_telemetry: "real_time",
        sanctions_hook: "active",
        cft_monitoring: "enabled",
      },
    },
  },
} as const;

export const DOMAINS = [
  {
    id: "open_banking",
    label: "Open Banking & Payments",
    subtitle: "AlTareq / Nebras",
    baseline:
      "Plaid / Stripe Connect · standard OAuth2 tokens · legacy SMS OTPs · bilateral bank webhooks",
    translation:
      "Nebras API Hub routing · AlTareq cryptographic consent logging · mTLS Trust Framework · FIDO2 / Biometric SCA (CBUAE Notice 2025/3057)",
    telemetry: ["consent_audit_hash", "nebras_tpp_cert_status", "sca_biometric_enforced"],
  },
  {
    id: "cloud_residency",
    label: "Cloud & Data Residency",
    subtitle: "UAE IA / NESA & PDPL",
    baseline:
      "Multi-region US/EU cloud clusters · global CDN caching · standard SOC2 encryption at rest",
    translation:
      "UAE Sovereign Region Partitioning · UAE IA / NESA tier-1 isolation · UAE PDPL cross-border PII guardrails",
    telemetry: ["uae_residency_lock", "pdpl_cross_border_gate", "nesa_ia_control_score"],
  },
  {
    id: "ai_governance",
    label: "AI & Agentic Underwriting",
    subtitle: "AI Governance Gate",
    baseline:
      "Autonomous LLM agents · black-box credit scoring · automated KYC extraction · unlogged prompt chains",
    translation:
      "Deterministic Decision Audit Trails · UAE PDPL PII redaction pipelines · HITL escalation triggers · regulator-ready explainability logs",
    telemetry: ["pii_tokenization_verified", "explainability_trace_id", "hitl_override_policy"],
  },
  {
    id: "settlement",
    label: "Free Zone to Mainland Settlement",
    subtitle: "DIFC / ADGM <-> Mainland AED",
    baseline:
      "Single pooled custodial wallet · standard ACH/wire clearing · batch end-of-day AML checks",
    translation:
      "DIFC/ADGM Mainland AED Settlement Segregation · CBUAE-licensed onshore escrow mapping · real-time AML/CFT velocity telemetry",
    telemetry: ["escrow_segregation_flag", "cbuae_aed_rail_sync", "aml_velocity_status"],
  },
] as const;

export const REGULATORY_BADGES = [
  "CBUAE Open Finance (Circular 3/2025 • AlTareq / Nebras)",
  "DIFC (DFSA) & ADGM (FSRA)",
  "UAE IA / NESA Data Sovereignty",
  "UAE Federal PDPL",
  "CBUAE AI & Algorithmic Governance",
] as const;

export const STATUS_STYLE: Record<TelemetryStatus, string> = {
  PASS: "border-emerald/40 bg-emerald/10 text-emerald",
  WARN: "border-amber/40 bg-amber/10 text-amber",
  FAIL: "border-rose/50 bg-rose/10 text-rose",
} as const;

export function simulateLatency(ms: number = 250): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
