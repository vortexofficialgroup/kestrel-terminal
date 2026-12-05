import { createContext, useCallback, useContext, useMemo, useReducer, type ReactNode } from "react";
import type { StatusFilter, Workspace, WorkspaceTab } from "@/lib/workspace";
import { cryptoRandomId, emptyWorkspace } from "@/lib/workspace";
import { cloneWorkspace } from "@/lib/demoScenarios";
import { recalculateWorkspace } from "@/lib/formulaEngine";
import { appendReceiptToWorkspace, type ReceiptExtraction } from "@/lib/receiptBookkeeper";
import { reconcileWorkspace } from "@/lib/reconciliation";

type Action =
  | { type: "load"; workspace: Workspace }
  | { type: "setActiveSheet"; id: string }
  | { type: "setTab"; tab: WorkspaceTab }
  | { type: "setFilter"; filter: StatusFilter }
  | { type: "selectCell"; sheetId: string; row: number; col: number }
  | { type: "editCell"; sheetId: string; row: number; col: number; raw: string }
  | { type: "toggleStep"; id: string }
  | { type: "setWhiteLabel"; value: boolean }
  | { type: "addReceipt"; extraction: ReceiptExtraction; imageUrl?: string }
  | { type: "setDiscrepancies"; discrepancies: Workspace["discrepancies"] }
  | { type: "reset" };

function reducer(ws: Workspace, action: Action): Workspace {
  switch (action.type) {
    case "load":
      return action.workspace;
    case "setActiveSheet":
      return { ...ws, activeSheetId: action.id };
    case "setTab": {
      const tab = action.tab;
      const name = tab;
      const sheet = ws.sheets.find((s) => s.name === name);
      return { ...ws, activeTab: tab, activeSheetId: sheet?.id ?? ws.activeSheetId };
    }
    case "setFilter":
      return { ...ws, statusFilter: action.filter };
    case "selectCell":
      return { ...ws, selectedCell: { sheetId: action.sheetId, row: action.row, col: action.col } };
    case "editCell": {
      const sheets = ws.sheets.map((s) => {
        if (s.id !== action.sheetId) return s;
        const rows = s.rows.map((r) => [...r]);
        while (rows.length <= action.row)
          rows.push(
            Array(s.columns.length)
              .fill(null)
              .map(() => ({ value: null })),
          );
        const row = rows[action.row]!;
        while (row.length <= action.col) row.push({ value: null });
        const trimmed = action.raw.trim();
        const cell = { ...row[action.col]! };
        if (trimmed.startsWith("=")) {
          cell.formula = trimmed;
          cell.raw = trimmed;
          cell.value = null;
        } else {
          cell.formula = undefined;
          cell.raw = trimmed;
          cell.value = trimmed === "" ? null : trimmed;
        }
        row[action.col] = cell;
        rows[action.row] = row;
        return { ...s, rows };
      });
      return { ...ws, sheets: recalculateWorkspace(sheets) };
    }
    case "toggleStep": {
      const step = ws.recipe.find((s) => s.id === action.id);
      if (!step) return ws;
      const enabled = !step.enabled;
      const snapshot = enabled ? step.afterSnapshot : step.beforeSnapshot;
      const sheetSet = enabled ? step.afterSheets : step.beforeSheets;
      const sourceSet = enabled ? step.afterSources : step.beforeSources;
      const discrepancies = enabled ? step.afterDiscrepancies : step.beforeDiscrepancies;
      const sheets = sheetSet
        ? (JSON.parse(JSON.stringify(sheetSet)) as typeof ws.sheets)
        : snapshot
          ? ws.sheets.map((sheet) =>
              sheet.id === snapshot.id
                ? (JSON.parse(JSON.stringify(snapshot)) as typeof sheet)
                : sheet,
            )
          : ws.sheets;
      return {
        ...ws,
        sources: sourceSet
          ? (JSON.parse(JSON.stringify(sourceSet)) as typeof ws.sources)
          : ws.sources,
        sheets: recalculateWorkspace(sheets),
        discrepancies: discrepancies ?? ws.discrepancies,
        recipe: ws.recipe.map((s) => (s.id === action.id ? { ...s, enabled } : s)),
      };
    }
    case "setWhiteLabel":
      return { ...ws, whiteLabel: action.value };
    case "addReceipt": {
      const beforeFlagged = ws.sheets.find((s) => s.name === "Flagged_Discrepancies");
      const reconciled = reconcileWorkspace(
        appendReceiptToWorkspace(ws, action.extraction, action.imageUrl),
      );
      const afterFlagged = reconciled.sheets.find((s) => s.name === "Flagged_Discrepancies");
      return {
        ...reconciled,
        recipe: [
          ...reconciled.recipe,
          {
            id: cryptoRandomId(),
            label: `Captured receipt ${action.extraction.receiptId} · ${action.extraction.merchantName}`,
            type: "capture",
            enabled: true,
            createdAt: new Date().toISOString(),
            beforeSheets: ws.sheets,
            afterSheets: reconciled.sheets,
            beforeSources: ws.sources,
            afterSources: reconciled.sources,
          },
          {
            id: cryptoRandomId(),
            label: "Reconciled captured receipt against the ledger",
            type: "reconciliation",
            enabled: true,
            createdAt: new Date().toISOString(),
            beforeSnapshot: beforeFlagged,
            afterSnapshot: afterFlagged,
            beforeDiscrepancies: ws.discrepancies,
            afterDiscrepancies: reconciled.discrepancies,
          },
        ],
      };
    }
    case "setDiscrepancies":
      return { ...ws, discrepancies: action.discrepancies };
    case "reset":
      return emptyWorkspace();
    default:
      return ws;
  }
}

interface Ctx {
  workspace: Workspace;
  dispatch: React.Dispatch<Action>;
  loadScenario: (ws: Workspace) => void;
  newEmptyWorkspace: () => void;
  snapReceipt: (extraction: ReceiptExtraction, imageUrl?: string) => void;
  setWhiteLabel: (v: boolean) => void;
}

const WorkspaceContext = createContext<Ctx | null>(null);

export function WorkspaceProvider({
  children,
  initial,
}: {
  children: ReactNode;
  initial?: Workspace;
}) {
  const [workspace, dispatch] = useReducer(reducer, initial ?? emptyWorkspace());
  const loadScenario = useCallback(
    (ws: Workspace) => dispatch({ type: "load", workspace: cloneWorkspace(ws) }),
    [],
  );
  const newEmptyWorkspace = useCallback(() => dispatch({ type: "reset" }), []);
  const snapReceipt = useCallback(
    (extraction: ReceiptExtraction, imageUrl?: string) =>
      dispatch({ type: "addReceipt", extraction, imageUrl }),
    [],
  );
  const setWhiteLabel = useCallback(
    (value: boolean) => dispatch({ type: "setWhiteLabel", value }),
    [],
  );
  const value = useMemo(
    () => ({ workspace, dispatch, loadScenario, newEmptyWorkspace, snapReceipt, setWhiteLabel }),
    [workspace, loadScenario, newEmptyWorkspace, snapReceipt, setWhiteLabel],
  );
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): Ctx {
  const v = useContext(WorkspaceContext);
  if (!v) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return v;
}
