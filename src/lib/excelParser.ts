import * as XLSX from "xlsx";
import type {
  Cell,
  CellValue,
  FormulaErrorCode,
  Sheet,
  SheetRole,
  SourceSheet,
} from "@/lib/workspace";

export interface WorkbookInfo {
  fileName: string;
  sheets: SourceSheet[];
  cleanedSheets: Sheet[];
}

const FORMULA_ERRORS: FormulaErrorCode[] = [
  "#REF!",
  "#DIV/0!",
  "#VALUE!",
  "#N/A",
  "#NAME?",
  "#NULL!",
  "#NUM!",
];

const LEDGER_HINTS =
  /(ledger|transaction|expense|journal|bank|card|payment|settlement|credit|debit|invoice)/i;
const RECEIPT_HINTS = /(receipt|petty cash|expense log|snap)/i;
const SUMMARY_HINTS = /(summary|pivot|total|dashboard|report)/i;
const COA_HINTS = /(chart of accounts|account code|account name|coa)/i;

export function classifySheetRole(name: string, headerCells: string[]): SheetRole {
  const hay = `${name} ${headerCells.join(" ")}`.toLowerCase();
  if (COA_HINTS.test(hay)) return "Chart of Accounts";
  if (SUMMARY_HINTS.test(hay) && !LEDGER_HINTS.test(hay)) return "Summary / Pivot";
  if (RECEIPT_HINTS.test(hay)) return "Receipt Log";
  return "Transaction Ledger";
}

export function isFormulaErrorCode(v: unknown): v is FormulaErrorCode {
  return typeof v === "string" && (FORMULA_ERRORS as string[]).includes(v);
}

export function excelSerialToDate(serial: number): string {
  // Excel 1900 date system with leap-year bug; UTC.
  const epoch = Date.UTC(1899, 11, 30);
  const ms = epoch + Math.round(serial) * 86400000;
  const d = new Date(ms);
  return formatDate(d);
}

export function formatDate(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function normalizeDate(input: unknown): string {
  if (typeof input === "object" && input !== null && input instanceof Date)
    return formatDate(input);
  if (typeof input === "number" && Number.isFinite(input)) {
    if (input > 25569 - 365 * 5 && input < 60000) return excelSerialToDate(input);
    return String(input);
  }
  if (typeof input === "string") {
    const s = input.trim();
    if (s === "") return s;
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    // 46361 serial
    if (/^\d{4,5}$/.test(s)) {
      const n = parseInt(s, 10);
      if (n > 25569 && n < 60000) return excelSerialToDate(n);
    }
    // UAE statements are day-first. If one side is >12, that side is the day.
    const slash = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
    if (slash) {
      const [, a, b, y] = slash;
      const year = y!.length === 2 ? 2000 + parseInt(y!, 10) : parseInt(y!, 10);
      const first = parseInt(a!, 10);
      const second = parseInt(b!, 10);
      const day = first > 12 ? first : second > 12 ? second : first;
      const month = first > 12 ? second : second > 12 ? first : second;
      const d = new Date(Date.UTC(year, month - 1, day));
      if (
        !isNaN(d.getTime()) &&
        d.getUTCFullYear() === year &&
        d.getUTCMonth() === month - 1 &&
        d.getUTCDate() === day
      )
        return formatDate(d);
    }
    // ISO-ish
    const d = new Date(s);
    if (!isNaN(d.getTime())) return formatDate(d);
    return s;
  }
  return String(input);
}

export function parseAccountingNumber(input: unknown): number | null {
  if (typeof input === "number") return Number.isFinite(input) ? input : null;
  if (typeof input !== "string") return null;
  let s = input.trim();
  if (s === "") return null;
  let negative = false;
  // parenthetical negatives ($1,250.00) or (1250)
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  // currency prefixes
  s = s.replace(/^(AED|USD|EUR|GBP|SAR|QAR|KWD|BHD|OMR|\$|€|£|د\.إ)\s*/i, "");
  s = s.replace(/\s*(AED|USD|EUR|GBP|SAR|QAR|KWD|BHD|OMR)\s*$/i, "");
  s = s.replace(/,/g, "").replace(/%/g, "");
  // trailing minus
  if (/-$/.test(s)) {
    negative = true;
    s = s.slice(0, -1);
  }
  if (s.startsWith("-")) {
    negative = !negative;
    s = s.slice(1);
  }
  const n = Number(s);
  if (!Number.isFinite(n)) return null;
  return negative ? -n : n;
}

export function detectFormulaErrors(value: unknown): FormulaErrorCode | null {
  if (typeof value === "string" && (FORMULA_ERRORS as string[]).includes(value))
    return value as FormulaErrorCode;
  return null;
}

function cellFromRaw(v: CellValue | undefined, rawFormula?: string, sourceCell?: string): Cell {
  if (rawFormula) {
    const error = detectFormulaErrors(v);
    return {
      value: error ? error : (coerceValue(v) ?? null),
      raw: rawFormula,
      formula: rawFormula,
      result: error ? error : (coerceValue(v) ?? null),
      error: error ?? undefined,
      source: sourceCell
        ? { sourceId: sourceCell, sourceName: sourceCell, kind: "excel", cellRef: sourceCell }
        : undefined,
    };
  }
  const err = detectFormulaErrors(v);
  return {
    value: err ? err : (coerceValue(v) ?? null),
    raw: v ?? null,
    result: err ? err : (coerceValue(v) ?? null),
    error: err ?? undefined,
    source: sourceCell
      ? { sourceId: sourceCell, sourceName: sourceCell, kind: "excel", cellRef: sourceCell }
      : undefined,
  };
}

function coerceValue(v: CellValue | undefined): CellValue {
  if (v === undefined) return null;
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string") {
    const num = parseAccountingNumber(v);
    // keep original strings like dates/IDs; only convert pure numeric
    if (
      num !== null &&
      v.trim() !== "" &&
      /^[($]?-?[\d,.\s]+%?\)?$/.test(v.trim()) &&
      !/^\d{4}-\d{2}-\d{2}$/.test(v.trim())
    ) {
      return num;
    }
    return v;
  }
  return v ?? null;
}

