import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Camera,
  ChevronRight,
  CircleAlert,
  Download,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  Sparkles,
  UploadCloud,
  WandSparkles,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FxRatesStrip } from "@/components/workspace/FxRatesStrip";
import { cn } from "@/lib/utils";
import type { Sheet, Workspace, WorkspaceSource } from "@/lib/workspace";

const QUICK_COMMANDS = [
  "Categorize every receipt",
  "Extract 5% UAE VAT",
  "Match card charges to bank",
];

export function WorkspaceOverview({
  workspace,
  onOpenWorkbook,
  onOpenSources,
  onImport,
  onScan,
  onExport,
  onCommand,
  onToggleStep,
}: {
  workspace: Workspace;
  onOpenWorkbook: () => void;
  onOpenSources: () => void;
  onImport: () => void;
  onScan: () => void;
  onExport: () => void;
  onCommand: (prompt: string) => void;
  onToggleStep: (id: string) => void;
}) {
  const stats = useMemo(() => readStats(workspace), [workspace]);
  const categories = useMemo(() => readCategories(stats.master), [stats.master]);
  const sources = useMemo(
    () => [...workspace.sources].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 4),
    [workspace.sources],
  );
  const flagged = workspace.discrepancies;
  const maxCategory = Math.max(1, ...categories.map((c) => c.gross));

  return (
    <div className="space-y-4 pb-10 sm:space-y-5">
      <section className="grid grid-cols-12 gap-4 xl:gap-5">
        <article className="bento spotlight top-hairline col-span-12 min-h-[360px] overflow-hidden p-6 sm:p-8 xl:col-span-8">
          <div className="pointer-events-none absolute -right-24 -top-28 size-[420px] rounded-full bg-[radial-gradient(circle_at_40%_40%,oklch(0.86_0.16_166/24%),transparent_66%)] blur-2xl" />
          <div className="pointer-events-none absolute -bottom-44 right-24 size-[360px] rounded-full bg-[radial-gradient(circle_at_50%_50%,oklch(0.74_0.18_296/20%),transparent_68%)] blur-2xl" />
          <div className="pointer-events-none absolute inset-0 grid-lines opacity-30 [mask-image:radial-gradient(90%_80%_at_60%_20%,#000,transparent_75%)]" />

          <div className="relative z-10 flex h-full flex-col">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-mint/25 bg-mint/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-mint">
                <span className="size-1.5 animate-pulse-dot rounded-full bg-mint" />
                Live financial workspace
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1 text-[10px] font-medium text-muted-foreground">
                {workspace.name}
              </span>
              <Link
                to="/agents"
                className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.035] px-3 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:border-mint/30 hover:text-mint"
              >
                Agent packages
                <ArrowUpRight className="size-3" />
              </Link>
            </div>

            <h1 className="display mt-7 max-w-3xl text-[2.6rem] font-semibold leading-[0.98] text-foreground sm:text-6xl xl:text-[4.4rem]">
              Close the books at the{" "}
              <span className="text-spectral animate-shimmer">speed of thought.</span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-6 text-muted-foreground sm:text-[15px]">
              Capture receipts, repair messy Excel, reconcile VAT and export a clean workbook — all
              in one quiet, visual surface.
            </p>

            <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-8">
              <Button onClick={onOpenWorkbook} size="lg" className="group gap-2">
                Open workbook
                <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
              <Button variant="outline" size="lg" onClick={onImport} className="gap-2">
                <UploadCloud /> Import Excel
              </Button>
              <Button
                variant="ghost"
                size="lg"
                onClick={onScan}
                className="gap-2 text-muted-foreground"
              >
                <Camera /> Scan receipt
              </Button>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/8 pt-4 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="size-3.5 text-mint" />
                {stats.rows} ledger rows
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FolderOpen className="size-3.5 text-azure" />
                {workspace.sources.length} documents
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-iris" />
                {workspace.recipe.length} automations
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 font-medium text-amber">
                <CircleAlert className="size-3.5" />
                {flagged.length} need attention
              </span>
            </div>
          </div>
        </article>

        <aside className="bento col-span-12 flex items-center gap-6 p-6 xl:col-span-4 xl:flex-col xl:items-start xl:justify-between">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="eyebrow">Reconciliation health</div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">{stats.health}% clean</h2>
              <p className="mt-2 max-w-[22ch] text-xs leading-5 text-muted-foreground">
                {stats.valid} of {stats.rows} rows are reconciled or valid.
              </p>
            </div>
            <HealthRing value={stats.health} />
          </div>
          <div className="grid w-full gap-2">
            <HealthRow label="Valid rows" value={stats.valid} tone="mint" />
            <HealthRow label="Needs attention" value={flagged.length} tone="amber" />
            <HealthRow label="Receipt proofs" value={stats.receipts} tone="azure" />
          </div>
          <Button variant="terminal" className="w-full justify-between" onClick={onOpenWorkbook}>
            Inspect reconciliation <ChevronRight />
          </Button>
        </aside>
      </section>

      <FxRatesStrip />

      <section className="grid grid-cols-12 gap-4 xl:gap-5">
        <MetricCard
          className="col-span-6 xl:col-span-3"
          label="Total spend"
          value={money(stats.gross)}
          note={`${stats.rows} rows in the ledger`}
          icon={<Zap />}
          tone="mint"
        />
        <MetricCard
          className="col-span-6 xl:col-span-3"
          label="Recoverable VAT"
          value={money(stats.vat)}
          note="UAE 5% input VAT"
          icon={<BadgeCheck />}
          tone="azure"
        />
        <MetricCard
          className="col-span-6 xl:col-span-3"
          label="Documents"
          value={String(workspace.sources.length)}
          note={`${stats.receipts} receipts · ${stats.pdfs} PDFs`}
          icon={<FolderOpen />}
          tone="iris"
        />
        <MetricCard
          className="col-span-6 xl:col-span-3"
          label="Clean rows"
          value={`${stats.health}%`}
          note={`${stats.flaggedRows} flagged for review`}
          icon={<WandSparkles />}
          tone="gold"
        />
      </section>

      <section className="grid grid-cols-12 gap-4 xl:gap-5">
        <button
          type="button"
          onClick={onImport}
          className="bento bento-interactive group col-span-12 flex min-h-[250px] flex-col justify-between p-6 text-left md:col-span-5 xl:col-span-4"
        >
          <div className="pointer-events-none absolute inset-x-8 bottom-0 h-32 bg-[radial-gradient(70%_100%_at_50%_100%,oklch(0.86_0.16_166/16%),transparent_72%)]" />
          <div className="flex items-center justify-between">
            <span className="grid size-12 place-items-center rounded-2xl border border-mint/25 bg-mint/10 text-mint transition-transform duration-500 group-hover:scale-110">
              <UploadCloud className="size-5" />
            </span>
            <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-mint" />
          </div>
          <div className="relative z-10">
            <h3 className="display text-2xl font-semibold">Drop anything financial.</h3>
            <p className="mt-2 max-w-[36ch] text-xs leading-5 text-muted-foreground">
              Excel, CSV, bank PDFs and receipt photos are parsed, repaired and mapped into the
              ledger automatically.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {[".xlsx", ".xls", ".csv", ".pdf", ".jpg"].map((f) => (
                <span
                  key={f}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[9px] text-muted-foreground"
                >
                  {f}
                </span>
              ))}
            </div>
          </div>
        </button>

        <AskKestrel className="col-span-12 md:col-span-7 xl:col-span-5" onCommand={onCommand} />

        <article className="bento col-span-12 p-5 xl:col-span-3">
          <div className="flex items-center justify-between">
            <div className="eyebrow">Automation flow</div>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[9px] text-muted-foreground">
              {workspace.recipe.filter((s) => s.enabled).length}/{workspace.recipe.length} live
            </span>
          </div>
          <div className="mt-4 space-y-1.5">
            {workspace.recipe.length === 0 && (
              <p className="rounded-xl border border-dashed border-white/10 p-3 text-xs text-muted-foreground">
                Import a file to start a pipeline.
              </p>
            )}
            {workspace.recipe.slice(-5).map((step, i) => (
              <button
                key={step.id}
                onClick={() => onToggleStep(step.id)}
                className="group flex w-full items-start gap-3 rounded-xl px-1.5 py-2 text-left transition-colors hover:bg-white/[0.035]"
              >
                <span
                  className={cn(
                    "mt-1.5 size-2 shrink-0 rounded-full border",
                    step.enabled
                      ? "border-mint/50 bg-mint shadow-[0_0_10px_oklch(0.86_0.16_166/60%)]"
                      : "border-white/20 bg-transparent",
                  )}
                />
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "block text-[11px] leading-4",
                      step.enabled ? "text-foreground" : "text-muted-foreground line-through",
                    )}
                  >
                    {step.label}
                  </span>
                  <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {i === workspace.recipe.slice(-5).length - 1 ? "current" : step.type}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </article>
      </section>

      <section className="grid grid-cols-12 gap-4 xl:gap-5">
        <article className="bento col-span-12 p-6 xl:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="eyebrow">Needs attention</div>
              <h3 className="mt-1.5 text-lg font-semibold">Quietly isolated exceptions</h3>
            </div>
            <span className="grid size-9 place-items-center rounded-full bg-amber/10 text-amber">
              <CircleAlert className="size-4" />
            </span>
          </div>
          <div className="mt-5 space-y-2">
            {flagged.length === 0 && (
              <div className="rounded-2xl border border-mint/15 bg-mint/[0.04] p-5 text-sm text-muted-foreground">
                <BadgeCheck className="mb-2 size-5 text-mint" />
                Nothing is blocking the close. Every row is reconciled.
              </div>
            )}
            {flagged.slice(0, 3).map((d) => (
              <button
                key={d.id}
                onClick={onOpenWorkbook}
                className="flex w-full items-center gap-3 rounded-2xl border border-white/8 bg-black/15 p-3 text-left transition-colors hover:border-amber/25 hover:bg-amber/[0.045]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber/10 text-amber">
                  <CircleAlert className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium">{d.message}</span>
                  <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                    {d.kind.replaceAll("-", " ")}
                  </span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
              </button>
            ))}
          </div>
          <Button
            variant="ghost"
            className="mt-4 w-full justify-between text-muted-foreground hover:text-foreground"
            onClick={onOpenWorkbook}
          >
            Review all exceptions <ArrowRight />
          </Button>
        </article>

        <article className="bento col-span-12 p-6 xl:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="eyebrow">Spend intelligence</div>
              <h3 className="mt-1.5 text-lg font-semibold">VAT by category</h3>
            </div>
            <Button variant="outline" size="sm" onClick={onExport} className="gap-1.5">
              <Download className="size-3.5" /> Export
            </Button>
          </div>
          <div className="mt-5 space-y-4">
            {categories.length === 0 && (
              <p className="text-sm text-muted-foreground">
                Import a workbook to reveal category-level VAT.
              </p>
            )}
            {categories.map((c) => (
              <div key={`${c.code}-${c.name}`}>
                <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px]">
                  <span className="truncate font-medium">
                    <span className="mr-2 font-mono text-muted-foreground">{c.code}</span>
                    {c.name}
                  </span>
                  <span className="num shrink-0 text-muted-foreground">
                    {money(c.vat)} VAT
                    <span className="ml-2 text-foreground">{money(c.gross)}</span>
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/[0.055]">
                  <div
                    className="metric-bar h-full rounded-full transition-[width] duration-700"
                    style={{ width: `${Math.max(5, (c.gross / maxCategory) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="bento col-span-12 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="eyebrow">Document library</div>
            <h3 className="mt-1.5 text-lg font-semibold">Every proof, one visual surface</h3>
          </div>
          <Button variant="outline" size="sm" onClick={onOpenSources} className="gap-1.5">
            Open library <ArrowRight className="size-3.5" />
          </Button>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {sources.length === 0 && (
            <button
              onClick={onImport}
              className="col-span-full rounded-2xl border border-dashed border-white/12 p-8 text-center text-sm text-muted-foreground transition-colors hover:border-mint/30 hover:text-foreground"
            >
              Drop your first receipt, PDF or workbook here.
            </button>
          )}
          {sources.map((source) => (
            <SourceMiniCard key={source.id} source={source} onClick={onOpenSources} />
          ))}
        </div>
      </section>
    </div>
  );
}

function AskKestrel({
  className,
  onCommand,
}: {
  className?: string;
  onCommand: (prompt: string) => void;
}) {
  const [value, setValue] = useState("");

  function submit(prompt = value) {
    const p = prompt.trim();
    if (!p) return;
    onCommand(p);
    setValue("");
  }

  return (
    <article className={cn("bento gradient-border relative p-5 sm:p-6", className)}>
      <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-[radial-gradient(circle,oklch(0.74_0.18_296/20%),transparent_68%)] blur-2xl" />
      <div className="relative flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-2xl bg-iris/10 text-iris ring-1 ring-inset ring-iris/20">
          <Sparkles className="size-4" />
        </span>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
          Plain English
        </span>
      </div>
      <h3 className="display relative mt-4 text-2xl font-semibold">Ask Kestrel.</h3>
      <p className="relative mt-1.5 text-xs leading-5 text-muted-foreground">
        Describe the outcome. The workspace applies live formulas, categories and reconciliation.
      </p>
      <form
        className="relative mt-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-black/25 p-1.5 pl-3 shadow-inner focus-within:border-mint/40">
          <Sparkles className="size-4 shrink-0 text-mint" />
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="e.g. extract UAE VAT and flag missing TRNs"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground/70"
          />
          <Button type="submit" size="icon" className="size-8 shrink-0" aria-label="Run command">
            <ArrowRight className="size-3.5" />
          </Button>
        </div>
      </form>
      <div className="relative mt-3 flex flex-wrap gap-1.5">
        {QUICK_COMMANDS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => submit(c)}
            className="rounded-full border border-white/9 bg-white/[0.035] px-2.5 py-1 text-[10px] text-muted-foreground transition-colors hover:border-mint/30 hover:text-mint"
          >
            {c}
          </button>
        ))}
      </div>
    </article>
  );
}

function MetricCard({
  className,
  label,
  value,
  note,
  icon,
  tone,
}: {
  className?: string;
  label: string;
  value: string;
  note: string;
  icon: React.ReactNode;
  tone: "mint" | "azure" | "iris" | "gold";
}) {
  const tones = {
    mint: "bg-mint/10 text-mint ring-mint/20",
    azure: "bg-azure/10 text-azure ring-azure/20",
    iris: "bg-iris/10 text-iris ring-iris/20",
    gold: "bg-gold/10 text-gold ring-gold/20",
  };
  return (
    <article className={cn("bento bento-interactive p-5", className)}>
      <div className="flex items-center justify-between">
        <span
          className={cn("grid size-9 place-items-center rounded-xl ring-1 ring-inset", tones[tone])}
        >
          {icon}
        </span>
        <ArrowUpRight className="size-3.5 text-muted-foreground/60" />
      </div>
      <div className="mt-4 text-[10px] uppercase tracking-[0.13em] text-muted-foreground">
        {label}
      </div>
      <div className="mt-1 font-display text-[clamp(1.2rem,2.1vw,1.75rem)] font-semibold tracking-tight">
        {value}
      </div>
      <div className="mt-1 text-[10px] text-muted-foreground">{note}</div>
    </article>
  );
}

function HealthRing({ value }: { value: number }) {
  const degrees = Math.max(0, Math.min(100, value)) * 3.6;
  return (
    <div
      className="relative grid size-24 shrink-0 place-items-center rounded-full p-[7px]"
      style={{
        background: `conic-gradient(from 210deg, var(--mint) 0deg, var(--azure) ${degrees}deg, oklch(1 0 0 / 8%) ${degrees}deg)`,
      }}
    >
      <div className="grid size-full place-items-center rounded-full border border-white/8 bg-[oklch(0.17_0.014_275)] shadow-inner">
        <span className="num text-xl font-semibold">{value}%</span>
      </div>
    </div>
  );
}

function HealthRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "mint" | "amber" | "azure";
}) {
  const tones = { mint: "bg-mint", amber: "bg-amber", azure: "bg-azure" };
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-white/7 bg-black/10 px-3 py-2 text-[11px]">
      <span className={cn("size-1.5 rounded-full", tones[tone])} />
      <span className="flex-1 text-muted-foreground">{label}</span>
      <span className="num font-semibold">{value}</span>
    </div>
  );
}

function SourceMiniCard({ source, onClick }: { source: WorkspaceSource; onClick: () => void }) {
  const icon =
    source.kind === "receipt" ? (
      <ImageIcon className="size-4" />
    ) : source.kind === "pdf" ? (
      <FileText className="size-4" />
    ) : (
      <FileSpreadsheet className="size-4" />
    );
  const tone =
    source.kind === "receipt"
      ? "bg-mint/10 text-mint ring-mint/20"
      : source.kind === "pdf"
        ? "bg-iris/10 text-iris ring-iris/20"
        : "bg-azure/10 text-azure ring-azure/20";
  return (
    <button
      onClick={onClick}
      className="group flex items-center gap-3 rounded-2xl border border-white/8 bg-black/15 p-3 text-left transition-colors hover:border-white/16 hover:bg-white/[0.035]"
    >
      <span
        className={cn(
          "grid size-10 shrink-0 place-items-center rounded-xl ring-1 ring-inset",
          tone,
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-medium">{source.name}</span>
        <span className="mt-0.5 block font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
          {source.sheets?.length
            ? `${source.sheets.length} sheet${source.sheets.length === 1 ? "" : "s"}`
            : source.pageCount
              ? `${source.pageCount} pages`
              : "Visual proof"}
        </span>
      </span>
      <ChevronRight className="size-4 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5" />
    </button>
  );
}

function readStats(workspace: Workspace) {
  const master =
    workspace.sheets.find((s) => s.name === "Master_Reconciled_Ledger") ?? workspace.sheets[0];
  const cols = master?.columns ?? [];
  const netIdx = cols.indexOf("Net_Amount");
  const vatIdx = cols.indexOf("VAT_5_Pct");
  const grossIdx = cols.indexOf("Gross_Amount");
  const statusIdx = cols.indexOf("Bookkeeping_&_Tax_Status");
  const rows = master?.rows ?? [];
  let net = 0;
  let vat = 0;
  let gross = 0;
  let valid = 0;
  let flaggedRows = 0;
  for (const row of rows) {
    net += numberValue(row[netIdx]);
    vat += numberValue(row[vatIdx]);
    gross += numberValue(row[grossIdx]);
    const status = String(row[statusIdx]?.value ?? "");
    if (status.startsWith("Valid") || status === "Reconciled") valid++;
    if (status.startsWith("Missing") || status.startsWith("Full")) flaggedRows++;
  }
  return {
    master,
    rows: rows.length,
    net,
    vat,
    gross,
    valid,
    flaggedRows,
    health: rows.length ? Math.round((valid / rows.length) * 100) : 0,
    receipts: workspace.sources.filter((s) => s.kind === "receipt").length,
    pdfs: workspace.sources.filter((s) => s.kind === "pdf").length,
  };
}

function readCategories(master?: Sheet) {
  if (!master) return [];
  const categoryIdx = master.columns.indexOf("Bookkeeping_Category");
  const codeIdx = master.columns.indexOf("Account_Code");
  const grossIdx = master.columns.indexOf("Gross_Amount");
  const vatIdx = master.columns.indexOf("VAT_5_Pct");
  const grouped = new Map<string, { code: string; name: string; gross: number; vat: number }>();
  for (const row of master.rows) {
    const raw = String(row[categoryIdx]?.value ?? "").trim();
    if (!raw) continue;
    const [codePart, ...nameParts] = raw.split("·");
    const code = String(row[codeIdx]?.value ?? codePart ?? "").trim();
    const name = nameParts.join("·").trim() || raw.replace(code, "").replace("·", "").trim() || raw;
    const current = grouped.get(raw) ?? { code, name, gross: 0, vat: 0 };
    current.gross += numberValue(row[grossIdx]);
    current.vat += numberValue(row[vatIdx]);
    grouped.set(raw, current);
  }
  return [...grouped.values()]
    .sort((a, b) => b.gross - a.gross)
    .slice(0, 6)
    .map((c) => ({
      ...c,
      gross: Math.round(c.gross * 100) / 100,
      vat: Math.round(c.vat * 100) / 100,
    }));
}

function numberValue(cell: { value?: unknown } | undefined): number {
  const n = Number(cell?.value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

function money(value: number): string {
  return `AED ${value.toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}
