import {
  CHART_OF_ACCOUNTS,
  type Cell,
  type Sheet,
  type Workspace,
  cryptoRandomId,
} from "@/lib/workspace";
import {
  applyCellEdit,
  cellRef,
  evaluateFormula,
  isFormulaError,
  recalculateSheet,
} from "@/lib/formulaEngine";
import { normalizeDate, parseAccountingNumber } from "@/lib/excelParser";
import { reconcileWorkspace } from "@/lib/reconciliation";

export interface CommandResult {
  workspace: Workspace;
  message: string;
  stepLabel: string;
}

function addStep(
  ws: Workspace,
  label: string,
  type: string,
  before?: Sheet,
  after?: Sheet,
): Workspace {
  const step = {
    id: cryptoRandomId(),
    label,
    type,
    enabled: true,
    createdAt: new Date().toISOString(),
    beforeSnapshot: before,
    afterSnapshot: after,
  };
  return { ...ws, recipe: [...ws.recipe, step], commandHistory: [...ws.commandHistory, label] };
}

function activeSheet(ws: Workspace): Sheet | undefined {
  return ws.sheets.find((s) => s.id === ws.activeSheetId) ?? ws.sheets[0];
}

function setSheet(ws: Workspace, sheet: Sheet): Workspace {
  return { ...ws, sheets: ws.sheets.map((s) => (s.id === sheet.id ? sheet : s)) };
}

const VAT_STATUS_MISSING = "Missing TRN — Input VAT Blocked";
const VAT_STATUS_OK = "Valid Simplified Tax Invoice";
const VAT_STATUS_FULL = "Full Tax Invoice Required (>10k AED)";

export function classifyAccount(text: string): { code: string; name: string; label: string } {
  const t = text.toLowerCase();
  if (/taxi|rta|uber|careem|transport|fuel|petrol|salik|parking/.test(t))
    return CHART_OF_ACCOUNTS.find((a) => a.code === "6210")!;
  if (/lunch|dinner|meal|hospitality|restaurant|cafe|coffee|difc/.test(t))
    return CHART_OF_ACCOUNTS.find((a) => a.code === "6120")!;
  if (/aws|cloud|software|saas|subscription|microsoft|adobe|invoice/.test(t))
    return CHART_OF_ACCOUNTS.find((a) => a.code === "6300")!;
  if (/utilities|telecom|internet|phone|dewa|etisalat|du/.test(t))
    return CHART_OF_ACCOUNTS.find((a) => a.code === "6400")!;
  if (/office|hardware|carrefour|supplies|equipment/.test(t))
    return CHART_OF_ACCOUNTS.find((a) => a.code === "6100")!;
  return CHART_OF_ACCOUNTS.find((a) => a.code === "6000")!;
}

export function evaluateUaeVatStatus(trn: string, gross: number, currency = "AED"): string {
  const digits = trn.replace(/\D/g, "");
  const hasTrn = /^\d{15}$/.test(digits) && !/^0+$/.test(digits);
  if (gross > 10000 && currency.toUpperCase() === "AED") return VAT_STATUS_FULL;
  if (!hasTrn) return VAT_STATUS_MISSING;
  return VAT_STATUS_OK;
}

