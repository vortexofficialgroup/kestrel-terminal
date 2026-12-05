import ExcelJS from "exceljs";
import type { Cell, Sheet, Workspace } from "@/lib/workspace";
import { JOURNAL_COLUMNS, RECEIPT_COLUMNS } from "@/lib/workspace";
import { cellDisplay, rawCellDisplay } from "@/lib/formulaEngine";
import { sheetByName } from "@/lib/workspace";

const EMERALD = "FF10B981";
const AMBER = "FFF59E0B";
const HEADER_FILL = "FF0C1220";
const HEADER_TEXT = "FFF1F5F9";
const BORDER = "FF1E293B";

export async function exportWorkbook(ws: Workspace): Promise<Blob> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Kestrel Terminal";
  workbook.created = new Date();
  workbook.calcProperties.fullCalcOnLoad = true;

  const master = sheetByName(ws, "Master_Reconciled_Ledger");
  const masterSheet = workbook.addWorksheet("Master_Reconciled_Ledger", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  writeSheet(masterSheet, master, [...RECEIPT_COLUMNS]);
  addMasterTotals(masterSheet, master);

  const journal = sheetByName(ws, "Bookkeeping_Journal_Import");
  const journalSheet = workbook.addWorksheet("Bookkeeping_Journal_Import", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  writeSheet(journalSheet, journal, [...JOURNAL_COLUMNS]);

  const flagged = workbook.addWorksheet("Flagged_Discrepancies", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  flagged.columns = [
    { header: "id", key: "id", width: 18 },
    { header: "kind", key: "kind", width: 24 },
    { header: "severity", key: "severity", width: 12 },
    { header: "message", key: "message", width: 60 },
    { header: "source", key: "source", width: 36 },
    { header: "sheetId", key: "sheetId", width: 18 },
    { header: "rowIndex", key: "rowIndex", width: 12 },
  ];
  styleHeader(flagged);
  for (const d of ws.discrepancies) {
    flagged.addRow({
      id: d.id,
      kind: d.kind,
      severity: d.severity,
      message: d.message,
      source: d.source
        ? `${d.source.sourceName}${d.source.cellRef ? `!${d.source.cellRef}` : ""}`
        : "",
      sheetId: d.sheetId ?? "",
      rowIndex: d.rowIndex ?? "",
    });
  }
  flagged.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, flagged.rowCount), column: 7 },
  };

  const vat = workbook.addWorksheet("VAT_&_Category_Summary", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  writeVatSummary(vat, master);

  const audit = workbook.addWorksheet("Source_Audit_Index", {
    views: [{ state: "frozen", ySplit: 1 }],
  });
  audit.columns = [
    { header: "proof_id", key: "proof_id", width: 24 },
    { header: "source_name", key: "source_name", width: 32 },
    { header: "kind", key: "kind", width: 12 },
    { header: "sheet", key: "sheet", width: 24 },
    { header: "cell_ref", key: "cell_ref", width: 24 },
    { header: "page", key: "page", width: 10 },
    { header: "bbox", key: "bbox", width: 28 },
    { header: "confidence", key: "confidence", width: 12 },
    { header: "tax_status", key: "tax_status", width: 32 },
  ];
  styleHeader(audit);
  let i = 1;
  for (const sheet of ws.sheets) {
    sheet.rows.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (!cell.source) return;
        const s = cell.source;
        audit.addRow({
          proof_id: s.proofId ?? s.sourceId ?? `row-${i++}`,
          source_name: s.sourceName,
          kind: s.kind,
          sheet: s.sheet ?? sheet.name,
          cell_ref: s.cellRef ?? `${colLetter(c)}${r + 2}`,
          page: s.page ?? "",
          bbox: s.bbox ? `${s.bbox.x},${s.bbox.y},${s.bbox.width},${s.bbox.height}` : "",
          confidence: cell.confidence ?? s.confidence ?? "",
          tax_status: cell.taxStatus ?? s.taxStatus ?? "",
        });
      }),
    );
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

export async function downloadWorkbook(
  ws: Workspace,
  fileName = "Kestrel_Terminal_Workbook.xlsx",
): Promise<void> {
  const blob = await exportWorkbook(ws);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function writeSheet(
  target: ExcelJS.Worksheet,
  sheet: Sheet | undefined,
  fallbackColumns: string[],
): void {
  const columns = sheet?.columns ?? fallbackColumns;
  target.columns = columns.map((c, i) => ({
    header: c,
    key: `c${i}`,
    width: Math.max(14, Math.min(48, c.length + 4)),
  }));
  styleHeader(target);
  if (sheet) {
    sheet.rows.forEach((row) => {
      const values = columns.map((_, c) => cellToXlsxValue(row[c]));
      target.addRow(values);
    });
  }
  target.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, target.rowCount), column: Math.max(1, columns.length) },
  };
}

function cellToXlsxValue(cell: Cell | undefined): ExcelJS.CellValue {
  if (!cell) return null;
  if (cell.formula) {
    return {
      formula: cell.formula.replace(/^=/, ""),
      result: cell.result ?? cell.value ?? null,
    } as ExcelJS.CellValue;
  }
  const v = cell.value;
  if (v === null || v === undefined) return null;
  return v;
}

