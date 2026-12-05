import type { Cell, SourceLineage } from "@/lib/workspace";
import { cellRef, rawCellDisplay, cellDisplay } from "@/lib/formulaEngine";

export function FormulaInspector({
  sheetId,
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
    <div className="flex flex-wrap items-center gap-2 border-b border-border bg-card/60 px-3 py-2 text-[11px]">
      <span className="num rounded border border-border bg-background px-2 py-0.5 font-semibold">
        {sheetName ? `${sheetName}!` : ""}
        {coord}
      </span>
      <span
        className="num max-w-[40%] truncate rounded border border-border bg-background px-2 py-0.5 text-muted-foreground"
        title={raw}
      >
        {raw || display || "—"}
      </span>
      <span className="text-muted-foreground">→</span>
      <span className="num text-foreground">{display || "—"}</span>
      {cell?.error && (
        <span className="rounded border border-amber/40 bg-amber/10 px-1.5 py-0.5 text-amber">
          {cell.error}
        </span>
      )}
      {lineage && (
        <span
          className="rounded border border-emerald/40 bg-emerald/10 px-1.5 py-0.5 text-emerald"
          title={lineage.sourceName}
        >
          {lineage.sourceName}
          {lineage.cellRef ? ` · ${lineage.cellRef}` : ""}
          {lineage.kind === "receipt" ? " · BBox Verified" : ""}
        </span>
      )}
      {conf !== undefined && (
        <span className="rounded border border-border px-1.5 py-0.5 text-muted-foreground">
          conf {Math.round(conf * 100)}%
        </span>
      )}
      {tax && (
        <span
          className={`rounded border px-1.5 py-0.5 ${tax.startsWith("Missing") || tax.startsWith("Full") ? "border-amber/40 bg-amber/10 text-amber" : "border-emerald/40 bg-emerald/10 text-emerald"}`}
        >
          {tax}
        </span>
      )}
      <span className="ml-auto text-muted-foreground">{sheetId}</span>
    </div>
  );
}
