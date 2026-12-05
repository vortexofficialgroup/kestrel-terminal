import { useMemo } from "react";
import {
  ArrowRight,
  Check,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  Layers3,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Workspace, WorkspaceSource } from "@/lib/workspace";

export function SourcesView({
  workspace,
  onImport,
  onOpenWorkbook,
  onToggleStep,
}: {
  workspace: Workspace;
  onImport: () => void;
  onOpenWorkbook: () => void;
  onToggleStep: (id: string) => void;
}) {
  const sources = useMemo(
    () => [...workspace.sources].sort((a, b) => b.addedAt.localeCompare(a.addedAt)),
    [workspace.sources],
  );
  const counts = useMemo(
    () => ({
      receipts: sources.filter((s) => s.kind === "receipt").length,
      pdfs: sources.filter((s) => s.kind === "pdf").length,
      sheets: sources.filter((s) => s.kind === "excel" || s.kind === "csv").length,
    }),
    [sources],
  );

  return (
    <div className="grid grid-cols-12 gap-4 pb-10 xl:gap-5">
      <section className="col-span-12 xl:col-span-9">
        <div className="bento p-5 sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="eyebrow">Document library</div>
              <h1 className="display mt-2 text-3xl font-semibold sm:text-4xl">
                Every proof. One surface.
              </h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                Receipts, bank PDFs and spreadsheets stay visually linked to the cells they created.
              </p>
            </div>
            <Button onClick={onImport} className="gap-2">
              <UploadCloud /> Import files
            </Button>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <StatPill label="Receipts" value={counts.receipts} tone="mint" />
            <StatPill label="PDF pages" value={counts.pdfs} tone="iris" />
            <StatPill label="Workbooks" value={counts.sheets} tone="azure" />
            <StatPill label="Total files" value={sources.length} tone="gold" />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {sources.map((source) => (
              <SourceCard key={source.id} source={source} onOpen={onOpenWorkbook} />
            ))}
            <button
              onClick={onImport}
              className="flex min-h-[176px] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-white/12 bg-black/10 p-5 text-center transition-colors hover:border-mint/35 hover:bg-mint/[0.035]"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-mint/10 text-mint ring-1 ring-inset ring-mint/20">
                <UploadCloud className="size-5" />
              </span>
              <span className="text-sm font-medium">Drop or browse</span>
              <span className="max-w-[28ch] text-[10px] leading-4 text-muted-foreground">
                .xlsx, .xls, .csv, .pdf, .png, .jpg — multi-file upload supported.
              </span>
            </button>
          </div>

          {sources.length === 0 && (
            <div className="mt-5 rounded-2xl border border-white/8 bg-black/10 p-6 text-center text-sm text-muted-foreground">
              No documents yet. Import a workbook or snap a receipt to begin.
            </div>
          )}
        </div>
      </section>

      <aside className="col-span-12 space-y-4 xl:col-span-3">
        <div className="bento p-5">
          <div className="flex items-center justify-between">
            <div className="eyebrow">Automation pipeline</div>
            <Layers3 className="size-4 text-iris" />
          </div>
          <div className="mt-4 space-y-2">
            {workspace.recipe.length === 0 && (
              <p className="rounded-2xl border border-dashed border-white/10 p-4 text-xs leading-5 text-muted-foreground">
                Add a file to begin. Every transformation will appear here.
              </p>
            )}
            {workspace.recipe.map((step) => (
              <button
                key={step.id}
                onClick={() => onToggleStep(step.id)}
                className="flex w-full items-start gap-3 rounded-2xl border border-white/7 bg-black/10 p-3 text-left transition-colors hover:border-mint/20"
              >
                <span
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border",
                    step.enabled
                      ? "border-mint/40 bg-mint text-primary-foreground"
                      : "border-white/15 text-transparent",
                  )}
                >
                  <Check className="size-3" />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block text-[11px] leading-4",
                      step.enabled ? "text-foreground" : "text-muted-foreground line-through",
                    )}
                  >
                    {step.label}
                  </span>
                  <span className="mt-1 block font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {step.type}
                  </span>
                </span>
              </button>
            ))}
          </div>
          <Button
            variant="terminal"
            className="mt-4 w-full justify-between"
            onClick={onOpenWorkbook}
          >
            Open workbook <ArrowRight />
          </Button>
        </div>

        <div className="bento p-5">
          <div className="grid size-10 place-items-center rounded-2xl bg-iris/10 text-iris ring-1 ring-inset ring-iris/20">
            <Sparkles className="size-4" />
          </div>
          <h3 className="display mt-4 text-lg font-semibold">Traceable by design.</h3>
          <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">
            Every ledger value keeps its source, page, bounding box and confidence score.
          </p>
        </div>
      </aside>
    </div>
  );
}

function SourceCard({ source, onOpen }: { source: WorkspaceSource; onOpen: () => void }) {
  const isReceipt = source.kind === "receipt";
  const isPdf = source.kind === "pdf";
  const icon = isReceipt ? (
    <ImageIcon className="size-4" />
  ) : isPdf ? (
    <FileText className="size-4" />
  ) : (
    <FileSpreadsheet className="size-4" />
  );
  const tone = isReceipt
    ? "bg-mint/10 text-mint ring-mint/20"
    : isPdf
      ? "bg-iris/10 text-iris ring-iris/20"
      : "bg-azure/10 text-azure ring-azure/20";

  return (
    <button
      onClick={onOpen}
      className="bento-quiet group flex min-h-[176px] flex-col overflow-hidden text-left transition-all duration-500 hover:-translate-y-0.5 hover:border-white/16"
    >
      <div className="relative flex h-20 items-center justify-center overflow-hidden border-b border-white/7 bg-[radial-gradient(70%_120%_at_50%_0%,oklch(1_0_0/7%),transparent_75%)]">
        <span className={cn("grid size-11 place-items-center rounded-2xl ring-1 ring-inset", tone)}>
          {icon}
        </span>
        <span className="absolute right-2.5 top-2.5 rounded-full border border-white/8 bg-black/20 px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
          {source.kind}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3.5">
        <div className="truncate text-xs font-medium">{source.name}</div>
        <div className="mt-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          {source.sheets?.length
            ? `${source.sheets.length} sheet${source.sheets.length === 1 ? "" : "s"} · repaired`
            : source.pageCount
              ? `${source.pageCount} pages · indexed`
              : "bbox verified"}
        </div>
        <div className="mt-auto flex items-center gap-1.5 pt-3 text-[10px] text-muted-foreground transition-colors group-hover:text-mint">
          Open in workbook <ArrowRight className="size-3" />
        </div>
      </div>
    </button>
  );
}

function StatPill({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "mint" | "iris" | "azure" | "gold";
}) {
  const tones = {
    mint: "bg-mint/10 text-mint ring-mint/15",
    iris: "bg-iris/10 text-iris ring-iris/15",
    azure: "bg-azure/10 text-azure ring-azure/15",
    gold: "bg-gold/10 text-gold ring-gold/15",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] ring-1 ring-inset",
        tones[tone],
      )}
    >
      <span className="num text-sm font-semibold">{value}</span>
      {label}
    </span>
  );
}
