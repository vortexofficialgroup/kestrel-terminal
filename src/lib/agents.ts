export type AgentTone = "mint" | "azure" | "iris" | "gold";

export type PreviewTone = "mint" | "amber" | "crimson" | "azure" | "iris" | "gold";

export type AgentIconName = "shield" | "fingerprint" | "scale" | "sliders";

export interface AgentMetric {
  value: string;
  label: string;
}

export interface AgentCheck {
  title: string;
  detail: string;
}

export interface AgentPreviewRow {
  label: string;
  meta: string;
  status: string;
  tone: PreviewTone;
}

export interface Agent {
  slug: string;
  index: string;
  name: string;
  shortName: string;
  tagline: string;
  summary: string;
  audience: string;
  basis: string;
  basisPoints: string[];
  output: string;
  chips: string[];
  checks: AgentCheck[];
  metrics: AgentMetric[];
  preview: {
    headline: string;
    note: string;
    rows: AgentPreviewRow[];
  };
  icon: AgentIconName;
  tone: AgentTone;
}

export const AGENTS: Agent[] = [
  {
    slug: "fta-e-invoicing",
    index: "01",
    name: "UAE FTA & E-Invoicing Pre-Audit Agent",
    shortName: "FTA Pre-Audit",
    tagline: "Validate every invoice against public UAE VAT rules before it reaches the FTA.",
    summary:
      "A pre-audit layer for UAE and GCC finance teams. It reads supplier invoices, validates TRNs, enforces invoice-type and issuance rules, and audits PINT AE fields so filing exceptions are caught while they are still correctable.",
    audience: "UAE & GCC SMEs, enterprises and accounting firms",
    basis: "Public UAE VAT Executive Regulations and FTA tax decrees",
    basisPoints: [
      "15-digit TRN validation, never all zeros",
      "Simplified invoices above AED 10,000 require a full tax invoice",
      "VAT invoices issued within 14 days of supply",
      "PINT AE required-field audit",
      "5% VAT math and net + VAT = gross checks",
    ],
    output:
      "An exception register mapped to the exact invoice field, ready for correction before filing.",
    chips: ["15-digit TRN", "AED 10,000 threshold", "14-day issuance", "PINT AE fields"],
    checks: [
      {
        title: "TRN integrity",
        detail:
          "Validates exactly 15 digits, rejects all-zero numbers, and flags missing supplier or buyer TRNs where a full invoice requires them.",
      },
      {
        title: "Invoice-type gate",
        detail:
          "Flags simplified invoices above AED 10,000 that must be reissued as full tax invoices before input VAT is claimed.",
      },
      {
        title: "Issuance window",
        detail:
          "Compares the invoice date against the supply date and flags anything outside the 14-day rule.",
      },
      {
        title: "PINT AE field audit",
        detail:
          "Verifies mandatory e-invoice fields, identifiers and line-level tax data against the PINT AE structure.",
      },
      {
        title: "VAT arithmetic",
        detail:
          "Confirms 5% standard-rate math, net + VAT = gross, and category-level totals before the return is built.",
      },
      {
        title: "Exception routing",
        detail:
          "Sends each exception to the field and document that needs fixing, with the source reference attached.",
      },
    ],
    metrics: [
      { value: "15", label: "digit TRN check" },
      { value: "AED 10k", label: "full-invoice threshold" },
      { value: "14 days", label: "issuance window" },
    ],
    preview: {
      headline: "Pre-audit · November filing",
      note: "Illustrative exceptions",
      rows: [
        {
          label: "Supplier TRN has 14 digits",
          meta: "INV-2041 · Al Noor Trading",
          status: "Blocked",
          tone: "amber",
        },
        {
          label: "Simplified invoice over AED 10,000",
          meta: "INV-2088 · Gulf Services",
          status: "Reissue",
          tone: "amber",
        },
        {
          label: "Issued 21 days after supply",
          meta: "INV-2102 · Metro Logistics",
          status: "Flagged",
          tone: "crimson",
        },
        {
          label: "PINT AE buyer identifier missing",
          meta: "INV-2117 · Delta Foods",
          status: "Fix field",
          tone: "iris",
        },
        {
          label: "VAT math reconciles",
          meta: "INV-2130 · Cedar Office",
          status: "Pass",
          tone: "mint",
        },
      ],
    },
    icon: "shield",
    tone: "mint",
  },
  {
    slug: "fraud-watchdog",
    index: "02",
    name: "Forensic Ledger & Fraud Watchdog",
    shortName: "Fraud Watchdog",
    tagline: "Statistical forensics across every ledger row — not a sample.",
    summary:
      "A forensic layer for US, UK and Middle East finance teams. It scans full ledgers for duplicate bills, split-threshold invoices, weekend manual entries, broken formulas and digit anomalies, ranking each finding by evidence and confidence.",
    audience: "US, UK and Middle East finance teams",
    basis: "Pure accounting mathematics, anomaly heuristics and statistical probability",
    basisPoints: [
      "Deterministic duplicate and near-duplicate matching",
      "Split-payment and threshold-dodging heuristics",
      "Manual-entry and off-hours posting analysis",
      "Formula integrity and hard-coded override detection",
      "Leading-digit and rounding anomaly statistics",
      "Full-ledger scans across 100k+ rows",
    ],
    output:
      "A risk-ranked exception ledger with evidence, confidence and a clear next action for each finding.",
    chips: [
      "Duplicate bills",
      "Split thresholds",
      "Weekend entries",
      "Broken formulas",
      "Digit anomalies",
    ],
    checks: [
      {
        title: "Duplicate bills",
        detail:
          "Fuzzy vendor, amount and near-date matching surfaces paid-twice invoices without relying on exact strings.",
      },
      {
        title: "Split-threshold invoices",
        detail:
          "Detects repeated just-below-approval amounts and same-vendor clusters that avoid a control limit.",
      },
      {
        title: "Manual and off-hours entries",
        detail:
          "Flags weekend journals, late-night postings and manual overrides that bypass normal controls.",
      },
      {
        title: "Broken formulas",
        detail:
          "Finds #REF!, #DIV/0!, stale totals and hard-coded cells that quietly distort reports.",
      },
      {
        title: "Digit anomalies",
        detail:
          "Applies leading-digit and rounding tests to catch fabricated or copy-pasted figures.",
      },
      {
        title: "Full-ledger scale",
        detail:
          "Runs across 100k+ rows and ranks findings by severity, value at risk and confidence.",
      },
    ],
    metrics: [
      { value: "100k+", label: "rows per scan" },
      { value: "5", label: "anomaly classes" },
      { value: "0", label: "sampling bias" },
    ],
    preview: {
      headline: "Forensic scan · Q4 ledger",
      note: "Illustrative findings",
      rows: [
        {
          label: "Duplicate bill · 98% match",
          meta: "INV-8821 = INV-8807 · AED 14,200",
          status: "High",
          tone: "crimson",
        },
        {
          label: "Split threshold cluster",
          meta: "4 invoices · AED 9,850 each",
          status: "Review",
          tone: "amber",
        },
        {
          label: "Weekend manual journal",
          meta: "JE-4471 · posted 02:14 Sat",
          status: "Flagged",
          tone: "amber",
        },
        {
          label: "Broken formula in totals",
          meta: "Card_Expenses!D41 · #REF!",
          status: "Repair",
          tone: "iris",
        },
        {
          label: "Leading-digit deviation",
          meta: "Vendor 1182 · p < 0.01",
          status: "Inspect",
          tone: "azure",
        },
      ],
    },
    icon: "fingerprint",
    tone: "azure",
  },
  {
    slug: "month-end-close",
    index: "03",
    name: "Month-End Close & Reconciliation Agent",
    shortName: "Month-End Close",
    tagline: "Three-way reconciliation that ends in a formula-intact workbook.",
    summary:
      "Built for high-volume e-commerce, logistics and SaaS scale-ups. It cross-matches bank PDFs, payment gateway settlements and receipts, proves debits equal credits, and exports working papers that keep every formula.",
    audience: "High-volume e-commerce, logistics and SaaS scale-ups",
    basis: "Standard double-entry ledger matching and reconciliation logic",
    basisPoints: [
      "Bank PDF parsing with page and bounding-box references",
      "Gateway gross, fee and net-payout matching",
      "Receipt → card → bank three-way matching within ±3 days",
      "Debits = credits and trial-balance integrity",
      "FX normalisation to the reporting currency",
      "Formula-intact .xlsx export with cached results",
    ],
    output:
      "A reconciled workbook, a variance schedule and a source-linked audit trail — exported as formula-intact .xlsx.",
    chips: [
      "Bank PDFs",
      "Gateway payouts",
      "Receipt matching",
      "Debits = credits",
      "Formula-intact .xlsx",
    ],
    checks: [
      {
        title: "Bank statement ingestion",
        detail:
          "Parses PDF statements page by page and keeps each transaction's page and bounding box for citation.",
      },
      {
        title: "Gateway settlement match",
        detail:
          "Reconciles gross sales, gateway fees and net payouts against the actual bank credits.",
      },
      {
        title: "Three-way receipt match",
        detail:
          "Matches receipts to card charges and bank debits with fuzzy vendors and a ±3-day window.",
      },
      {
        title: "Double-entry integrity",
        detail: "Proves debits equal credits and isolates any row that breaks the trial balance.",
      },
      {
        title: "FX normalisation",
        detail:
          "Normalises multi-currency activity into the reporting currency at the correct rate.",
      },
      {
        title: "Formula-intact export",
        detail:
          "Produces .xlsx working papers with live formulas, cached results and source references preserved.",
      },
    ],
    metrics: [
      { value: "3-way", label: "bank · gateway · receipts" },
      { value: "±3 days", label: "match window" },
      { value: ".xlsx", label: "formula-intact export" },
    ],
    preview: {
      headline: "Month-end close · November",
      note: "Illustrative reconciliation",
      rows: [
        {
          label: "Gateway payout matched",
          meta: "Stripe · AED 96,800 → bank",
          status: "Matched",
          tone: "mint",
        },
        {
          label: "Bank debit unmatched",
          meta: "AED 4,280 · 14 Nov",
          status: "Open",
          tone: "amber",
        },
        {
          label: "Receipt → card → bank",
          meta: "RCP-1092 · ±1 day",
          status: "Matched",
          tone: "mint",
        },
        {
          label: "Trial balance variance",
          meta: "Debits ≠ credits · AED 120",
          status: "Blocked",
          tone: "crimson",
        },
        {
          label: "FX normalised to AED",
          meta: "USD 12,400 · 3.6725",
          status: "Applied",
          tone: "azure",
        },
      ],
    },
    icon: "scale",
    tone: "iris",
  },
  {
    slug: "spend-control",
    index: "04",
    name: "Custom Policy & Spend-Control Agent",
    shortName: "Spend Control",
    tagline: "Your procurement rules, enforced before the payout runs.",
    summary:
      "A custom-built control agent for mid-market and enterprise teams. It executes your own procurement and approval rules, blocks out-of-policy expenses, and routes missing approvals before money leaves the account.",
    audience: "Mid-market and enterprise custom AI builds",
    basis: "Executes the buyer's own internal procurement and approval rules",
    basisPoints: [
      "Policy-as-rules for budgets, categories and vendor allowlists",
      "Approval-chain enforcement and missing sign-off detection",
      "Pre-payout blocking with routed exceptions",
      "Duplicate and split-spend guardrails",
      "Decision log for every allow, block and escalation",
      "Deployed into the buyer's own workflow and systems",
    ],
    output:
      "A pre-payout block list, an approval-gap report and a complete decision log for audit.",
    chips: [
      "Budget limits",
      "Approval chains",
      "Vendor allowlists",
      "Pre-payout blocks",
      "Decision log",
    ],
    checks: [
      {
        title: "Budget and category rules",
        detail:
          "Applies spend limits by team, category and cost centre exactly as your policy defines them.",
      },
      {
        title: "Approval chains",
        detail: "Verifies that every required approver signed off before an expense is released.",
      },
      {
        title: "Vendor controls",
        detail: "Enforces allowlists, blocked vendors and contract terms at the point of payment.",
      },
      {
        title: "Split-spend guardrails",
        detail: "Stops expenses broken into smaller amounts to slip under an approval limit.",
      },
      {
        title: "Pre-payout blocking",
        detail:
          "Holds exceptions in a queue and routes them to the right owner before payouts run.",
      },
      {
        title: "Decision logging",
        detail:
          "Records every allow, block and escalation with the rule and evidence that triggered it.",
      },
    ],
    metrics: [
      { value: "Pre-payout", label: "control point" },
      { value: "Custom", label: "rules per client" },
      { value: "Full", label: "decision log" },
    ],
    preview: {
      headline: "Policy gate · Payout run",
      note: "Illustrative decisions",
      rows: [
        {
          label: "Category over budget",
          meta: "Marketing · AED 18,400 / 15,000",
          status: "Blocked",
          tone: "crimson",
        },
        {
          label: "Approval missing",
          meta: "PO-5521 · VP sign-off",
          status: "Hold",
          tone: "amber",
        },
        {
          label: "Vendor not allowlisted",
          meta: "New supplier · unverified",
          status: "Escalate",
          tone: "amber",
        },
        {
          label: "Split spend detected",
          meta: "3 × AED 4,900 · same vendor",
          status: "Blocked",
          tone: "crimson",
        },
        {
          label: "Within policy",
          meta: "PO-5540 · AED 2,300",
          status: "Release",
          tone: "mint",
        },
      ],
    },
    icon: "sliders",
    tone: "gold",
  },
];

export function findAgent(slug: string): Agent | undefined {
  return AGENTS.find((agent) => agent.slug === slug);
}