function isBlankRow(row: CellValue[]): boolean {
  return row.every((c) => c === null || c === undefined || String(c).trim() === "");
}

function headerScore(row: CellValue[]): number {
  if (isBlankRow(row)) return -1;
  let score = 0;
  for (const c of row) {
    if (c === null || c === undefined || String(c).trim() === "") continue;
    const s = String(c).trim();
    if (/^(total|grand total|subtotal|sum)\b/i.test(s)) {
      score -= 2;
      continue;
    }
    if (
      /^(company|report|period|title|date range|generated|printed|statement|account name|account number)\b/i.test(
        s,
      )
    ) {
      score -= 1;
      continue;
    }
    // header-like: short text, not pure number
    if (!/^-?[\d,.\s$()%]+$/.test(s) && s.length <= 40) score += 1;
    if (
      /account|date|amount|debit|credit|vendor|merchant|description|category|code|name|net|gross|vat|total|balance|reference|payment|currency|trn/i.test(
        s,
      )
    )
      score += 1;
  }
  return score;
}

function detectHeaderRow(grid: CellValue[][]): number {
  let best = 0;
  let bestScore = -1;
  const limit = Math.min(20, grid.length);
  for (let i = 0; i < limit; i++) {
    const s = headerScore(grid[i] ?? []);
    if (s > bestScore) {
      bestScore = s;
      best = i;
    }
  }
  return best;
}

function extractHeaderMetadata(grid: CellValue[][], headerRow: number): Record<string, string> {
  const meta: Record<string, string> = {};
  for (let i = 0; i < headerRow; i++) {
    const row = grid[i] ?? [];
    const text = row
      .filter((c) => c !== null && String(c).trim() !== "")
      .map((c) => String(c).trim())
      .join(" ");
    if (!text) continue;
    const colon = text.match(/^(.+?):\s*(.+)$/);
    if (colon) meta[colon[1]!.trim()] = colon[2]!.trim();
    else if (!meta[`line_${i + 1}`]) meta[`line_${i + 1}`] = text;
  }
  return meta;
}

function isTotalRow(row: CellValue[]): boolean {
  const text = row
    .filter((c) => c !== null && String(c).trim() !== "")
    .map((c) => String(c).trim().toLowerCase());
  return (
    text.some((t) => /^(grand\s+total|subtotal|total|sum)\b/.test(t)) ||
    (text.length > 0 && text.every((t) => /total|subtotal/.test(t)))
  );
}

