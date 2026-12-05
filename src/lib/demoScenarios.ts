import type { Cell, Scenario, Sheet, Workspace, WorkspaceSource } from "@/lib/workspace";
import { JOURNAL_COLUMNS, RECEIPT_COLUMNS, emptyWorkspace } from "@/lib/workspace";
import {
  appendReceiptToWorkspace,
  sampleReceiptImageUrl,
  type ReceiptExtraction,
} from "@/lib/receiptBookkeeper";
import { recalculateSheet } from "@/lib/formulaEngine";

const SAMPLE_IMG = sampleReceiptImageUrl();

function receipt(
  p: Partial<ReceiptExtraction> & { merchantName: string; grossAmount: number },
): ReceiptExtraction {
  return {
    receiptId:
      p.receiptId ?? `RCP-2026-${String(Math.floor(Math.random() * 900) + 100).padStart(3, "0")}`,
    date: p.date ?? "2026-11-15",
    merchantName: p.merchantName,
    itemSummary: p.itemSummary ?? "",
    supplierTrn: p.supplierTrn ?? "",
    paymentMethod: p.paymentMethod ?? "Card",
    accountCode: p.accountCode ?? "6000",
    bookkeepingCategory: p.bookkeepingCategory ?? "6000 · General Expenses",
    currency: p.currency ?? "AED",
    grossAmount: p.grossAmount,
    confidence: p.confidence ?? 0.96,
    bboxes: p.bboxes ?? [],
  };
}

function cell(v: string | number | null, extra?: Partial<Cell>): Cell {
  return { value: v, raw: v, result: v, ...extra };
}

function makeSheet(
  id: string,
  name: string,
  role: Sheet["role"],
  columns: string[],
  rows: Cell[][],
): Sheet {
  return recalculateSheet({ id, name, role, columns, rows }, undefined);
}

const SCENARIO1_RECEIPTS: ReceiptExtraction[] = [
  receipt({
    receiptId: "RCP-2026-001",
    merchantName: "RTA Taxi",
    itemSummary: "Airport transfer",
    supplierTrn: "100111111111111",
    paymentMethod: "Card",
    accountCode: "6210",
    bookkeepingCategory: "6210 · Ground Transport & Fuel",
    grossAmount: 42.5,
    date: "2026-11-03",
  }),
  receipt({
    receiptId: "RCP-2026-002",
    merchantName: "Carrefour Business",
    itemSummary: "Office supplies & hardware",
    supplierTrn: "100222222222222",
    paymentMethod: "Card",
    accountCode: "6100",
    bookkeepingCategory: "6100 · Office & Hardware",
    grossAmount: 189.99,
    date: "2026-11-07",
  }),
  receipt({
    receiptId: "RCP-2026-003",
    merchantName: "DIFC Client Lunch",
    itemSummary: "Client meals & hospitality",
    supplierTrn: "100333333333333",
    paymentMethod: "Apple Pay / Digital",
    accountCode: "6120",
    bookkeepingCategory: "6120 · Client Meals & Hospitality",
    grossAmount: 320,
    date: "2026-11-12",
  }),
  receipt({
    receiptId: "RCP-2026-004",
    merchantName: "AWS Cloud",
    itemSummary: "Cloud invoice",
    supplierTrn: "100444444444444",
    paymentMethod: "Card",
    accountCode: "6300",
    bookkeepingCategory: "6300 · Software & Cloud",
    grossAmount: 1470,
    date: "2026-11-30",
  }),
  receipt({
    receiptId: "RCP-2026-005",
    merchantName: "Unregistered Cafe",
    itemSummary: "Team coffee",
    supplierTrn: "",
    paymentMethod: "Cash",
    accountCode: "6120",
    bookkeepingCategory: "6120 · Client Meals & Hospitality",
    grossAmount: 95,
    date: "2026-11-18",
  }),
  receipt({
    receiptId: "RCP-2026-006",
    merchantName: "High Value Equipment",
    itemSummary: "MacBook Pro + accessories",
    supplierTrn: "",
    paymentMethod: "Card",
    accountCode: "6100",
    bookkeepingCategory: "6100 · Office & Hardware",
    grossAmount: 14500,
    date: "2026-11-22",
  }),
];

