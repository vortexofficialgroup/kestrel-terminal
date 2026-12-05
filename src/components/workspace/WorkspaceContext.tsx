import { createContext, useCallback, useContext, useMemo, useReducer, type ReactNode } from "react";
import type { StatusFilter, Workspace, WorkspaceTab } from "@/lib/workspace";
import { emptyWorkspace } from "@/lib/workspace";
import { cloneWorkspace } from "@/lib/demoScenarios";
import { recalculateWorkspace } from "@/lib/formulaEngine";
import { appendReceiptToWorkspace, type ReceiptExtraction } from "@/lib/receiptBookkeeper";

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
    case "toggleStep":
      return {
        ...ws,
        recipe: ws.recipe.map((s) => (s.id === action.id ? { ...s, enabled: !s.enabled } : s)),
      };
    case "setWhiteLabel":
      return { ...ws, whiteLabel: action.value };
    case "addReceipt":
      return appendReceiptToWorkspace(ws, action.extraction, action.imageUrl);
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
