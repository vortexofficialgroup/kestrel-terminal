import { useMemo, useState, type KeyboardEvent } from "react";
import type { Cell, Sheet, StatusFilter, WorkspaceTab } from "@/lib/workspace";
import { cellDisplay, rawCellDisplay } from "@/lib/formulaEngine";
import { FormulaInspector } from "@/components/workspace/FormulaInspector";
import { SummaryFooter } from "@/components/workspace/SummaryFooter";

const FILTERS: StatusFilter[] = [
  "All Rows",
  "Reconciled / Valid",
  "Missing TRN / Tax Flag",
  "Unmatched / Discrepancies",
];
const TABS: WorkspaceTab[] = [
  "Master_Reconciled_Ledger",
  "Bookkeeping_Journal_Import",
  "Flagged_Discrepancies",
  "VAT_&_Category_Summary",
];

export function BookkeepingGrid({
  sheet,
  sheets,
  activeTab,
  onTab,
  statusFilter,
  onFilter,
  selected,
  onSelect,
  onEdit,
  flaggedCount,
}: {
  sheet?: Sheet;
  sheets: Sheet[];
  activeTab: WorkspaceTab;
  onTab: (t: WorkspaceTab) => void;
  statusFilter: StatusFilter;
  onFilter: (f: StatusFilter) => void;
  selected?: { sheetId: string; row: number; col: number };
  onSelect: (row: number, col: number) => void;
  onEdit: (row: number, col: number, raw: string) => void;
  flaggedCount: number;
}) {
  const [sortCol, setSortCol] = useState<number | null>(null);
  const [sortDir, setSortDir] = useState<1 | -1>(1);
  const [editing, setEditing] = useState<{ row: number; col: number } | null>(null);
  const [draft, setDraft] = useState("");

  const rows = useMemo(() => {
    if (!sheet) return [];
    let rs = sheet.rows.map((r, i) => ({ r, i }));
    // status filter
    if (statusFilter !== "All Rows") {
      const statusIdx = sheet.columns.indexOf("Bookkeeping_&_Tax_Status");
      rs = rs.filter(({ r }) => {
        const s = String(r[statusIdx]?.value ?? "");
        if (statusFilter === "Reconciled / Valid")
          return s.startsWith("Valid") || s === "Reconciled";
        if (statusFilter === "Missing TRN / Tax Flag")
          return s.startsWith("Missing") || s.startsWith("Full");
        if (statusFilter === "Unmatched / Discrepancies")
          return (
            s.toLowerCase().includes("unmatched") ||
            s.toLowerCase().includes("discrep") ||
            r.some((c) => c.error)
          );
        return true;
      });
    }
    if (sortCol !== null) {
      rs = [...rs].sort((a, b) => {
        const av = cellDisplay(a.r[sortCol]);
        const bv = cellDisplay(b.r[sortCol]);
        const an = Number(av.replace(/,/g, ""));
        const bn = Number(bv.replace(/,/g, ""));
        if (!isNaN(an) && !isNaN(bn)) return (an - bn) * sortDir;
        return av.localeCompare(bv) * sortDir;
      });
    }
    return rs;
  }, [sheet, statusFilter, sortCol, sortDir]);

  const selCell = selected && sheet ? sheet.rows[selected.row]?.[selected.col] : undefined;

  function keyNav(e: KeyboardEvent) {
    if (!selected || !sheet) return;
    let { row, col } = selected;
    if (e.key === "ArrowDown") row++;
    else if (e.key === "ArrowUp") row--;
    else if (e.key === "ArrowRight") col++;
    else if (e.key === "ArrowLeft") col--;
    else if (e.key === "Enter") {
      startEdit(selected.row, selected.col);
      e.preventDefault();
      return;
    } else return;
    e.preventDefault();
    row = Math.max(0, row);
    col = Math.max(0, Math.min(sheet.columns.length - 1, col));
    onSelect(row, col);
  }

  function startEdit(row: number, col: number) {
    setEditing({ row, col });
    setDraft(rawCellDisplay(sheet?.rows[row]?.[col]));
  }
  function commit() {
    if (!editing) return;
    onEdit(editing.row, editing.col, draft);
    setEditing(null);
  }

  return (
    <section className="flex h-full flex-col" onKeyDown={keyNav} tabIndex={0}>
      {/* tabs */}
      <div className="flex items-center gap-1 border-b border-border px-2 py-1">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => onTab(t)}
            className={`rounded-md px-2 py-1 text-[11px] ${activeTab === t ? "bg-emerald/15 text-emerald" : "text-muted-foreground hover:bg-background"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <FormulaInspector
        sheetId={sheet?.id}
        sheetName={sheet?.name}
        row={selected?.row}
        col={selected?.col}
        cell={selCell}
      />

      <div className="flex flex-wrap items-center gap-2 border-b border-border px-2 py-1.5">
        <select
          value={statusFilter}
          onChange={(e) => onFilter(e.target.value as StatusFilter)}
          className="rounded-md border border-border bg-background px-2 py-1 text-[11px]"
        >
          {FILTERS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <span className="text-[10px] text-muted-foreground">{rows.length} rows</span>
        <span className="ml-auto text-[10px] text-amber">{flaggedCount} flagged</span>
      </div>

      <div className="flex-1 overflow-auto">
        <table className="num w-full border-collapse text-[11px]">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className="border border-border bg-card px-1 py-1 text-muted-foreground">#</th>
              {sheet?.columns.map((c, col) => (
                <th
                  key={col}
                  className="cursor-pointer border border-border bg-card px-2 py-1 text-left font-semibold"
                  onClick={() => {
                    setSortCol(col);
                    setSortDir((d) => (sortCol === col ? (d === 1 ? -1 : 1) : 1));
                  }}
                >
                  {c}
                  {sortCol === col ? (sortDir === 1 ? " ▲" : " ▼") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ r, i }) => (
              <tr
                key={i}
                className={selected?.row === i ? "bg-emerald/10" : "hover:bg-background/60"}
              >
                <td className="border border-border bg-card px-1 text-center text-muted-foreground">
                  {i + 1}
                </td>
                {sheet!.columns.map((_, col) => {
                  const cell = r[col];
                  const isSel = selected?.row === i && selected?.col === col;
                  const isEditing = editing?.row === i && editing?.col === col;
                  const isFlag =
                    cell?.error ||
                    (cell?.taxStatus?.startsWith("Missing") ?? false) ||
                    (cell?.taxStatus?.startsWith("Full") ?? false);
                  return (
                    <td
                      key={col}
                      onClick={() => onSelect(i, col)}
                      onDoubleClick={() => startEdit(i, col)}
                      className={`cursor-text border border-border px-2 py-1 ${isSel ? "ring-2 ring-emerald ring-inset" : ""} ${isFlag ? "bg-amber/10" : ""} ${cell?.error ? "text-amber" : ""}`}
                      title={rawCellDisplay(cell)}
                    >
                      {isEditing ? (
                        <input
                          autoFocus
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          onBlur={commit}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") commit();
                            if (e.key === "Escape") setEditing(null);
                          }}
                          className="w-full bg-background px-1 py-0.5 outline-none"
                        />
                      ) : (
                        cellDisplay(cell)
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={(sheet?.columns.length ?? 1) + 1}
                  className="px-3 py-6 text-center text-muted-foreground"
                >
                  No rows.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <SummaryFooter sheet={sheet} filteredRowCount={rows.length} />
    </section>
  );
}
