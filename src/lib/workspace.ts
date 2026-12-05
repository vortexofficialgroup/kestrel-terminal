export type WhiteLabel = boolean;

export type WorkspaceView = "overview" | "workbook" | "sources";

export type TaxStatus =
  | "Valid Simplified Tax Invoice"
  | "Missing TRN — Input VAT Blocked"
  | "Full Tax Invoice Required (>10k AED)"
  | "Unverified";

export type PaymentMethod = "Card" | "Apple Pay / Digital" | "Cash";

export type SheetRole =
  "Transaction Ledger" | "Receipt Log" | "Summary / Pivot" | "Chart of Accounts";

export type FormulaErrorCode =
  "#REF!" | "#DIV/0!" | "#VALUE!" | "#N/A" | "#NAME?" | "#NULL!" | "#NUM!";

export type SourceKind = "receipt" | "pdf" | "excel" | "csv";

export interface SourceLineage {
  sourceId: string;
  sourceName: string;
  kind: SourceKind;
  sheet?: string;
  cellRef?: string;
  page?: number;
  bbox?: BoundingBox;
  confidence?: number;
  taxStatus?: TaxStatus;
  proofId?: string;
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
}

export interface Cell {
  value: string | number | boolean | null;
  raw?: string | number | boolean | null;
  formula?: string;
  result?: string | number | boolean | null;
  source?: SourceLineage;
  confidence?: number;
  taxStatus?: TaxStatus;
  error?: FormulaErrorCode;
}

export type CellValue = string | number | boolean | null;

export interface Sheet {
  id: string;
  name: string;
  role: SheetRole;
  columns: string[];
  rows: Cell[][];
  sourceSheetId?: string;
  sourceName?: string;
  headerRow?: number;
  headerMetadata?: Record<string, string>;
  mergedRanges?: string[];
  strippedTotalRows?: number[];
}

export interface SourceSheet {
  id: string;
  name: string;
  role: SheetRole;
  rawGrid: CellValue[][];
  headerRow: number;
  headerMetadata: Record<string, string>;
  mergedRanges: string[];
  formulaErrors: Array<{ cell: string; code: FormulaErrorCode }>;
  strippedTotalRows: number[];
  rawFormulas: Record<string, string>;
}

export interface WorkspaceSource {
  id: string;
  name: string;
  kind: SourceKind;
  addedAt: string;
  receiptId?: string;
  imageUrl?: string;
  pdfUrl?: string;
  sheets?: SourceSheet[];
  cleanedSheetId?: string;
  pageCount?: number;
}

export type WorkspaceTab =
  | "Master_Reconciled_Ledger"
  | "Bookkeeping_Journal_Import"
  | "Flagged_Discrepancies"
  | "VAT_&_Category_Summary";

export type StatusFilter =
  "All Rows" | "Reconciled / Valid" | "Missing TRN / Tax Flag" | "Unmatched / Discrepancies";

export interface RecipeStep {
  id: string;
  label: string;
  type: string;
  enabled: boolean;
  createdAt: string;
  beforeSnapshot?: Sheet;
  afterSnapshot?: Sheet;
  beforeSheets?: Sheet[];
  afterSheets?: Sheet[];
  beforeSources?: WorkspaceSource[];
  afterSources?: WorkspaceSource[];
  beforeDiscrepancies?: FlaggedDiscrepancy[];
  afterDiscrepancies?: FlaggedDiscrepancy[];
}

export interface FlaggedDiscrepancy {
  id: string;
  kind:
    | "unmatched-bank-debit"
    | "duplicate-charge"
    | "missing-trn"
    | "broken-formula"
    | "full-tax-invoice-required"
    | "other";
  severity: "amber" | "crimson";
  message: string;
  source?: SourceLineage;
  sheetId?: string;
  rowIndex?: number;
}

export interface BookkeepingRow {
  Receipt_ID: string;
  Date: string;
  Merchant_Name: string;
  Item_Summary: string;
  Supplier_TRN: string;
  Payment_Method: PaymentMethod;
  Account_Code: string;
  Bookkeeping_Category: string;
  Currency: string;
  Net_Amount: number;
  VAT_5_Pct: number;
  Gross_Amount: number;
  "Bookkeeping_&_Tax_Status": TaxStatus;
}

