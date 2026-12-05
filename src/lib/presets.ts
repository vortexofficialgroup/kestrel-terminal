// Synthetic UAE fintech / AI demo presets for the Interactive Terminal Sandbox.
// All payloads are 100% synthetic, anonymized fixture data.
// No live customer PII or production credentials are ever used.

export interface SandboxPreset {
  id: string;
  label: string;
  subtitle: string;
  payload: string;
  resultKey: string;
}

export const SANDBOX_PRESETS: SandboxPreset[] = [
  {
    id: "altareq_open_finance",
    label: "AlTareq Open Finance & Payment Initiation",
    subtitle: "TPP payment initiation & account aggregation via Nebras API Hub",
    payload: JSON.stringify(
      {
        tpp_id: "tpp_synthetic_001",
        consent_scope: ["account_access", "payment_initiation"],
        auth_method: "SMS_OTP_FALLBACK",
        nebras_hub: "api.nebras.centralbank.ae",
        altareq_scope: "PAYMENT_INITIATION",
        mTls_cert: "valid",
        audit_header: "missing_timestamp",
        client: "UAE Retail Banking (synthetic)",
      },
      null,
      2,
    ),
    resultKey: "altareq_open_finance",
  },
  {
    id: "agentic_ai_lending",
    label: "Agentic AI Lending & Credit Governance",
    subtitle: "SME credit underwriting with tokenized Emirates ID metadata",
    payload: JSON.stringify(
      {
        pipeline: "agentic_credit_underwriting",
        data_inputs: ["synthetic_corporate_bank_statements", "tokenized_emirates_id"],
        pii_tokenized: true,
        explainability_trace: "generated",
        hitl_trigger: false,
        adverse_action_threshold_aed: 250000,
        auto_reject_above_threshold: true,
        client: "UAE SME Lending (synthetic)",
      },
      null,
      2,
    ),
    resultKey: "agentic_ai_lending",
  },
  {
    id: "difc_settlement",
    label: "DIFC Mainland AED Settlement & Ledger Audit",
    subtitle: "DIFC-regulated B2B treasury clearing mainland AED supplier payouts",
    payload: JSON.stringify(
      {
        platform: "difc_b2b_treasury",
        settlement_type: "mainland_aed_payouts",
        escrow_provider: "cbuae_licensed_onshore",
        ring_fencing_tag: "difc_mainland_aed",
        aml_velocity: "real_time",
        sanctions_hook: "active",
        client: "DIFC FinTech Treasury (synthetic)",
      },
      null,
      2,
    ),
    resultKey: "difc_settlement",
  },
] as const;

export function findPreset(id: string) {
  return SANDBOX_PRESETS.find((p) => p.id === id);
}
