import {
  Camera,
  ChevronDown,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  Folder,
  Image as ImageIcon,
  Upload,
  ListTree,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Workspace, WorkspaceSource } from "@/lib/workspace";
import { Button } from "@/components/ui/button";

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
      <div className="flex w-12 flex-col items-center gap-2 border-r border-border py-3">
        <Button variant="ghost" size="sm" onClick={onToggleCollapse} aria-label="Expand">
          <ChevronRight className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <aside className="flex h-full w-[260px] flex-col border-r border-border bg-card/60">
      <div className="flex items-center justify-between px-3 py-2">
        <div className="eyebrow">Source Files · Receipts · Sheets</div>
        <Button variant="ghost" size="sm" onClick={onToggleCollapse} aria-label="Collapse">
          <ChevronDown className="size-4" />
        </Button>
      </div>

      {/* drag-drop */}
      <label
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          if (e.dataTransfer.files.length) onUpload(e.dataTransfer.files);
        }}
        className="mx-3 mb-3 flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-border bg-background/60 p-4 text-center hover:border-emerald/50"
      >
        <Upload className="size-5 text-emerald" />
        <div className="text-xs font-medium">Drop .xlsx .xls .csv .pdf .png .jpg</div>
        <div className="text-[10px] text-muted-foreground">or click to upload</div>
        <input
          type="file"
          multiple
          accept=".xlsx,.xls,.csv,.pdf,.png,.jpg,image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) onUpload(e.target.files);
          }}
        />
      </label>
      <div className="px-3">
        <Button variant="outline" size="sm" onClick={onCamera} className="w-full gap-2">
          <Camera className="size-4" /> Camera Capture
        </Button>
      </div>

      <div className="mt-3 flex-1 space-y-1 overflow-y-auto px-2 pb-3">
        <Group
          title="Snapped Receipts"
          icon={<ImageIcon className="size-4" />}
          open={open["receipts"] ?? true}
          onToggle={() => setOpen((o) => ({ ...o, receipts: !(o["receipts"] ?? true) }))}
          count={receipts.length}
        >
          {receipts.map((s) => (
            <SourceRow key={s.id} source={s} />
          ))}
        </Group>
        <Group
          title="Bank & Invoice PDFs"
          icon={<FileText className="size-4" />}
          open={open["pdfs"] ?? true}
          onToggle={() => setOpen((o) => ({ ...o, pdfs: !(o["pdfs"] ?? true) }))}
          count={pdfs.length}
        >
          {pdfs.map((s) => (
            <SourceRow key={s.id} source={s} />
          ))}
        </Group>
        <Group
          title="Excel / CSV Workbooks"
          icon={<FileSpreadsheet className="size-4" />}
          open={open["excel"] ?? true}
          onToggle={() => setOpen((o) => ({ ...o, excel: !(o["excel"] ?? true) }))}
          count={excels.length}
        >
          {excels.map((s) => (
            <SourceRow key={s.id} source={s} />
          ))}
        </Group>
      </div>

      {/* Transformation & Bookkeeping Pipeline */}
      <div className="border-t border-border p-3">
        <div className="eyebrow mb-2 flex items-center gap-1">
          <ListTree className="size-3" /> Transformation & Bookkeeping Pipeline
        </div>
        <div className="max-h-48 space-y-1 overflow-y-auto">
          {workspace.recipe.length === 0 && (
            <div className="text-[11px] text-muted-foreground">No steps yet.</div>
          )}
          {workspace.recipe.map((step) => (
            <label
              key={step.id}
              className="flex items-start gap-2 rounded-md border border-border/60 bg-background/60 p-2 text-[11px]"
            >
              <input
                type="checkbox"
                checked={step.enabled}
                onChange={() => onToggleStep(step.id)}
                className="mt-0.5"
              />
              <span className={step.enabled ? "" : "text-muted-foreground line-through"}>
                {step.label}
              </span>
            </label>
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
    <div className="rounded-md">
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium hover:bg-background"
      >
        {open ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
        {icon}
        <span className="flex-1 text-left">{title}</span>
        <span className="text-[10px] text-muted-foreground">{count}</span>
      </button>
      {open && <div className="space-y-0.5 pl-3">{children}</div>}
    </div>
  );
}

function SourceRow({ source }: { source: WorkspaceSource }) {
  return (
    <div className="flex items-center gap-2 rounded-md px-2 py-1 text-[11px] hover:bg-background">
      <Folder className="size-3.5 text-muted-foreground" />
      <span className="flex-1 truncate">{source.name}</span>
      {source.sheets?.map((sh) => (
        <span
          key={sh.id}
          className="rounded border border-border px-1 text-[9px] text-muted-foreground"
        >
          {sh.headerRow + 1}
        </span>
      ))}
    </div>
  );
}