function scenario1(): Workspace {
  let ws = emptyWorkspace("Daily Receipt Capture & UAE Bookkeeping Prep");
  ws.scenarioId = "scenario-1";
  for (const r of SCENARIO1_RECEIPTS) ws = appendReceiptToWorkspace(ws, r, SAMPLE_IMG);
  ws.sources.push(pettyCashSource());
  ws.discrepancies = [
    {
      id: "d-missing-trn",
      kind: "missing-trn",
      severity: "amber",
      message: "Unregistered Cafe — Missing TRN — Input VAT Blocked",
      sheetId: "sheet-master",
      rowIndex: 4,
    },
    {
      id: "d-full-invoice",
      kind: "full-tax-invoice-required",
      severity: "amber",
      message: "High Value Equipment — Full Tax Invoice Required (>10k AED)",
      sheetId: "sheet-master",
      rowIndex: 5,
    },
  ];
  ws.recipe = [
    {
      id: "s1",
      label: "Snapped 6 UAE receipts + imported Petty_Cash_Log.xlsx",
      type: "ingest",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "s2",
      label: "Unmerged headers + forward-filled + stripped totals (Petty_Cash_Log)",
      type: "excel-repair",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "s3",
      label: "Categorized Chart of Accounts + calculated Net + 5% UAE VAT",
      type: "vat",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "s4",
      label: "Flagged missing TRN + full tax invoice >AED 10,000",
      type: "flag",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
  ];
  rebuildDerived(ws);
  return ws;
}

function pettyCashSource(): WorkspaceSource {
  return {
    id: "petty-cash",
    name: "Petty_Cash_Log.xlsx",
    kind: "excel",
    addedAt: new Date().toISOString(),
    sheets: [
      {
        id: "petty::Sheet1",
        name: "Sheet1",
        role: "Receipt Log",
        rawGrid: [
          [cell("Petty Cash Log").value, null, null, null],
          [null, null, null, null],
          ["Category", "Date", "Vendor", "Amount"],
          ["Office", 46361, "Carrefour", 120],
          [null, 46362, "RTA", 45],
          ["Office", null, "Du", 80],
          ["Grand Total", null, null, 245],
        ].map((r) => r.map((v) => v as never)),
        headerRow: 2,
        headerMetadata: { title: "Petty Cash Log" },
        mergedRanges: ["A3:A5"],
        formulaErrors: [],
        strippedTotalRows: [6],
        rawFormulas: {},
      },
    ],
  };
}

function scenario2(): Workspace {
  const ws = emptyWorkspace("Multi-Source Bank & Invoice Reconciliation");
  ws.scenarioId = "scenario-2";
  ws.sources.push(
    {
      id: "emirates",
      name: "Emirates_NBD_Corporate_Nov2026.pdf",
      kind: "pdf",
      addedAt: new Date().toISOString(),
      pageCount: 3,
    },
    {
      id: "invoices",
      name: "Supplier_Invoices_Batch_Nov.pdf",
      kind: "pdf",
      addedAt: new Date().toISOString(),
      pageCount: 8,
    },
    {
      id: "card",
      name: "Card_Expenses_Q4.xlsx",
      kind: "excel",
      addedAt: new Date().toISOString(),
      sheets: [],
    },
  );
  const master = ws.sheets.find((s) => s.name === "Master_Reconciled_Ledger")!;
  const broken = cell("#REF!", { formula: "=SUM(K2:K9)+K999", error: "#REF!" });
  const rows: Cell[][] = [
    [
      cell("RCP-2026-101"),
      cell("2026-11-04"),
      cell("Supplier A"),
      cell("Invoice"),
      cell("100555555555555"),
      cell("Card"),
      cell("6300"),
      cell("6300 · Software & Cloud"),
      cell(950),
      cell(45.24),
      cell(995),
      cell("AED"),
      cell("Valid Simplified Tax Invoice"),
    ],
    [
      cell("RCP-2026-102"),
      cell("2026-11-06"),
      cell("Bank Debit"),
      cell("Unmatched bank debit"),
      cell(""),
      cell("Card"),
      cell("6000"),
      cell("6000 · General Expenses"),
      cell(380.95),
      cell(19.05),
      cell(400),
      cell("AED"),
      cell("Missing TRN — Input VAT Blocked"),
    ],
  ];
  const nextMaster = { ...master, rows, columns: [...RECEIPT_COLUMNS] };
  ws.sheets = ws.sheets.map((s) => (s.name === "Master_Reconciled_Ledger" ? nextMaster : s));
  // add broken-formula card sheet
  ws.sheets.push(
    makeSheet(
      "card-expenses",
      "Card_Expenses_Q4",
      "Transaction Ledger",
      ["Date", "Vendor", "Amount", "Total"],
      [
        [cell("2026-11-03"), cell("Supplier A"), cell(995), broken],
        [cell("2026-11-05"), cell("Supplier B"), cell(400), cell(400)],
      ],
    ),
  );
  ws.discrepancies = [
    {
      id: "d-ref",
      kind: "broken-formula",
      severity: "amber",
      message: "#REF! in Card_Expenses_Q4!D1 — broken source formula",
      sheetId: "card-expenses",
    },
    {
      id: "u1",
      kind: "unmatched-bank-debit",
      severity: "amber",
      message: "Unmatched bank debit AED 400.00",
      sheetId: "sheet-master",
      rowIndex: 1,
    },
    {
      id: "u2",
      kind: "unmatched-bank-debit",
      severity: "amber",
      message: "Unmatched card charge AED 1,995.00",
      sheetId: "card-expenses",
      rowIndex: 0,
    },
  ];
  ws.recipe = [
    {
      id: "r1",
      label: "Rendered 3-page bank PDF + 8-page invoice PDF",
      type: "pdf",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "r2",
      label: "Repaired #REF! formula in Card_Expenses_Q4",
      type: "repair",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "r3",
      label: "Reconciled bank debits vs invoices + card within ±3 days",
      type: "reconciliation",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "r4",
      label: "Isolated 2 unmatched charges",
      type: "flag",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
  ];
  rebuildDerived(ws);
  return ws;
}

function scenario3(): Workspace {
  const ws = emptyWorkspace("Payment Gateway Payout Reconciliation");
  ws.scenarioId = "scenario-3";
  ws.sources.push(
    {
      id: "stripe",
      name: "Stripe_Settlements_Nov2026.xlsx",
      kind: "excel",
      addedAt: new Date().toISOString(),
      sheets: [],
    },
    {
      id: "bank",
      name: "Merchant_Bank_Credits_Nov2026.pdf",
      kind: "pdf",
      addedAt: new Date().toISOString(),
      pageCount: 2,
    },
  );
  const settlement = makeSheet(
    "stripe-settlements",
    "Stripe_Settlements_Nov2026",
    "Transaction Ledger",
    ["Date", "Gross Sales", "Gateway Fees", "Net Payout", "Bank Credit", "Variance"],
    [
      [
        cell("2026-11-01"),
        cell(10000),
        cell(320),
        cell(9680),
        cell(9680),
        cell(0, { formula: "=ROUND(D2-E2,2)", result: 0 }),
      ],
      [
        cell("2026-11-02"),
        cell(12000),
        cell(384),
        cell(11616),
        cell(11616),
        cell(0, { formula: "=ROUND(D3-E3,2)", result: 0 }),
      ],
      [cell("Subtotal"), cell(22000), cell(704), cell(21296), cell(21296), cell(0)],
      [cell("Subtotal"), cell(22000), cell(704), cell(21296), cell(21296), cell(0)],
    ],
  );
  // strip duplicate subtotal rows
  settlement.rows = settlement.rows.filter(
    (r, i) => !(String(r[0]?.value ?? "").toLowerCase() === "subtotal" && i > 0),
  );
  ws.sheets.push(settlement);
  ws.discrepancies = [];
  ws.recipe = [
    {
      id: "p1",
      label: "Stripped duplicate subtotal rows (Stripe_Settlements_Nov2026)",
      type: "cleanup",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "p2",
      label: "Reconciled gross sales, gateway fees, net payouts vs bank credits",
      type: "reconciliation",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
    {
      id: "p3",
      label: "Live variance =ROUND(net payout − bank credit, 2)",
      type: "formula",
      enabled: true,
      createdAt: new Date().toISOString(),
    },
  ];
  rebuildDerived(ws);
  return ws;
}

function rebuildDerived(ws: Workspace): void {
  const master = ws.sheets.find((s) => s.name === "Master_Reconciled_Ledger");
  // Bookkeeping_Journal_Import from master receipts
  const journal = ws.sheets.find((s) => s.name === "Bookkeeping_Journal_Import");
  if (journal && master) {
    journal.columns = [...JOURNAL_COLUMNS];
    journal.rows = master.rows.map((row) => {
      const get = (name: string) => {
        const i = master.columns.indexOf(name);
        return i >= 0 ? (row[i]?.value ?? null) : null;
      };
      return [
        cell(String(get("Date") ?? "")),
        cell(String(get("Merchant_Name") ?? "")),
        cell(String(get("Receipt_ID") ?? "")),
        cell(String(get("Account_Code") ?? "")),
        cell(String(get("Bookkeeping_Category") ?? "")),
        cell(String(get("Item_Summary") ?? "")),
        cell(Number(get("Net_Amount") ?? 0)),
        cell("VAT5"),
        cell(Number(get("VAT_5_Pct") ?? 0)),
        cell(Number(get("Gross_Amount") ?? 0)),
        cell(String(get("Payment_Method") ?? "")),
        cell(String(get("Receipt_ID") ?? "")),
      ];
    });
  }
  // VAT summary
  const vat = ws.sheets.find((s) => s.name === "VAT_&_Category_Summary");
  if (vat && master) {
    const byAcct = new Map<
      string,
      { name: string; gross: number; net: number; vat: number; count: number }
    >();
    const acctIdx = master.columns.indexOf("Account_Code");
    const nameIdx = master.columns.indexOf("Bookkeeping_Category");
    const grossIdx = master.columns.indexOf("Gross_Amount");
    const netIdx = master.columns.indexOf("Net_Amount");
    const vatIdx = master.columns.indexOf("VAT_5_Pct");
    for (const row of master.rows) {
      const code = String(row[acctIdx]?.value ?? "6000");
      const name = String(row[nameIdx]?.value ?? "General Expenses").replace(/^\d+ · /, "");
      const cur = byAcct.get(code) ?? { name, gross: 0, net: 0, vat: 0, count: 0 };
      cur.gross += Number(row[grossIdx]?.value ?? 0);
      cur.net += Number(row[netIdx]?.value ?? 0);
      cur.vat += Number(row[vatIdx]?.value ?? 0);
      cur.count++;
      byAcct.set(code, cur);
    }
    vat.rows = [...byAcct.entries()].map(([code, v]) => [
      cell(code),
      cell(v.name),
      cell(round2(v.gross)),
      cell(round2(v.net)),
      cell(round2(v.vat)),
      cell(v.count),
    ]);
  }
  // Flagged_Discrepancies sheet
  const flagged = ws.sheets.find((s) => s.name === "Flagged_Discrepancies");
  if (flagged) {
    flagged.rows = ws.discrepancies.map((d) => [
      cell(d.id),
      cell(d.kind),
      cell(d.severity),
      cell(d.message),
      cell(
        d.source ? `${d.source.sourceName}${d.source.cellRef ? `!${d.source.cellRef}` : ""}` : "",
      ),
      cell(d.sheetId ?? ""),
      cell(d.rowIndex ?? ""),
    ]);
  }
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "scenario-1",
    label: "Daily Receipt Capture & UAE Bookkeeping Prep",
    subtitle: "6 UAE receipts + messy Petty_Cash_Log.xlsx",
    files: [
      "RTA_Taxi_Receipt.jpg",
      "Carrefour_Business_Supplies.jpg",
      "DIFC_Client_Lunch.jpg",
      "AWS_Cloud_Invoice.pdf",
      "Unregistered_Cafe_Receipt.jpg",
      "High_Value_Equipment_Receipt.jpg",
      "Petty_Cash_Log.xlsx",
    ],
    workspace: scenario1(),
  },
  {
    id: "scenario-2",
    label: "Multi-Source Bank & Invoice Reconciliation",
    subtitle: "Bank PDF + invoices + card Excel with #REF!",
    files: [
      "Emirates_NBD_Corporate_Nov2026.pdf",
      "Supplier_Invoices_Batch_Nov.pdf",
      "Card_Expenses_Q4.xlsx",
    ],
    workspace: scenario2(),
  },
  {
    id: "scenario-3",
    label: "Payment Gateway Payout Reconciliation",
    subtitle: "Gateway settlements + bank credits",
    files: ["Stripe_Settlements_Nov2026.xlsx", "Merchant_Bank_Credits_Nov2026.pdf"],
    workspace: scenario3(),
  },
];

export function findScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}

export function cloneWorkspace(ws: Workspace): Workspace {
  return JSON.parse(JSON.stringify(ws));
}
