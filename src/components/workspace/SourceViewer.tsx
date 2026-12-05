import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Cell, Sheet, SourceSheet, Workspace } from "@/lib/workspace";
import { renderPdfPages, type RenderedPage } from "@/lib/pdfRenderer";

export function SourceViewer({ workspace }: { workspace: Workspace }) {
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [pdfPages, setPdfPages] = useState<RenderedPage[]>([]);

  const sel = workspace.selectedCell;
  const activeSheet =
    workspace.sheets.find((s) => s.id === workspace.activeSheetId) ?? workspace.sheets[0];
  const selectedCell: Cell | undefined = sel ? activeSheet?.rows[sel.row]?.[sel.col] : undefined;
  const lineage = selectedCell?.source;

  const source = useMemo(() => {
    if (!lineage) return workspace.sources[workspace.sources.length - 1];
    return (
      workspace.sources.find(
        (s) =>
          s.id === lineage.sourceId || s.id === lineage.proofId || s.name === lineage.sourceName,
      ) ?? workspace.sources[workspace.sources.length - 1]
    );
  }, [lineage, workspace.sources]);

  // PDF rendering
  useEffect(() => {
    let cancelled = false;
    async function render() {
      if (!source?.pdfUrl) {
        setPdfPages([]);
        return;
      }
      try {
        const pages = await renderPdfPages(source.pdfUrl, 20, 1.2);
        if (!cancelled) setPdfPages(pages);
      } catch {
        if (!cancelled) setPdfPages([]);
      }
    }
    void render();
    return () => {
      cancelled = true;
    };
  }, [source?.pdfUrl]);

  const isReceipt = source?.kind === "receipt" || lineage?.kind === "receipt";
  const isPdf = source?.kind === "pdf" || lineage?.kind === "pdf";
  const isExcel =
    source?.kind === "excel" ||
    source?.kind === "csv" ||
    lineage?.kind === "excel" ||
    lineage?.kind === "csv";

  return (
    <section className="flex h-full flex-col border-r border-border bg-background/40">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="text-xs font-medium">Source Document Viewer</div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setZoom((z) => Math.max(25, z - 25))}
            aria-label="Zoom out"
          >
            <Minus className="size-3.5" />
          </Button>
          <span className="num w-12 text-center text-[11px]">{zoom}%</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setZoom((z) => Math.min(400, z + 25))}
            aria-label="Zoom in"
          >
            <Plus className="size-3.5" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setZoom(100)} aria-label="Fit">
            <Maximize2 className="size-3.5" />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-3">
        {isReceipt && (
          <ReceiptView
            imageUrl={source?.imageUrl}
            bboxes={lineage?.bbox ? [lineage.bbox] : []}
            zoom={zoom}
            label={lineage?.sourceName ?? source?.name}
          />
        )}
        {isPdf && (
          <PdfView
            pages={pdfPages}
            page={page}
            setPage={setPage}
            zoom={zoom}
            fallbackUrl={source?.pdfUrl}
            lineage={lineage}
          />
        )}
        {isExcel && (
          <RawSourceSheet
            sheet={findRawSheet(workspace, lineage)}
            highlightCell={lineage?.cellRef}
          />
        )}
        {!isReceipt && !isPdf && !isExcel && (
          <div className="flex h-full items-center justify-center text-center text-sm text-muted-foreground">
            <div>
              No source selected.
              <br />
              Click a cell in the grid to reveal visual citations.
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-border px-3 py-2 text-[10px] text-muted-foreground num">
        {lineage
          ? `${lineage.sourceName}${lineage.sheet ? ` · ${lineage.sheet}` : ""}${lineage.cellRef ? ` · ${lineage.cellRef}` : ""}${lineage.page ? ` · p.${lineage.page}` : ""}`
          : "No lineage"}
        {lineage?.confidence !== undefined && (
          <span className="ml-2 text-emerald">
            conf {Math.round((lineage.confidence ?? 0) * 100)}%
          </span>
        )}
      </div>
    </section>
  );
}