export const RECEIPT_COLUMNS = [
  "Receipt_ID",
  "Date",
  "Merchant_Name",
  "Item_Summary",
  "Supplier_TRN",
  "Payment_Method",
  "Account_Code",
  "Bookkeeping_Category",
  "Net_Amount",
  "VAT_5_Pct",
  "Gross_Amount",
  "Currency",
  "Bookkeeping_&_Tax_Status",
] as const;

export const JOURNAL_COLUMNS = [
  "Date",
  "Vendor",
  "Reference",
  "Account Code",
  "Account Name",
  "Description",
  "Net Amount",
  "Tax Code",
  "VAT Amount",
  "Gross Amount",
  "Payment Method",
  "Source Proof ID",
] as const;

export interface Workspace {
  id: string;
  name: string;
  sources: WorkspaceSource[];
  sheets: Sheet[];
  activeSheetId: string;
  activeTab: WorkspaceTab;
  statusFilter: StatusFilter;
  selectedCell?: { sheetId: string; row: number; col: number };
  recipe: RecipeStep[];
  discrepancies: FlaggedDiscrepancy[];
  scenarioId?: string;
  whiteLabel: WhiteLabel;
  commandHistory: string[];
}

export interface Scenario {
  id: string;
  label: string;
  subtitle: string;
  files: string[];
  workspace: Workspace;
}

export const CHART_OF_ACCOUNTS = [
  { code: "6100", name: "Office & Hardware", label: "6100 · Office & Hardware" },
  { code: "6120", name: "Client Meals & Hospitality", label: "6120 · Client Meals & Hospitality" },
  { code: "6210", name: "Ground Transport & Fuel", label: "6210 · Ground Transport & Fuel" },
  { code: "6300", name: "Software & Cloud", label: "6300 · Software & Cloud" },
  { code: "6400", name: "Utilities & Telecom", label: "6400 · Utilities & Telecom" },
  { code: "6000", name: "General Expenses", label: "6000 · General Expenses" },
] as const;

export function emptyWorkspace(name = "New Empty Workspace"): Workspace {
  const sheet: Sheet = {
    id: "sheet-master",
    name: "Master_Reconciled_Ledger",
    role: "Transaction Ledger",
    columns: [...RECEIPT_COLUMNS],
    rows: [],
  };
  return {
    id: cryptoRandomId(),
    name,
    sources: [],
    sheets: [
      sheet,
      {
        id: "sheet-journal",
        name: "Bookkeeping_Journal_Import",
        role: "Transaction Ledger",
        columns: [...JOURNAL_COLUMNS],
        rows: [],
      },
      {
        id: "sheet-flagged",
        name: "Flagged_Discrepancies",
        role: "Transaction Ledger",
        columns: ["id", "kind", "severity", "message", "source", "sheetId", "rowIndex"],
        rows: [],
      },
      {
        id: "sheet-vat",
        name: "VAT_&_Category_Summary",
        role: "Summary / Pivot",
        columns: [
          "Account_Code",
          "Account_Name",
          "Gross_Amount",
          "Net_Amount",
          "VAT_5_Pct",
          "Row_Count",
        ],
        rows: [],
      },
    ],
    activeSheetId: "sheet-master",
    activeTab: "Master_Reconciled_Ledger",
    statusFilter: "All Rows",
    recipe: [],
    discrepancies: [],
    whiteLabel: false,
    commandHistory: [],
  };
}

export function cryptoRandomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
}

export function activeSheet(ws: Workspace): Sheet | undefined {
  const tabName = tabToSheetName(ws.activeTab);
  return (
    ws.sheets.find((s) => s.id === ws.activeSheetId) ??
    ws.sheets.find((s) => s.name === tabName) ??
    ws.sheets[0]
  );
}

export function tabToSheetName(tab: WorkspaceTab): string {
  return tab;
}

export function sheetByName(ws: Workspace, name: string): Sheet | undefined {
  return ws.sheets.find((s) => s.name === name);
}