export function applyNaturalLanguageCommand(ws: Workspace, prompt: string): CommandResult {
  const p = prompt.trim();
  const lower = p.toLowerCase();
  const before = activeSheet(ws);
  if (!before) return { workspace: ws, message: "No active sheet.", stepLabel: p };

  // Direct formula injection: `=ROUND(K2/1.05,2)` etc. or "set I14 to =SUM(...)"
  const formulaMatch = p.match(/(?:set\s+([A-Z]+\d+)\s+to\s+|apply\s+)?(=\S.*)$/i);
  if (formulaMatch && formulaMatch[1] && formulaMatch[1].startsWith("=")) {
    // "set I14 to =..."
    const refMatch = p.match(/set\s+([A-Za-z]+\d+)\s+to\s+(=.*)$/i);
    if (refMatch) {
      const ref = refMatch[1]!;
      const formula = refMatch[2]!;
      const m = ref.match(/^([A-Za-z]+)(\d+)$/)!;
      const col = columnIndex(m[1]!);
      const row = parseInt(m[2]!, 10) - 1;
      const next = applyCellEdit(before, row, col, formula, (name) =>
        ws.sheets.find((s) => s.name === name),
      );
      const after = next;
      const out = setSheet(ws, after);
      return {
        workspace: addStep(out, `Set ${ref} to ${formula}`, "formula", before, after),
        message: `Applied ${formula}`,
        stepLabel: p,
      };
    }
  }
  if (p.startsWith("=")) {
    // apply formula to selected cell or append formula note
    const sel = ws.selectedCell;
    const sheet = before;
    if (sel && sel.sheetId === sheet.id) {
      const next = applyCellEdit(sheet, sel.row, sel.col, p, (name) =>
        ws.sheets.find((s) => s.name === name),
      );
      const out = setSheet(ws, next);
      return {
        workspace: addStep(out, `Formula ${p}`, "formula", before, next),
        message: `Applied ${p}`,
        stepLabel: p,
      };
    }
  }

  // Categorize receipts into Chart of Accounts
  if (/categorize|chart of accounts|bookkeeping categor/.test(lower)) {
    let sheet = before;
    const cols = sheet.columns;
    const merchantIdx = cols.findIndex((c) => /merchant|vendor|name/i.test(c));
    const summaryIdx = cols.findIndex((c) => /item|summary|description/i.test(c));
    const acctCodeIdx = cols.findIndex((c) => /account_code|account code/i.test(c));
    const acctNameIdx = cols.findIndex((c) =>
      /bookkeeping_category|account name|category/i.test(c),
    );
    if (acctCodeIdx >= 0) {
      const rows = sheet.rows.map((row) => {
        const text = `${cellStr(row[merchantIdx])} ${cellStr(row[summaryIdx])} ${cellStr(row[acctNameIdx])}`;
        const acct = classifyAccount(text);
        const next = row.map((c) => ({ ...c }));
        while (next.length <= Math.max(acctCodeIdx, acctNameIdx)) next.push({ value: null });
        next[acctCodeIdx] = {
          ...next[acctCodeIdx]!,
          value: acct.code,
          result: acct.code,
          raw: acct.code,
        };
        if (acctNameIdx >= 0)
          next[acctNameIdx] = {
            ...next[acctNameIdx]!,
            value: acct.label,
            result: acct.label,
            raw: acct.label,
          };
        return next;
      });
      sheet = { ...sheet, rows };
    }
    const out = setSheet(ws, sheet);
    return {
      workspace: addStep(
        out,
        "Categorize receipts into Chart of Accounts",
        "categorization",
        before,
        sheet,
      ),
      message: "Categorized into Chart of Accounts.",
      stepLabel: p,
    };
  }

  // Extract 5% UAE VAT & flag missing TRNs
  if (/uae vat|5%|flag missing trn|extract.*vat|input vat/.test(lower)) {
    let sheet = before;
    const cols = sheet.columns;
    const grossIdx = cols.findIndex((c) => /gross/i.test(c));
    const netIdx = cols.findIndex((c) => /net_amount|net amount/i.test(c));
    const vatIdx = cols.findIndex((c) => /vat_5|vat amount|vat/i.test(c));
    const trnIdx = cols.findIndex((c) => /trn/i.test(c));
    const statusIdx = cols.findIndex((c) => /bookkeeping.*tax.*status|tax_status|status/i.test(c));
    if (grossIdx >= 0 && netIdx >= 0 && vatIdx >= 0) {
      const rows = sheet.rows.map((row, i) => {
        const next = row.map((c) => ({ ...c }));
        const gross = number(cellStr(row[grossIdx]));
        const excelRow = i + 2;
        const netFormula = `=ROUND(${cellRef(excelRow - 1, grossIdx)}/1.05, 2)`;
        const vatFormula = `=ROUND(${cellRef(excelRow - 1, grossIdx)}-${cellRef(excelRow - 1, netIdx)}, 2)`;
        next[netIdx] = setFormula(
          next[netIdx],
          netFormula,
          evaluateFormula(netFormula, { ...sheet, rows }),
        );
        next[vatIdx] = setFormula(
          next[vatIdx],
          vatFormula,
          evaluateFormula(vatFormula, { ...sheet, rows }),
        );
        const trn = trnIdx >= 0 ? cellStr(row[trnIdx]) : "";
        if (statusIdx >= 0) {
          const status = evaluateUaeVatStatus(
            trn,
            gross,
            cellStr(row[cols.findIndex((c) => /currency/i.test(c))]) || "AED",
          );
          next[statusIdx] = {
            ...next[statusIdx]!,
            value: status,
            result: status,
            raw: status,
            taxStatus: status as Cell["taxStatus"],
          };
        }
        return next;
      });
      sheet = recalculateSheet({ ...sheet, rows }, (name) =>
        ws.sheets.find((s) => s.name === name),
      );
    }
    const out = setSheet(ws, sheet);
    return {
      workspace: addStep(out, "Extract 5% UAE VAT & flag missing TRNs", "vat", before, sheet),
      message: "Calculated Net + 5% VAT; flagged TRN issues.",
      stepLabel: p,
    };
  }

  // Calculate variance between two named amount columns.
  if (/variance|difference/.test(lower)) {
    const termA = /stripe|payout|gateway|settlement/.test(lower)
      ? /net payout|payout|gateway|settlement|net/i
      : null;
    const termB = /bank|deposit|credit/.test(lower) ? /bank credit|bank|deposit|credit/i : null;
    if (termA && termB) {
      const target = findSheetForColumns(ws, termA, termB) ?? before;
      const left = target.columns.findIndex((c) => termA.test(c));
      const right = target.columns.findIndex((c) => termB.test(c) && c !== target.columns[left]);
      if (left >= 0 && right >= 0) {
        let sheet = { ...target, rows: target.rows.map((r) => r.map((c) => ({ ...c }))) };
        let varianceIdx = sheet.columns.findIndex((c) => /variance/i.test(c));
        if (varianceIdx < 0) {
          varianceIdx = sheet.columns.length;
          sheet = {
            ...sheet,
            columns: [...sheet.columns, "Variance"],
            rows: sheet.rows.map((row) => [...row, { value: null }]),
          };
        }
        sheet.rows = sheet.rows.map((row, i) => {
          const next = [...row];
          const formula = `=ROUND(${cellRef(i + 1, left)}-${cellRef(i + 1, right)}, 2)`;
          next[varianceIdx] = {
            ...next[varianceIdx]!,
            formula,
            raw: formula,
            value: null,
            result: null,
          };
          return next;
        });
        sheet = recalculateSheet(sheet, (name) => ws.sheets.find((s) => s.name === name));
        const out = setSheet(ws, sheet);
        return {
          workspace: addStep(
            out,
            `Variance = ${sheet.columns[left]} − ${sheet.columns[right]}`,
            "formula",
            target,
            sheet,
          ),
          message: `Wrote inspectable variance formulas in ${sheet.columns[varianceIdx]}.`,
          stepLabel: p,
        };
      }
    }
  }

  // Match receipts & card charges against bank statement.
  if (/match receipts|card charges|reconcil|against bank/.test(lower)) {
    const reconciled = reconcileWorkspace(ws);
    const beforeFlagged = ws.sheets.find((s) => s.name === "Flagged_Discrepancies");
    const afterFlagged = reconciled.sheets.find((s) => s.name === "Flagged_Discrepancies");
    const step = {
      id: cryptoRandomId(),
      label: "Match receipts, card charges and bank debits (±3 days)",
      type: "reconciliation",
      enabled: true,
      createdAt: new Date().toISOString(),
      beforeSnapshot: beforeFlagged,
      afterSnapshot: afterFlagged,
      beforeDiscrepancies: ws.discrepancies,
      afterDiscrepancies: reconciled.discrepancies,
    };
    return {
      workspace: {
        ...reconciled,
        activeTab: "Flagged_Discrepancies" as const,
        activeSheetId:
          afterFlagged?.id ??
          reconciled.sheets.find((s) => s.name === "Flagged_Discrepancies")?.id ??
          "sheet-flagged",
        recipe: [...reconciled.recipe, step],
        commandHistory: [...reconciled.commandHistory, p],
      },
      message: `${reconciled.discrepancies.length} exception${reconciled.discrepancies.length === 1 ? "" : "s"} isolated.`,
      stepLabel: p,
    };
  }

  // Fix broken Excel formulas & normalize dates
  if (/fix broken|repair formula|normalize dates|#ref|#div|#value|#n\/a/.test(lower)) {
    let sheet = before;
    const rows = sheet.rows.map((row) =>
      row.map((c) => {
        if (c.error || (typeof c.value === "string" && isFormulaError(c.value))) {
          const next = { ...c };
          if (c.formula) {
            // attempt re-eval; if still error, neutralize to 0 for broken refs
            const r = evaluateFormula(c.formula, sheet);
            if (isFormulaError(r)) {
              next.formula = undefined;
              next.value = 0;
              next.result = 0;
              next.raw = 0;
              next.error = undefined;
            } else {
              next.result = r as Cell["result"];
              next.value = r as Cell["value"];
              next.error = undefined;
            }
          } else {
            next.value = 0;
            next.result = 0;
            next.raw = 0;
            next.error = undefined;
          }
          return next;
        }
        if (typeof c.value === "string" && looksLikeDate(c.value)) {
          const d = normalizeDate(c.value);
          return { ...c, value: d, result: d, raw: d };
        }
        return c;
      }),
    );
    sheet = { ...sheet, rows };
    const out = setSheet(ws, sheet);
    return {
      workspace: addStep(
        out,
        "Fix broken Excel formulas & normalize dates",
        "repair",
        before,
        sheet,
      ),
      message: "Repaired formula errors; normalized dates.",
      stepLabel: p,
    };
  }

  // Strip duplicate subtotal rows
  if (/duplicate|subtotal|grand total/.test(lower)) {
    let sheet = before;
    const seen = new Set<string>();
    const rows = sheet.rows.filter((row) => {
      const key = row.map((c) => cellStr(c)).join("|");
      if (/total|subtotal/i.test(key)) return false;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    sheet = { ...sheet, rows };
    const out = setSheet(ws, sheet);
    return {
      workspace: addStep(out, "Strip duplicate subtotal rows", "cleanup", before, sheet),
      message: "Removed duplicate subtotal rows.",
      stepLabel: p,
    };
  }

  return {
    workspace: ws,
    message: `No deterministic rule matched “${p}”. Nothing was changed.`,
    stepLabel: p,
  };
}

function findSheetForColumns(ws: Workspace, left: RegExp, right: RegExp): Sheet | undefined {
  return ws.sheets.find((sheet) => {
    const leftIndex = sheet.columns.findIndex((c) => left.test(c));
    const rightIndex = sheet.columns.findIndex(
      (c) => right.test(c) && c !== sheet.columns[leftIndex],
    );
    return leftIndex >= 0 && rightIndex >= 0;
  });
}

function cellStr(c: Cell | undefined): string {
  return c ? String(c.value ?? c.raw ?? "") : "";
}
function number(s: string): number {
  return parseAccountingNumber(s) ?? 0;
}
function looksLikeDate(s: string): boolean {
  return /\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{2,4}|\d{5}/.test(s);
}
function setFormula(c: Cell | undefined, formula: string, result: unknown): Cell {
  const cell = c ?? { value: null };
  return {
    ...cell,
    formula,
    raw: formula,
    result: result as Cell["result"],
    value: result as Cell["value"],
    error: isFormulaError(result) ? (result as Cell["error"]) : undefined,
  };
}
function columnIndex(col: string): number {
  let n = 0;
  const s = col.toUpperCase();
  for (let i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64);
  return n - 1;
}
