import { Braces, Sparkles } from "lucide-react";
import type { Cell, SourceLineage } from "@/lib/workspace";
import { cellRef, rawCellDisplay, cellDisplay } from "@/lib/formulaEngine";
import { cn } from "@/lib/utils";

export function FormulaInspector({
  sheetName,
  row,
  col,
  cell,
}: {
  sheetId?: string;
  sheetName?: string;
  row?: number;
  col?: number;
  cell?: Cell;
}) {
  const coord = row !== undefined && col !== undefined ? `${cellRef(row, col)}` : "—";
  const raw = rawCellDisplay(cell);
  const display = cellDisplay(cell);
  const lineage: SourceLineage | undefined = cell?.source;
  const conf = cell?.confidence ?? lineage?.confidence;
  const tax = cell?.taxStatus ?? lineage?.taxStatus;

  return (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-white/8 bg-black/10 px-3 py-2 text-[10px]">
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-mint/20 bg-mint/[0.06] px-2 py-1 font-mono font-semibold text-mint">
        <Braces className="size-3" />
        {sheetName ? `${sheetName}!` : ""}
        {coord}
      </span>
      <span
        className="max-w-[34%] shrink-0 truncate rounded-full border border-white/8 bg-white/[0.025] px-2 py-1 font-mono text-muted-foreground"
        title={raw}
      >
        {raw || display || "—"}
      </span>
      <span className="shrink-0 text-muted-foreground/50">→</span>
      <span className="num shrink-0 font-medium text-foreground">{display || "—"}</span>
      {cell?.error && (
        <span className="shrink-0 rounded-full border border-amber/30 bg-amber/10 px-2 py-1 text-amber">
          {cell.error}
        </span>
      )}
      {lineage && (
        <span
          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-azure/20 bg-azure/[0.06] px-2 py-1 text-azure"
          title={lineage.sourceName}
        >
          <Sparkles className="size-2.5" />
          {lineage.sourceName}
          {lineage.cellRef ? ` · ${lineage.cellRef}` : ""}
          {lineage.kind === "receipt" ? " · bbox" : ""}
        </span>
      )}
      {conf !== undefined && (
        <span className="shrink-0 rounded-full border border-white/8 px-2 py-1 text-muted-foreground">
          {Math.round(conf * 100)}% conf
        </span>
      )}
      {tax && (
        <span
          className={cn(
            "shrink-0 rounded-full border px-2 py-1",
            tax.startsWith("Missing") || tax.startsWith("Full")
              ? "border-amber/25 bg-amber/[0.07] text-amber"
              : "border-mint/20 bg-mint/[0.06] text-mint",
          )}
        >
          {tax}
        </span>
      )}
    </div>
  );
}