function ReceiptView({
  imageUrl,
  bboxes,
  zoom,
  label,
}: {
  imageUrl?: string;
  bboxes: Array<{ x: number; y: number; width: number; height: number; label: string }>;
  zoom: number;
  label?: string;
}) {
  return (
    <div className="mx-auto" style={{ width: `${zoom}%` }}>
      <div className="relative overflow-hidden rounded-lg border border-border bg-white">
        {imageUrl ? (
          <img src={imageUrl} alt={label ?? "receipt"} className="w-full" />
        ) : (
          <div className="flex aspect-[3/5] items-center justify-center text-sm text-muted-foreground">
            Receipt image
          </div>
        )}
        {/* glowing emerald bounding boxes */}
        {bboxes.map((b, i) => (
          <div
            key={i}
            className="pointer-events-none absolute rounded border-2 border-emerald shadow-[0_0_16px_oklch(0.7_0.15_163/70%)]"
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.width}%`,
              height: `${b.height}%`,
            }}
            title={b.label}
          >
            <span className="absolute -top-4 left-0 rounded bg-emerald px-1 text-[8px] text-white">
              {b.label}
            </span>
          </div>
        ))}
        {/* default merchant/trn/date/total boxes for receipts */}
        {bboxes.length === 0 && imageUrl && (
          <>
            <span className="pointer-events-none absolute left-[8%] top-[7%] h-[4%] w-[55%] rounded border-2 border-emerald shadow-[0_0_12px_oklch(0.7_0.15_163/60%)]" />
            <span className="pointer-events-none absolute left-[8%] top-[41%] h-[4%] w-[55%] rounded border-2 border-emerald shadow-[0_0_12px_oklch(0.7_0.15_163/60%)]" />
          </>
        )}
      </div>
      <div className="mt-2 text-[10px] text-muted-foreground num">{label}</div>
    </div>
  );
}

function PdfView({
  pages,
  page,
  setPage,
  zoom,
  fallbackUrl,
  lineage,
}: {
  pages: RenderedPage[];
  page: number;
  setPage: (n: number) => void;
  zoom: number;
  fallbackUrl?: string;
  lineage?: { page?: number };
}) {
  const cur = pages[page - 1];
  const total = pages.length || 1;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page <= 1}
        >
          <ChevronLeft className="size-3.5" />
        </Button>
        <span className="num text-[11px]">
          Page {page} / {total}
        </span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPage(Math.min(total, page + 1))}
          disabled={page >= total}
        >
          <ChevronRight className="size-3.5" />
        </Button>
        {lineage?.page && <span className="text-[10px] text-emerald">cited p.{lineage.page}</span>}
      </div>
      <div
        className="mx-auto overflow-hidden rounded-lg border border-border bg-white"
        style={{ width: `${zoom}%` }}
      >
        {cur ? (
          <img src={cur.dataUrl} alt={`page ${page}`} className="w-full" />
        ) : fallbackUrl ? (
          <iframe src={fallbackUrl} title="pdf" className="h-[600px] w-full" />
        ) : (
          <div className="flex aspect-[3/4] items-center justify-center text-sm text-muted-foreground">
            PDF page rendering…
          </div>
        )}
      </div>
    </div>
  );
}

function findRawSheet(
  ws: Workspace,
  lineage?: { sourceId?: string; sheet?: string },
): SourceSheet | undefined {
  for (const src of ws.sources) {
    for (const sh of src.sheets ?? []) {
      if (!lineage) return sh;
      if (sh.name === lineage.sheet || sh.id === lineage.sourceId || src.id === lineage.sourceId)
        return sh;
    }
  }
  return undefined;
}

function RawSourceSheet({ sheet, highlightCell }: { sheet?: SourceSheet; highlightCell?: string }) {
  if (!sheet)
    return <div className="text-sm text-muted-foreground">Raw Source Sheet Inspector</div>;
  return (
    <div className="overflow-auto rounded-lg border border-border">
      <div className="eyebrow border-b border-border px-2 py-1">
        Raw Source Sheet · header row {sheet.headerRow + 1} · {sheet.role}
      </div>
      <table className="num w-full border-collapse text-[10px]">
        <tbody>
          {sheet.rawGrid.map((row, r) => (
            <tr key={r}>
              <td className="border border-border bg-card px-1 text-muted-foreground">{r + 1}</td>
              {row.map((c, col) => {
                const addr = `${colLetter(col)}${r + 1}`;
                const isMerged = sheet.mergedRanges.some((m) => inRange(addr, m));
                const isHeader = r === sheet.headerRow;
                const isHighlight =
                  highlightCell === addr || (highlightCell?.endsWith(`!${addr}`) ?? false);
                return (
                  <td
                    key={col}
                    className={`border border-border px-1 ${isHeader ? "bg-emerald/20 font-semibold" : ""} ${isMerged ? "bg-amber/10" : ""} ${isHighlight ? "ring-2 ring-emerald bg-emerald/20" : ""}`}
                    title={sheet.rawFormulas[addr] ?? undefined}
                  >
                    {sheet.rawFormulas[addr] ?? (c === null ? "" : String(c))}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
function inRange(addr: string, range: string): boolean {
  /* simple membership */ return range.toUpperCase().includes(addr.toUpperCase());
}
