import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  AlertTriangle,
  ArrowDownUp,
  BookOpenCheck,
  PieChart,
  SlidersHorizontal,
  Table2,
} from "lucide-react";
import type { Sheet, StatusFilter, WorkspaceTab } from "@/lib/workspace";
import { cellDisplay, rawCellDisplay } from "@/lib/formulaEngine";
import { FormulaInspector } from "@/components/workspace/FormulaInspector";
import { SummaryFooter } from "@/components/workspace/SummaryFooter";
import { cn } from "@/lib/utils";

const FILTERS: StatusFilter[] = [
  "All Rows",
  "Reconciled / Valid",
  "Missing TRN / Tax Flag",
  "Unmatched / Discrepancies",
];

const TABS: Array<{ id: WorkspaceTab; short: string; icon: React.ReactNode }> = [
  { id: "Master_Reconciled_Ledger", short: "Ledger", icon: <BookOpenCheck className="size-3.5" /> },
  { id: "Bookkeeping_Journal_Import", short: "Journal", icon: <Table2 className="size-3.5" /> },
  {
    id: "Flagged_Discrepancies",
    short: "Exceptions",
    icon: <AlertTriangle className="size-3.5" />,
  },
  { id: "VAT_&_Category_Summary", short: "VAT summary", icon: <PieChart className="size-3.5" /> },
];

