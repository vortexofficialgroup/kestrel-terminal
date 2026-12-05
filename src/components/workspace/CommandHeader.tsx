import { Camera, Download, LayoutGrid, Sparkles, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SCENARIOS } from "@/lib/demoScenarios";

export function CommandHeader({
  whiteLabel,
  onWhiteLabel,
  onSnapReceipt,
  onScenario,
  onNewEmpty,
  onPartners,
  onExport,
  scenarioId,
}: {
  whiteLabel: boolean;
  onWhiteLabel: (v: boolean) => void;
  onSnapReceipt: () => void;
  onScenario: (id: string) => void;
  onNewEmpty: () => void;
  onPartners: () => void;
  onExport: () => void;
  scenarioId?: string;
}) {
  return (
    <header className="flex flex-wrap items-center gap-3 border-b border-border bg-card/80 px-4 py-3 backdrop-blur-xl">
      {/* Brand + white-label */}
      <div className="flex items-center gap-2">
        <div className="flex size-9 items-center justify-center rounded-xl border border-emerald/30 bg-emerald/10">
          <Sparkles className="size-4 text-emerald" />
        </div>
        <div className="leading-none">
          <div className="text-[15px] font-semibold tracking-tight">
            {whiteLabel ? "Zencloud FinanceOS" : "Kestrel Terminal"}
          </div>
          <div className="eyebrow !text-[9px] mt-1">
            {whiteLabel ? "Powered by Kestrel" : "AI-Native Financial Workspace"}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-lg border border-border bg-background/60 px-2 py-1.5">
        <span className="text-[11px] text-muted-foreground">Partner White-Label Preview</span>
        <Switch
          checked={whiteLabel}
          onCheckedChange={onWhiteLabel}
          aria-label="Partner White-Label Preview"
        />
      </div>

      {/* Primary CTA */}
      <Button
        onClick={onSnapReceipt}
        className="gap-2 bg-emerald text-white hover:bg-emerald/90"
        size="sm"
      >
        <Camera className="size-4" /> + Snap Receipt
      </Button>

      {/* Sample scenario switcher */}
      <div className="flex items-center gap-2 rounded-lg border border-border bg-background/60 px-2 py-1.5">
        <LayoutGrid className="size-4 text-muted-foreground" />
        <span className="hidden text-[11px] text-muted-foreground lg:inline">
          Load Sample Financial Mess
        </span>
        <select
          value={scenarioId ?? ""}
          onChange={(e) => {
            const v = e.target.value;
            if (v === "__new__") onNewEmpty();
            else if (v) onScenario(v);
          }}
          className="rounded-md border border-border bg-background px-2 py-1 text-xs"
          aria-label="Load Sample Financial Mess"
        >
          <option value="">Choose scenario…</option>
          {SCENARIOS.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
          <option value="__new__">+ New Empty Workspace</option>
        </select>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onPartners} className="gap-2">
          <Users className="size-4" /> For Engineering Partners
        </Button>
        <Button size="sm" onClick={onExport} className="gap-2">
          <Download className="size-4" /> Export .xlsx Workbook
        </Button>
      </div>
    </header>
  );
}
