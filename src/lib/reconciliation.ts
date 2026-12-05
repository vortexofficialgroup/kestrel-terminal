import type { Cell, FlaggedDiscrepancy, Sheet, SourceLineage, Workspace } from "@/lib/workspace";

export interface Transaction {
  id: string;
  sheetId: string;
  rowIndex: number;
  kind: "receipt" | "payment";
  date: string;
  timestamp: number;
  vendor: string;
  description: string;
  amount: number;
  source?: SourceLineage;
}

export interface Match {
  receipt: Transaction;
  payment: Transaction;
  score: number;
  dayGap: number;
  amountGap: number;
  vendorScore: number;
}

export interface ReconciliationResult {
  matches: Match[];
  discrepancies: FlaggedDiscrepancy[];
  unmatchedReceipts: Transaction[];
  unmatchedPayments: Transaction[];
}

const IGNORED_SHEETS = /journal|vat|flagged|summary|pivot|chart of accounts/i;
const VENDOR_ALIASES: Record<string, string> = {
  amzn: "amazon",
  mktp: "marketplace",
  aws: "amazon",
  rta: "rta",
  careem: "careem",
  uber: "uber",
  dewa: "dewa",
  etisalat: "etisalat",
  du: "du",
  carrefour: "carrefour",
};
const VENDOR_STOPWORDS = new Set([
  "ae",
  "llc",
  "ltd",
  "fze",
  "fzco",
  "fz",
  "inc",
  "co",
  "company",
  "the",
  "of",
  "and",
  "for",
  "services",
  "service",
  "trading",
  "general",
  "purchase",
  "payment",
  "card",
  "debit",
  "credit",
]);

export function normaliseVendor(value: string): string {
  const tokens = value
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => VENDOR_ALIASES[token] ?? token)
    .filter((token) => token.length > 1 && !VENDOR_STOPWORDS.has(token));
  return [...new Set(tokens)].join(" ");
}

export function vendorSimilarity(left: string, right: string): number {
  const a = normaliseVendor(left);
  const b = normaliseVendor(right);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (a.includes(b) || b.includes(a)) return 0.9;

  const at = new Set(a.split(" "));
  const bt = new Set(b.split(" "));
  let overlap = 0;
  for (const token of at) if (bt.has(token)) overlap++;
  const jaccard = overlap / Math.max(1, at.size + bt.size - overlap);
  const edit = 1 - levenshtein(a, b) / Math.max(a.length, b.length);
  return Math.max(jaccard, edit * 0.85);
}

export function reconcileWorkspace(workspace: Workspace, dateWindowDays = 3): Workspace {
  const receipts = receiptTransactions(workspace);
  const payments = paymentTransactions(workspace);
  const result = reconcileTransactions(receipts, payments, dateWindowDays);
  const formulaFlags = formulaDiscrepancies(workspace);
  const taxFlags = taxDiscrepancies(workspace);
  const discrepancies = dedupeDiscrepancies([
    ...result.discrepancies,
    ...formulaFlags,
    ...taxFlags,
  ]);
  return {
    ...workspace,
    discrepancies,
    sheets: workspace.sheets.map((sheet) =>
      sheet.name === "Flagged_Discrepancies"
        ? { ...sheet, rows: discrepancies.map(discrepancyRow) }
        : sheet,
    ),
  };
}