interface MergeRange {
  s: { r: number; c: number };
  e: { r: number; c: number };
}

function applyMerges(
  grid: CellValue[][],
  merges: MergeRange[],
): { grid: CellValue[][]; ranges: string[] } {
  const out = grid.map((r) => [...r]);
  const ranges: string[] = [];
  for (const m of merges) {
    const top = out[m.s.r]?.[m.s.c] ?? null;
    ranges.push(`${colLetter(m.s.c)}${m.s.r + 1}:${colLetter(m.e.c)}${m.e.r + 1}`);
    for (let r = m.s.r; r <= m.e.r; r++) {
      for (let c = m.s.c; c <= m.e.c; c++) {
        if (r === m.s.r && c === m.s.c) continue;
        if (!out[r]) out[r] = [];
        out[r]![c] = top;
      }
    }
  }
  return { grid: out, ranges };
}

function forwardFill(grid: CellValue[][], headerRow: number, headers: string[]): CellValue[][] {
  const out = grid.map((r) => [...r]);
  for (let c = 0; c < (out[headerRow + 1]?.length ?? 0); c++) {
    if (!shouldForwardFill(headers[c] ?? "")) continue;
    let last: CellValue = null;
    for (let r = headerRow + 1; r < out.length; r++) {
      const cur = out[r]?.[c];
      if (cur !== null && cur !== undefined && String(cur).trim() !== "") last = cur;
      else if (last !== null) out[r]![c] = last;
    }
  }
  return out;
}

function shouldForwardFill(header: string): boolean {
  const h = header.toLowerCase();
  if (
    /date|amount|debit|credit|balance|gross|net|vat|total|price|qty|quantity|invoice|receipt|reference|trn|currency/.test(
      h,
    )
  )
    return false;
  return /category|group|account|type|class|department|project|cost centre|cost center|segment|entity|supplier|vendor|merchant|description|item/.test(
    h,
  );
}

