import { useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileSearch,
  FileText,
  Image as ImageIcon,
  Maximize2,
  Minus,
  Plus,
  ScanLine,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { BoundingBox, Cell, SourceSheet, Workspace } from "@/lib/workspace";
import { renderPdfPages, type RenderedPage } from "@/lib/pdfRenderer";
import { cn } from "@/lib/utils";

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

  useEffect(() => {
    if (lineage?.kind === "pdf" && lineage.page) setPage(lineage.page);
  }, [lineage?.kind, lineage?.page]);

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
  const sourceIcon = isReceipt ? (
    <ImageIcon className="size-3.5" />
  ) : isPdf ? (
    <FileText className="size-3.5" />
  ) : (
    <FileSpreadsheet className="size-3.5" />
  );

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-[26px] border border-white/9 bg-white/[0.03] backdrop-blur-2xl">
      <div className="flex items-center justify-between gap-2 border-b border-white/8 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-azure/10 text-azure ring-1 ring-inset ring-azure/20">
            {sourceIcon}
          </span>
          <div className="min-w-0">
            <div className="truncate text-[11px] font-semibold">Source proof</div>
            <div className="truncate font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
              {lineage ? "linked to selected cell" : "latest document"}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-0.5 rounded-full border border-white/8 bg-black/15 p-0.5">
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => setZoom((z) => Math.max(25, z - 25))}
            aria-label="Zoom out"
          >
            <Minus className="size-3" />
          </Button>
          <span className="num w-9 text-center text-[9px] text-muted-foreground">{zoom}%</span>
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => setZoom((z) => Math.min(400, z + 25))}
            aria-label="Zoom in"
          >
            <Plus className="size-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-7"
            onClick={() => setZoom(100)}
            aria-label="Fit"
          >
            <Maximize2 className="size-3" />
          </Button>
        </div>
      </div>

      <div className="no-scrollbar flex-1 overflow-auto p-3">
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
          <div className="flex h-full min-h-[260px] items-center justify-center p-6 text-center">
            <div>
              <div className="mx-auto grid size-14 place-items-center rounded-3xl border border-white/9 bg-white/[0.04] text-muted-foreground">
                <ScanLine className="size-6" />
              </div>
              <div className="mt-4 text-sm font-medium">Visual citations appear here</div>
              <p className="mx-auto mt-1.5 max-w-[28ch] text-[11px] leading-5 text-muted-foreground">
                Select any ledger cell to reveal its receipt bounding box, PDF page or source sheet.
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-white/8 px-3 py-2 font-mono text-[9px] text-muted-foreground">
        <FileSearch className="size-3.5 shrink-0 text-mint" />
        <span className="min-w-0 flex-1 truncate">
          {lineage
            ? `${lineage.sourceName}${lineage.sheet ? ` · ${lineage.sheet}` : ""}${lineage.cellRef ? ` · ${lineage.cellRef}` : ""}${lineage.page ? ` · p.${lineage.page}` : ""}`
            : "No lineage linked"}
        </span>
        {lineage?.confidence !== undefined && (
          <span className="shrink-0 rounded-full border border-mint/20 bg-mint/[0.06] px-1.5 py-0.5 text-mint">
            {Math.round((lineage.confidence ?? 0) * 100)}%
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
      <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-white shadow-[0_24px_60px_-30px_oklch(0_0_0/90%)]">
        {imageUrl ? (
          <img src={imageUrl} alt={label ?? "receipt"} className="w-full" />
        ) : (
          <div className="flex aspect-[3/5] items-center justify-center bg-white/95 text-sm text-neutral-500">
            Receipt image
          </div>
        )}
        {bboxes.map((b, i) => (
          <div
            key={i}
            className="pointer-events-none absolute rounded border-2 border-mint shadow-[0_0_18px_oklch(0.86_0.16_166/80%)]"
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              width: `${b.width}%`,
              height: `${b.height}%`,
            }}
            title={b.label}
          >
            <span className="absolute -top-4 left-0 rounded bg-mint px-1 py-0.5 text-[8px] font-semibold text-primary-foreground">
              {b.label}
            </span>
          </div>
        ))}
        {bboxes.length === 0 && imageUrl && (
          <>
            <span className="pointer-events-none absolute left-[8%] top-[7%] h-[4%] w-[55%] rounded border-2 border-mint shadow-[0_0_12px_oklch(0.86_0.16_166/60%)]" />
            <span className="pointer-events-none absolute left-[8%] top-[41%] h-[4%] w-[55%] rounded border-2 border-mint shadow-[0_0_12px_oklch(0.86_0.16_166/60%)]" />
          </>
        )}
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[9px] text-muted-foreground">
        <ScanLine className="size-3 text-mint" />
        <span className="truncate">{label}</span>
      </div>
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
  lineage?: { page?: number; bbox?: BoundingBox };
}) {
  const cur = pages[page - 1];
  const total = pages.length || 1;
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 rounded-full border border-white/8 bg-black/15 px-2 py-1">
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          onClick={() => setPage(Math.max(1, page - 1))}
          disabled={page <= 1}
        >
          <ChevronLeft className="size-3.5" />
        </Button>
        <span className="num text-[9px] text-muted-foreground">
          Page {page} / {total}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="size-7"
          onClick={() => setPage(Math.min(total, page + 1))}
          disabled={page >= total}
        >
          <ChevronRight className="size-3.5" />
        </Button>
        {lineage?.page && (
          <span className="ml-auto rounded-full bg-mint/10 px-2 py-0.5 text-[8px] text-mint">
            cited p.{lineage.page}
          </span>
        )}
      </div>
      <div
        className="relative mx-auto overflow-hidden rounded-2xl border border-white/12 bg-white shadow-[0_24px_60px_-30px_oklch(0_0_0/90%)]"
        style={{ width: `${zoom}%` }}
      >
        {cur ? (
          <img src={cur.dataUrl} alt={`page ${page}`} className="w-full" />
        ) : fallbackUrl ? (
          <iframe src={fallbackUrl} title="pdf" className="h-[520px] w-full" />
        ) : (
          <div className="flex aspect-[3/4] items-center justify-center bg-white/95 text-sm text-neutral-500">
            PDF page rendering…
          </div>
        )}
        {lineage?.page === page && lineage.bbox && (
          <div
            className="pointer-events-none absolute rounded border-2 border-mint bg-mint/10 shadow-[0_0_18px_oklch(0.86_0.16_166/80%)]"
            style={{
              left: `${lineage.bbox.x}%`,
              top: `${lineage.bbox.y}%`,
              width: `${lineage.bbox.width}%`,
              height: `${lineage.bbox.height}%`,
            }}
            title={lineage.bbox.label}
          />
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
    return (
      <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-xs text-muted-foreground">
        Raw source sheet inspector
      </div>
    );
  return (
    <div className="overflow-auto rounded-2xl border border-white/8 bg-black/10">
      <div className="flex items-center justify-between gap-2 border-b border-white/8 px-2.5 py-2">
        <span className="font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
          {sheet.role}
        </span>
        <span className="font-mono text-[8px] text-muted-foreground">
          header row {sheet.headerRow + 1}
        </span>
      </div>
      <table className="w-full border-separate border-spacing-0 text-[10px] leading-4 tabular-nums">
        <tbody>
          {sheet.rawGrid.map((row, r) => (
            <tr key={r}>
              <td className="sticky left-0 border-b border-white/5 bg-[oklch(0.18_0.015_275/92%)] px-1.5 py-1 text-center text-muted-foreground">
                {r + 1}
              </td>
              {row.map((c, col) => {
                const addr = `${colLetter(col)}${r + 1}`;
                const isMerged = sheet.mergedRanges.some((m) => inRange(addr, m));
                const isHeader = r === sheet.headerRow;
                const isHighlight =
                  highlightCell === addr || (highlightCell?.endsWith(`!${addr}`) ?? false);
                return (
                  <td
                    key={col}
                    className={cn(
                      "border-b border-white/5 px-1.5 py-1",
                      isHeader && "bg-mint/[0.08] font-semibold text-foreground",
                      isMerged && "bg-amber/[0.05]",
                      isHighlight && "bg-mint/[0.16] ring-1 ring-inset ring-mint/50",
                    )}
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
  return range.toUpperCase().includes(addr.toUpperCase());
}