export function reconcileTransactions(
  receipts: Transaction[],
  payments: Transaction[],
  dateWindowDays = 3,
): ReconciliationResult {
  const candidates: Match[] = [];
  for (const receipt of receipts) {
    for (const payment of payments) {
      const amountGap = Math.abs(receipt.amount - payment.amount);
      const amountTolerance = Math.max(0.05, Math.max(receipt.amount, payment.amount) * 0.01);
      if (amountGap > amountTolerance) continue;
      const dayGap = Math.abs(receipt.timestamp - payment.timestamp) / 86_400_000;
      if (dayGap > dateWindowDays) continue;
      const vendorScore = vendorSimilarity(receipt.vendor, payment.vendor);
      const amountScore = 1 - amountGap / amountTolerance;
      const dateScore = 1 - dayGap / Math.max(1, dateWindowDays);
      const score = amountScore * 0.55 + dateScore * 0.25 + vendorScore * 0.2;
      const exactAmountAndDate = amountGap <= 0.01 && dayGap <= 1;
      if (vendorScore < 0.35 && !exactAmountAndDate) continue;
      candidates.push({ receipt, payment, score, dayGap, amountGap, vendorScore });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const usedReceipts = new Set<string>();
  const usedPayments = new Set<string>();
  const matches: Match[] = [];
  for (const candidate of candidates) {
    if (usedReceipts.has(candidate.receipt.id) || usedPayments.has(candidate.payment.id)) continue;
    usedReceipts.add(candidate.receipt.id);
    usedPayments.add(candidate.payment.id);
    matches.push(candidate);
  }

  const unmatchedReceipts = receipts.filter((tx) => !usedReceipts.has(tx.id));
  const unmatchedPayments = payments.filter((tx) => !usedPayments.has(tx.id));
  const discrepancies: FlaggedDiscrepancy[] = [];

  for (const payment of receipts.length > 0 ? unmatchedPayments : []) {
    discrepancies.push({
      id: `auto-unmatched-${payment.id}`,
      kind: "unmatched-bank-debit",
      severity: "amber",
      message: `Unmatched bank/card charge ${money(payment.amount)} — ${payment.description || payment.vendor}`,
      source: payment.source,
      sheetId: payment.sheetId,
      rowIndex: payment.rowIndex,
    });
  }

  for (const receipt of payments.length > 0 ? unmatchedReceipts : []) {
    discrepancies.push({
      id: `auto-unmatched-receipt-${receipt.id}`,
      kind: "unmatched-bank-debit",
      severity: "amber",
      message: `Receipt has no bank/card match ${money(receipt.amount)} — ${receipt.description || receipt.vendor}`,
      source: receipt.source,
      sheetId: receipt.sheetId,
      rowIndex: receipt.rowIndex,
    });
  }

  const duplicates = duplicateReceipts(receipts);
  for (const group of duplicates) {
    for (const receipt of group) {
      discrepancies.push({
        id: `auto-duplicate-${receipt.id}`,
        kind: "duplicate-charge",
        severity: "crimson",
        message: `Possible duplicate bill ${money(receipt.amount)} — ${receipt.vendor}`,
        source: receipt.source,
        sheetId: receipt.sheetId,
        rowIndex: receipt.rowIndex,
      });
    }
  }

  return { matches, discrepancies, unmatchedReceipts, unmatchedPayments };
}

export function receiptTransactions(workspace: Workspace): Transaction[] {
  const master = workspace.sheets.find((s) => s.name === "Master_Reconciled_Ledger");
  if (!master) return [];
  return rowsToTransactions(master, "receipt");
}

export function paymentTransactions(workspace: Workspace): Transaction[] {
  return workspace.sheets
    .filter(
      (sheet) => sheet.name !== "Master_Reconciled_Ledger" && !IGNORED_SHEETS.test(sheet.name),
    )
    .flatMap((sheet) => rowsToTransactions(sheet, "payment"))
    .filter((tx) => tx.amount > 0);
}

export function formulaDiscrepancies(workspace: Workspace): FlaggedDiscrepancy[] {
  const out: FlaggedDiscrepancy[] = [];
  for (const sheet of workspace.sheets) {
    if (IGNORED_SHEETS.test(sheet.name) && sheet.name !== "Flagged_Discrepancies") continue;
    sheet.rows.forEach((row, rowIndex) => {
      row.forEach((cell) => {
        if (!cell.error) return;
        out.push({
          id: `auto-formula-${sheet.id}-${rowIndex}-${cell.error}`,
          kind: "broken-formula",
          severity: "amber",
          message: `${cell.error} in ${sheet.name} — broken source formula`,
          source: cell.source,
          sheetId: sheet.id,
          rowIndex,
        });
      });
    });
  }
  return out;
}

export function taxDiscrepancies(workspace: Workspace): FlaggedDiscrepancy[] {
  const master = workspace.sheets.find((s) => s.name === "Master_Reconciled_Ledger");
  if (!master) return [];
  const statusIndex = master.columns.indexOf("Bookkeeping_&_Tax_Status");
  if (statusIndex < 0) return [];
  const out: FlaggedDiscrepancy[] = [];
  master.rows.forEach((row, rowIndex) => {
    const status = String(row[statusIndex]?.value ?? "");
    if (
      !status.startsWith("Missing") &&
      !status.startsWith("Full") &&
      !status.startsWith("Unverified")
    )
      return;
    out.push({
      id: `auto-tax-${rowIndex}-${status.replace(/\W+/g, "-")}`,
      kind: status.startsWith("Missing")
        ? "missing-trn"
        : status.startsWith("Full")
          ? "full-tax-invoice-required"
          : "other",
      severity: "amber",
      message: `${String(row[2]?.value ?? "Receipt")} — ${status}`,
      source: row[statusIndex]?.source,
      sheetId: master.id,
      rowIndex,
    });
  });
  return out;
}

function rowsToTransactions(sheet: Sheet, kind: Transaction["kind"]): Transaction[] {
  const dateIndex = findColumn(sheet, /date/i);
  const vendorIndex = findColumn(sheet, /merchant|vendor|payee|supplier|description|details/i);
  const amountIndex =
    findColumn(sheet, /^(debit|amount|gross_amount|gross|total)$/i) ??
    findColumn(sheet, /amount|debit|gross|total/i);
  if (dateIndex < 0 || amountIndex < 0) return [];

  const out: Transaction[] = [];
  sheet.rows.forEach((row, rowIndex) => {
    const date = parseDateCell(row[dateIndex]);
    const amount = parseAmountCell(row[amountIndex]);
    if (!date || amount === null || amount === 0) return;
    const description = String(row[vendorIndex]?.value ?? "").trim();
    out.push({
      id: `${sheet.id}:${rowIndex}`,
      sheetId: sheet.id,
      rowIndex,
      kind,
      date: date.iso,
      timestamp: date.time,
      vendor: description || String(row[1]?.value ?? ""),
      description,
      amount: Math.abs(amount),
      source: row[amountIndex]?.source ?? row[dateIndex]?.source,
    });
  });
  return out;
}

function findColumn(sheet: Sheet, pattern: RegExp): number {
  return sheet.columns.findIndex((column) => pattern.test(column.trim()));
}

function parseDateCell(cell: Cell | undefined): { iso: string; time: number } | null {
  if (!cell) return null;
  const raw = cell.value;
  if (typeof raw === "number" && raw > 20_000 && raw < 80_000) {
    const time = Date.UTC(1899, 11, 30) + Math.round(raw) * 86_400_000;
    return { iso: new Date(time).toISOString().slice(0, 10), time };
  }
  const value = String(raw ?? cell.raw ?? "").trim();
  if (!value) return null;
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return null;
  return { iso: new Date(parsed).toISOString().slice(0, 10), time: parsed };
}

function parseAmountCell(cell: Cell | undefined): number | null {
  if (!cell) return null;
  const value = cell.value;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const parsed = Number(String(value ?? cell.raw ?? "").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(parsed) ? parsed : null;
}

function duplicateReceipts(receipts: Transaction[]): Transaction[][] {
  const groups = new Map<string, Transaction[]>();
  for (const receipt of receipts) {
    const key = `${normaliseVendor(receipt.vendor)}|${receipt.amount.toFixed(2)}`;
    const group = groups.get(key) ?? [];
    group.push(receipt);
    groups.set(key, group);
  }
  return [...groups.values()].filter((group) => {
    if (group.length < 2) return false;
    const dates = group.map((tx) => tx.timestamp).sort((a, b) => a - b);
    return dates[dates.length - 1]! - dates[0]! <= 3 * 86_400_000;
  });
}

function discrepancyRow(discrepancy: FlaggedDiscrepancy): Cell[] {
  const value = (input: string | number | null): Cell => ({
    value: input,
    raw: input,
    result: input,
  });
  return [
    value(discrepancy.id),
    value(discrepancy.kind),
    value(discrepancy.severity),
    value(discrepancy.message),
    value(
      discrepancy.source
        ? `${discrepancy.source.sourceName}${discrepancy.source.cellRef ? `!${discrepancy.source.cellRef}` : ""}`
        : "",
    ),
    value(discrepancy.sheetId ?? ""),
    value(discrepancy.rowIndex ?? ""),
  ];
}

function dedupeDiscrepancies(items: FlaggedDiscrepancy[]): FlaggedDiscrepancy[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

function money(value: number): string {
  return `AED ${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function levenshtein(a: string, b: string): number {
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    let diagonal = prev[0]!;
    prev[0] = i + 1;
    for (let j = 0; j < b.length; j++) {
      const up = prev[j + 1]!;
      const cost = a[i] === b[j] ? 0 : 1;
      prev[j + 1] = Math.min(prev[j + 1]! + 1, prev[j]! + 1, diagonal + cost);
      diagonal = up;
    }
  }
  return prev[b.length] ?? Math.max(a.length, b.length);
}