function colLetter(index: number): string {
  let n = index + 1;
  let s = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function sheetRange(ws: XLSX.WorkSheet): string {
  return ws["!ref"] ?? "A1";
}

function readGrid(ws: XLSX.WorkSheet): {
  grid: CellValue[][];
  rawFormulas: Record<string, string>;
  cellCount: number;
} {
  const range = XLSX.utils.decode_range(sheetRange(ws));
  const grid: CellValue[][] = [];
  const rawFormulas: Record<string, string> = {};
  for (let r = range.s.r; r <= range.e.r; r++) {
    const row: CellValue[] = [];
    for (let c = range.s.c; c <= range.e.c; c++) {
      const addr = XLSX.utils.encode_cell({ r, c });
      const cell = ws[addr];
      if (cell) {
        if (cell.f) rawFormulas[addr] = `=${cell.f}`;
        const v = cell.w !== undefined ? cell.w : cell.v;
        row.push(v === undefined ? null : (v as CellValue));
      } else row.push(null);
    }
    grid.push(row);
  }
  return { grid, rawFormulas, cellCount: grid.length };
}

function uniqueColumns(names: string[]): string[] {
  const seen = new Map<string, number>();
  return names.map((name, i) => {
    const base = name.trim() || `Column_${colLetter(i)}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}_${count + 1}`;
  });
}

function parseSheet(
  sheetName: string,
  ws: XLSX.WorkSheet,
  sheetId: string,
): { source: SourceSheet; cleaned: Sheet } {
  const { grid: rawGrid0, rawFormulas } = readGrid(ws);
  const merges = (ws["!merges"] ?? []) as MergeRange[];
  const { grid: mergedGrid, ranges } = applyMerges(rawGrid0, merges);
  const headerRow = detectHeaderRow(mergedGrid);
  const headerMetadata = extractHeaderMetadata(mergedGrid, headerRow);
  const headerCells = (mergedGrid[headerRow] ?? []).map((c) =>
    c === null ? "" : String(c).trim(),
  );
  const role = classifySheetRole(sheetName, headerCells);

  const filled = forwardFill(mergedGrid, headerRow, headerCells);
  const strippedTotalRows: number[] = [];
  const kept: Array<{ row: CellValue[]; sourceRow: number }> = [];
  filled.slice(headerRow + 1).forEach((row, idx) => {
    const sourceRow = headerRow + 1 + idx;
    if (isBlankRow(row)) return;
    if (isTotalRow(row)) strippedTotalRows.push(sourceRow);
    else kept.push({ row, sourceRow });
  });

  const columns = uniqueColumns(headerCells.map((c, i) => c || `Column_${colLetter(i)}`));
  // pad columns
  const maxCols = Math.max(columns.length, ...kept.map(({ row }) => row.length), 1);
  while (columns.length < maxCols) columns.push(`Column_${colLetter(columns.length)}`);

  const formulaErrors: Array<{ cell: string; code: FormulaErrorCode }> = [];
  for (const [addr, f] of Object.entries(rawFormulas)) {
    const cell = ws[addr];
    const err = detectFormulaErrors(cell?.w ?? cell?.v);
    if (err) formulaErrors.push({ cell: addr, code: err });
  }
  // also scan raw values for error strings
  filled.forEach((row, r) =>
    row.forEach((v, c) => {
      const err = detectFormulaErrors(v);
      if (err) formulaErrors.push({ cell: `${colLetter(c)}${r + 1}`, code: err });
    }),
  );

  const cleanedRows: Cell[][] = kept.map(({ row, sourceRow }) => {
    return columns.map((_, c) => {
      const v = row[c] ?? null;
      const addr = `${colLetter(c)}${sourceRow + 1}`;
      const rawFormula = rawFormulas[addr];
      const cell = cellFromRaw(v, rawFormula, `${sheetName}!${addr}`);
      // normalize dates in date-like columns
      const colName = columns[c] ?? "";
      if (/date/i.test(colName)) {
        const nd = normalizeDate(cell.value);
        cell.value = nd;
        cell.result = nd;
        cell.raw = cell.raw ?? nd;
      }
      // numeric normalization
      if (typeof cell.value === "string") {
        const num = parseAccountingNumber(cell.value);
        if (
          num !== null &&
          !/date|name|vendor|merchant|description|category|code|trn|id|reference|status|currency|payment|account/i.test(
            colName,
          ) &&
          cell.value.trim() !== ""
        ) {
          if (/^[($]?-?[\d,.\s]+%?\)?$/.test(cell.value.trim())) {
            cell.value = num;
            cell.result = num;
          }
        }
      }
      return cell;
    });
  });

  const source: SourceSheet = {
    id: sheetId,
    name: sheetName,
    role,
    rawGrid: rawGrid0,
    headerRow,
    headerMetadata,
    mergedRanges: ranges,
    formulaErrors,
    strippedTotalRows,
    rawFormulas,
  };

  const cleaned: Sheet = {
    id: `clean-${sheetId}`,
    name: sheetName,
    role,
    columns,
    rows: cleanedRows,
    sourceSheetId: sheetId,
    sourceName: sheetName,
    headerRow,
    headerMetadata,
    mergedRanges: ranges,
    strippedTotalRows,
  };

  return { source, cleaned };
}

export async function readWorkbook(file: File | Blob, fileName?: string): Promise<WorkbookInfo> {
  const name = fileName ?? (file instanceof File ? file.name : "workbook");
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, {
    type: "array",
    cellDates: false,
    cellFormula: true,
    cellNF: true,
    cellStyles: true,
    raw: true,
  });
  const sheets: SourceSheet[] = [];
  const cleanedSheets: Sheet[] = [];
  wb.SheetNames.forEach((sheetName, idx) => {
    const ws = wb.Sheets[sheetName]!;
    const { source, cleaned } = parseSheet(sheetName, ws, `${name}::${sheetName}::${idx}`);
    sheets.push(source);
    cleanedSheets.push(cleaned);
  });
  return { fileName: name, sheets, cleanedSheets };
}

export function parseCsvText(text: string, fileName = "data.csv"): WorkbookInfo {
  const wb = XLSX.read(text, { type: "string", raw: true });
  const sheetName = wb.SheetNames[0] ?? "Sheet1";
  const ws = wb.Sheets[sheetName]!;
  const { source, cleaned } = parseSheet(sheetName, ws, `${fileName}::${sheetName}::0`);
  return { fileName, sheets: [source], cleanedSheets: [cleaned] };
}
