import {
  Camera,
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  PanelLeftClose,
  PanelLeftOpen,
  ScanLine,
  UploadCloud,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Workspace, WorkspaceSource } from "@/lib/workspace";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LeftRail({
  workspace,
  onUpload,
  onCamera,
  onToggleStep,
  collapsed,
  onToggleCollapse,
}: {
  workspace: Workspace;
  onUpload: (files: FileList) => void;
  onCamera: () => void;
  onToggleStep: (id: string) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const [open, setOpen] = useState<Record<string, boolean>>({
    receipts: true,
    pdfs: true,
    excel: true,
  });
  const receipts = workspace.sources.filter((s) => s.kind === "receipt");
  const pdfs = workspace.sources.filter((s) => s.kind === "pdf");
  const excels = workspace.sources.filter((s) => s.kind === "excel" || s.kind === "csv");

  if (collapsed) {
    return (
      <aside className="flex h-full w-[60px] flex-col items-center gap-2 rounded-[26px] border border-white/9 bg-white/[0.035] py-3 backdrop-blur-2xl">
        <Button variant="ghost" size="icon" onClick={onToggleCollapse} aria-label="Expand library">
          <PanelLeftOpen className="size-4" />
        </Button>
        <div className="my-1 h-px w-6 bg-white/10" />
        <Button
          variant="ghost"
          size="icon"
          onClick={onCamera}
          title="Scan receipt"
          aria-label="Scan receipt"
        >
          <Camera className="size-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => document.getElementById("rail-upload")?.click()}
          title="Import files"
          aria-label="Import files"
        >
          <UploadCloud className="size-4" />
        </Button>
        <input
          id="rail-upload"
          type="file"
          multiple
          accept=".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg,image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) onUpload(e.target.files);
          }}
        />
        <div className="mt-auto grid size-8 place-items-center rounded-xl bg-mint/10 text-mint">
          <FolderOpen className="size-3.5" />
        </div>
      </aside>
    );
  }

  return (
    <aside className="flex h-full w-[272px] flex-col overflow-hidden rounded-[26px] border border-white/9 bg-white/[0.035] backdrop-blur-2xl">
      <div className="flex items-center justify-between px-3.5 pb-1 pt-3">
        <div>
          <div className="eyebrow">Source dock</div>
          <div className="mt-0.5 text-[13px] font-semibold">
            {workspace.sources.length} documents
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleCollapse}
          aria-label="Collapse library"
        >
          <PanelLeftClose className="size-4" />
        </Button>
      </div>

      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files.length) onUpload(e.dataTransfer.files);
        }}
        className="group mx-3 mt-2 flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-white/12 bg-black/10 p-4 text-center transition-colors hover:border-mint/35 hover:bg-mint/[0.035]"
      >
        <span className="grid size-10 place-items-center rounded-xl bg-mint/10 text-mint ring-1 ring-inset ring-mint/20 transition-transform duration-500 group-hover:scale-110">
          <UploadCloud className="size-4" />
        </span>
        <span className="text-[11px] font-medium">Drop files to organise</span>
        <span className="font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
          xlsx · csv · pdf · image
        </span>
        <input
          type="file"
          multiple
          accept=".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg,image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) onUpload(e.target.files);
          }}
        />
      </label>

      <div className="mx-3 mt-2 flex gap-1.5">
        <Button variant="outline" size="sm" onClick={onCamera} className="flex-1 gap-1.5">
          <ScanLine className="size-3.5" /> Scan
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => document.getElementById("rail-upload")?.click()}
          className="flex-1 gap-1.5"
        >
          <UploadCloud className="size-3.5" /> Browse
        </Button>
        <input
          id="rail-upload"
          type="file"
          multiple
          accept=".xlsx,.xls,.csv,.pdf,.png,.jpg,.jpeg,image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) onUpload(e.target.files);
          }}
        />
      </div>

      <div className="no-scrollbar mt-3 flex-1 space-y-1 overflow-y-auto px-2 pb-3">
        <Group
          title="Receipts"
          icon={<ImageIcon className="size-3.5" />}
          open={open["receipts"] ?? true}
          onToggle={() => setOpen((o) => ({ ...o, receipts: !(o["receipts"] ?? true) }))}
          count={receipts.length}
        >
          {receipts.map((s) => (
            <SourceRow key={s.id} source={s} />
          ))}
        </Group>
        <Group
          title="Bank & invoices"
          icon={<FileText className="size-3.5" />}
          open={open["pdfs"] ?? true}
          onToggle={() => setOpen((o) => ({ ...o, pdfs: !(o["pdfs"] ?? true) }))}
          count={pdfs.length}
        >
          {pdfs.map((s) => (
            <SourceRow key={s.id} source={s} />
          ))}
        </Group>
        <Group
          title="Workbooks"
          icon={<FileSpreadsheet className="size-3.5" />}
          open={open["excel"] ?? true}
          onToggle={() => setOpen((o) => ({ ...o, excel: !(o["excel"] ?? true) }))}
          count={excels.length}
        >
          {excels.map((s) => (
            <SourceRow key={s.id} source={s} />
          ))}
        </Group>
      </div>

      <div className="border-t border-white/8 p-3">
        <div className="eyebrow mb-2 flex items-center justify-between">
          <span>Automations</span>
          <span className="rounded-full bg-white/[0.05] px-1.5 py-0.5 font-mono text-[8px] tracking-normal text-muted-foreground">
            {workspace.recipe.filter((s) => s.enabled).length}/{workspace.recipe.length}
          </span>
        </div>
        <div className="no-scrollbar max-h-44 space-y-1 overflow-y-auto">
          {workspace.recipe.length === 0 && (
            <div className="rounded-xl border border-dashed border-white/10 p-2.5 text-[10px] text-muted-foreground">
              No automations yet.
            </div>
          )}
          {workspace.recipe.map((step) => (
            <button
              key={step.id}
              onClick={() => onToggleStep(step.id)}
              className="flex w-full items-start gap-2 rounded-xl px-1.5 py-1.5 text-left transition-colors hover:bg-white/[0.035]"
            >
              <span
                className={cn(
                  "mt-1 size-1.5 shrink-0 rounded-full",
                  step.enabled
                    ? "bg-mint shadow-[0_0_8px_oklch(0.86_0.16_166/70%)]"
                    : "bg-white/20",
                )}
              />
              <span
                className={cn(
                  "text-[10px] leading-4",
                  step.enabled ? "text-foreground" : "text-muted-foreground line-through",
                )}
              >
                {step.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}

function Group({
  title,
  icon,
  open,
  onToggle,
  count,
  children,
}: {
  title: string;
  icon: ReactNode;
  open: boolean;
  onToggle: () => void;
  count: number;
  children: ReactNode;
}) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-white/[0.035] hover:text-foreground"
      >
        {open ? <ChevronDown className="size-3" /> : <ChevronRight className="size-3" />}
        {icon}
        <span className="flex-1 text-left">{title}</span>
        <span className="num text-[9px] text-muted-foreground">{count}</span>
      </button>
      {open && <div className="space-y-0.5 pl-4">{children}</div>}
    </div>
  );
}

function SourceRow({ source }: { source: WorkspaceSource }) {
  const icon =
    source.kind === "receipt" ? (
      <ImageIcon className="size-3" />
    ) : source.kind === "pdf" ? (
      <FileText className="size-3" />
    ) : (
      <FileSpreadsheet className="size-3" />
    );
  return (
    <div
      className="group flex items-center gap-2 rounded-xl px-2 py-1 text-[10px] text-muted-foreground transition-colors hover:bg-white/[0.035] hover:text-foreground"
      title={source.name}
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{source.name}</span>
      {source.sheets?.map((sh) => (
        <span key={sh.id} className="rounded border border-white/8 px-1 font-mono text-[8px]">
          {sh.headerRow + 1}
        </span>
      ))}
    </div>
  );
}