export function BookkeepingGrid({
  sheet,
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
  const sectionRef = useRef<HTMLElement>(null);

  const rows = useMemo(() => {
    if (!sheet) return [];
    let rs = sheet.rows.map((r, i) => ({ r, i }));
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
    if (!selected || !sheet || editing) return;
    const current = rows.findIndex(({ i }) => i === selected.row);
    let visibleIndex = current >= 0 ? current : 0;
    let col = selected.col;

    if (e.key === "ArrowDown") visibleIndex++;
    else if (e.key === "ArrowUp") visibleIndex--;
    else if (e.key === "PageDown") visibleIndex += 10;
    else if (e.key === "PageUp") visibleIndex -= 10;
    else if (e.key === "ArrowRight" || e.key === "Tab") col++;
    else if (e.key === "ArrowLeft") col--;
    else if (e.key === "Home") col = 0;
    else if (e.key === "End") col = sheet.columns.length - 1;
    else if (e.key === "Enter") {
      startEdit(selected.row, selected.col);
      e.preventDefault();
      return;
    } else if (e.key === "Escape") {
      setEditing(null);
      return;
    } else if (e.key === "Delete" || e.key === "Backspace") {
      onEdit(selected.row, selected.col, "");
      e.preventDefault();
      return;
    } else return;

    e.preventDefault();
    visibleIndex = Math.max(0, Math.min(Math.max(0, rows.length - 1), visibleIndex));
    col = Math.max(0, Math.min(sheet.columns.length - 1, col));
    const target = rows[visibleIndex];
    if (target) onSelect(target.i, col);
    sectionRef.current?.focus();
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
    <section
      ref={sectionRef}
      className="flex h-full min-h-0 flex-col overflow-hidden rounded-[26px] border border-white/9 bg-white/[0.03] backdrop-blur-2xl"
      onKeyDown={keyNav}
      tabIndex={0}
      aria-label="Bookkeeping grid"
    >
      <div className="flex items-center gap-2 border-b border-white/8 px-2 py-2">
        <div className="no-scrollbar flex flex-1 items-center gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTab(tab.id)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-medium transition-all duration-300",
                  active
                    ? "bg-white/10 text-foreground shadow-[inset_0_1px_0_0_oklch(1_0_0/10%)]"
                    : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
                )}
              >
                <span className={active ? "text-mint" : ""}>{tab.icon}</span>
                {tab.short}
              </button>
            );
          })}
        </div>
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-amber/15 bg-amber/[0.06] px-2.5 py-1 text-[10px] text-amber sm:inline-flex">
          <AlertTriangle className="size-3" />
          {flaggedCount} flagged
        </span>
      </div>

      <FormulaInspector
        sheetId={sheet?.id}
        sheetName={sheet?.name}
        row={selected?.row}
        col={selected?.col}
        cell={selCell}
      />

      <div className="flex flex-wrap items-center gap-2 border-b border-white/8 px-3 py-2">
        <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
          <SlidersHorizontal className="size-3.5" />
          Filter
        </div>
        <select
          value={statusFilter}
          onChange={(e) => onFilter(e.target.value as StatusFilter)}
          className="rounded-full border border-white/9 bg-black/20 px-2.5 py-1 text-[10px] outline-none transition-colors hover:border-white/18"
        >
          {FILTERS.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
        <span className="num rounded-full bg-white/[0.04] px-2 py-1 text-[9px] text-muted-foreground">
          {rows.length} rows
        </span>
        {sortCol !== null && (
          <button
            onClick={() => setSortCol(null)}
            className="inline-flex items-center gap-1 rounded-full border border-white/9 px-2 py-1 text-[9px] text-muted-foreground hover:text-foreground"
          >
            <ArrowDownUp className="size-3" /> Sorted · clear
          </button>
        )}
        <span className="ml-auto hidden font-mono text-[9px] uppercase tracking-wider text-muted-foreground md:inline">
          {sheet?.name}
        </span>
      </div>

      <div className="no-scrollbar flex-1 overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-[12px] leading-5 tabular-nums">
          <thead className="sticky top-0 z-10">
            <tr>
              <th className="sticky left-0 border-b border-white/10 bg-[oklch(0.18_0.015_275/96%)] px-2 py-2 text-center font-medium text-muted-foreground backdrop-blur-xl">
                #
              </th>
              {sheet?.columns.map((c, col) => (
                <th
                  key={col}
                  className="cursor-pointer whitespace-nowrap border-b border-white/10 bg-[oklch(0.18_0.015_275/96%)] px-2.5 py-2 text-left font-semibold text-muted-foreground backdrop-blur-xl transition-colors hover:text-foreground"
                  onClick={() => {
                    setSortCol(col);
                    setSortDir((d) => (sortCol === col ? (d === 1 ? -1 : 1) : 1));
                  }}
                >
                  {c}
                  <span className="ml-1 text-[8px] text-mint">
                    {sortCol === col ? (sortDir === 1 ? "▲" : "▼") : ""}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ r, i }) => (
              <tr
                key={i}
                className={cn("group transition-colors", selected?.row === i && "bg-mint/[0.045]")}
              >
                <td
                  className={cn(
                    "sticky left-0 border-b border-white/5 bg-[oklch(0.18_0.015_275/92%)] px-2 py-1.5 text-center text-[9px] text-muted-foreground backdrop-blur-xl",
                    selected?.row === i && "text-mint",
                  )}
                >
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
                  const lowConfidence =
                    !isFlag &&
                    typeof cell?.confidence === "number" &&
                    cell.confidence < 0.75 &&
                    cell.value !== null;
                  return (
                    <td
                      key={col}
                      onClick={() => {
                        onSelect(i, col);
                        sectionRef.current?.focus();
                      }}
                      onDoubleClick={() => startEdit(i, col)}
                      className={cn(
                        "cursor-text border-b border-white/5 px-2.5 py-1.5 transition-colors group-hover:bg-white/[0.022]",
                        isSel && "bg-mint/[0.09] ring-1 ring-inset ring-mint/45",
                        isFlag && "bg-amber/[0.06]",
                        lowConfidence && "bg-amber/[0.045] ring-1 ring-inset ring-amber/20",
                        cell?.error && "text-amber",
                      )}
                      title={`${rawCellDisplay(cell)}${
                        typeof cell?.confidence === "number"
                          ? ` · ${Math.round(cell.confidence * 100)}% confidence`
                          : ""
                      }`}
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
                          className="w-full rounded-md border border-mint/35 bg-black/40 px-1.5 py-0.5 outline-none ring-2 ring-mint/10"
                        />
                      ) : (
                        <span className={typeof cell?.value === "number" ? "tabular-nums" : ""}>
                          {cellDisplay(cell)}
                        </span>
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
                  className="px-4 py-14 text-center text-muted-foreground"
                >
                  <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-white/[0.04]">
                    <Table2 className="size-5" />
                  </div>
                  <div className="mt-3 text-xs">No rows in this view.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <SummaryFooter sheet={sheet} filteredRowCount={rows.length} rows={rows.map(({ r }) => r)} />
    </section>
  );
}