function addMasterTotals(sheet: ExcelJS.Worksheet, master: Sheet | undefined): void {
  const rowCount = master?.rows.length ?? 0;
  if (rowCount <= 0) return;
  const last = rowCount + 1;
  const totalRow = sheet.addRow([]);
  const labelCell = totalRow.getCell(1);
  labelCell.value = "TOTALS";
  labelCell.font = { bold: true };
  const pairs: number[] = [
    findCol(sheet, "Net_Amount"),
    findCol(sheet, "VAT_5_Pct"),
    findCol(sheet, "Gross_Amount"),
  ];
  for (const col of pairs) {
    if (!col) continue;
    const letter = colLetter(col - 1);
    const sourceIndex = col - 1;
    const result = (master?.rows ?? []).reduce((sum, row) => {
      const value = row[sourceIndex]?.value;
      return sum + (typeof value === "number" && Number.isFinite(value) ? value : 0);
    }, 0);
    const c = totalRow.getCell(col);
    c.value = { formula: `SUM(${letter}2:${letter}${last})`, result } as ExcelJS.CellValue;
    c.numFmt = "#,##0.00";
    c.font = { bold: true, color: { argb: EMERALD } };
  }
}

function findCol(sheet: ExcelJS.Worksheet, header: string): number {
  const headerRow = sheet.getRow(1);
  for (let i = 1; i <= headerRow.cellCount; i++) {
    if (String(headerRow.getCell(i).value ?? "").toLowerCase() === header.toLowerCase()) return i;
  }
  return 0;
}

function writeVatSummary(sheet: ExcelJS.Worksheet, master: Sheet | undefined): void {
  sheet.columns = [
    { header: "Account_Code", key: "code", width: 14 },
    { header: "Account_Name", key: "name", width: 32 },
    { header: "Gross_Amount", key: "gross", width: 16 },
    { header: "Net_Amount", key: "net", width: 16 },
    { header: "VAT_5_Pct", key: "vat", width: 16 },
    { header: "Row_Count", key: "count", width: 12 },
  ];
  styleHeader(sheet);
  const accounts = [
    ["6100", "Office & Hardware"],
    ["6120", "Client Meals & Hospitality"],
    ["6210", "Ground Transport & Fuel"],
    ["6300", "Software & Cloud"],
    ["6400", "Utilities & Telecom"],
    ["6000", "General Expenses"],
  ];
  const masterName = "Master_Reconciled_Ledger";
  const codeIndex = master?.columns.indexOf("Account_Code") ?? -1;
  const grossIndex = master?.columns.indexOf("Gross_Amount") ?? -1;
  const netIndex = master?.columns.indexOf("Net_Amount") ?? -1;
  const vatIndex = master?.columns.indexOf("VAT_5_Pct") ?? -1;
  accounts.forEach(([code, name], idx) => {
    const row = idx + 2;
    const rows = (master?.rows ?? []).filter(
      (r) => String(r[codeIndex]?.value ?? "") === String(code),
    );
    const sum = (index: number) =>
      rows.reduce((total, r) => {
        const value = r[index]?.value;
        return total + (typeof value === "number" && Number.isFinite(value) ? value : 0);
      }, 0);
    sheet.addRow([
      code,
      name,
      {
        formula: `SUMIFS(${masterName}!K:K,${masterName}!G:G,A${row})`,
        result: sum(grossIndex),
      } as ExcelJS.CellValue,
      {
        formula: `SUMIFS(${masterName}!I:I,${masterName}!G:G,A${row})`,
        result: sum(netIndex),
      } as ExcelJS.CellValue,
      {
        formula: `SUMIFS(${masterName}!J:J,${masterName}!G:G,A${row})`,
        result: sum(vatIndex),
      } as ExcelJS.CellValue,
      {
        formula: `COUNTIFS(${masterName}!G:G,A${row})`,
        result: rows.length,
      } as ExcelJS.CellValue,
    ]);
    sheet.getRow(row).eachCell((c) => {
      c.numFmt = "#,##0.00";
    });
  });
  // total row with SUM
  const totalResult = (column: number) =>
    accounts.reduce((sum, _, idx) => {
      const value = sheet.getRow(idx + 2).getCell(column).result;
      return sum + (typeof value === "number" && Number.isFinite(value) ? value : 0);
    }, 0);
  const totalRow = sheet.addRow([
    "",
    "TOTAL",
    { formula: `SUM(C2:C${accounts.length + 1})`, result: totalResult(3) } as ExcelJS.CellValue,
    { formula: `SUM(D2:D${accounts.length + 1})`, result: totalResult(4) } as ExcelJS.CellValue,
    { formula: `SUM(E2:E${accounts.length + 1})`, result: totalResult(5) } as ExcelJS.CellValue,
    { formula: `SUM(F2:F${accounts.length + 1})`, result: totalResult(6) } as ExcelJS.CellValue,
  ]);
  totalRow.eachCell((c) => {
    c.font = { bold: true, color: { argb: EMERALD } };
  });
}

function styleHeader(sheet: ExcelJS.Worksheet): void {
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: HEADER_TEXT } };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: HEADER_FILL } };
  header.alignment = { vertical: "middle" };
  header.height = 22;
  header.eachCell((c) => {
    c.border = { bottom: { style: "thin", color: { argb: BORDER } } };
  });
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

// re-export for callers
export { rawCellDisplay, cellDisplay };
void AMBER;
