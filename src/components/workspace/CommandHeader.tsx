import { Link } from "@tanstack/react-router";
import {
  Camera,
  ChevronRight,
  FileDown,
  Files,
  LayoutDashboard,
  TableProperties,
  UploadCloud,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { SCENARIOS } from "@/lib/demoScenarios";
import type { WorkspaceView } from "@/lib/workspace";

const NAV: Array<{ id: WorkspaceView; label: string; icon: React.ReactNode }> = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard className="size-3.5" /> },
  { id: "workbook", label: "Workbook", icon: <TableProperties className="size-3.5" /> },
  { id: "sources", label: "Documents", icon: <Files className="size-3.5" /> },
];

export function CommandHeader({
  view,
  onView,
  whiteLabel,
  onWhiteLabel,
  onSnapReceipt,
  onImport,
  onScenario,
  onNewEmpty,
  onPartners,
  onExport,
  scenarioId,
}: {
  view: WorkspaceView;
  onView: (view: WorkspaceView) => void;
  whiteLabel: boolean;
  onWhiteLabel: (v: boolean) => void;
  onSnapReceipt: () => void;
  onImport: () => void;
  onScenario: (id: string) => void;
  onNewEmpty: () => void;
  onPartners: () => void;
  onExport: () => void;
  scenarioId?: string;
}) {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="glass-strong mx-auto w-full max-w-[1800px] rounded-[26px] px-2.5 py-2.5">
        <div className="mb-1.5 flex items-center justify-between gap-3 border-b border-white/6 px-1.5 pb-1.5">
          <nav
            aria-label="Breadcrumb"
            className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto text-[10px] text-muted-foreground"
          >
            <Link
              to="/"
              className="whitespace-nowrap rounded px-1 py-0.5 transition-colors hover:bg-white/[0.05] hover:text-foreground"
            >
              Kestrel Terminal
            </Link>
            <ChevronRight className="size-3 shrink-0 opacity-50" />
            <Link
              to="/agents"
              className="whitespace-nowrap rounded px-1 py-0.5 transition-colors hover:bg-white/[0.05] hover:text-foreground"
            >
              Agents
            </Link>
            <ChevronRight className="size-3 shrink-0 opacity-50" />
            <span className="whitespace-nowrap rounded bg-white/[0.06] px-1.5 py-0.5 text-foreground">
              Live sandbox
            </span>
          </nav>
          <div className="hidden shrink-0 items-center gap-1 sm:flex">
            <Link
              to="/"
              className="rounded-full px-2.5 py-1 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground"
            >
              Main site
            </Link>
            <Link
              to="/agents"
              className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-medium text-foreground transition-colors hover:border-mint/30 hover:text-mint"
            >
              Agent packages
            </Link>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex min-w-0 items-center gap-2.5 rounded-2xl px-1.5 py-1">
            <Link
              to="/"
              aria-label="Kestrel Terminal home"
              className="relative grid size-10 shrink-0 place-items-center rounded-[15px] border border-white/12 bg-black/20 shadow-[inset_0_1px_0_0_oklch(1_0_0/14%)] transition-colors hover:border-mint/30"
            >
              <span className="spectral-orb absolute inset-[3px] rounded-[12px] opacity-90" />
              <span className="absolute inset-[3px] rounded-[12px] bg-[radial-gradient(circle_at_35%_25%,oklch(1_0_0/38%),transparent_45%)]" />
              <span className="display relative text-sm font-bold text-[oklch(0.15_0.02_170)]">
                K
              </span>
            </Link>
            <div className="min-w-0 leading-none">
              <div className="flex items-center gap-2">
                <span className="truncate text-[14px] font-semibold tracking-[-0.02em]">
                  {whiteLabel ? "Zencloud FinanceOS" : "Kestrel Terminal"}
                </span>
                <span className="hidden items-center gap-1 rounded-full border border-mint/20 bg-mint/[0.07] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wider text-mint sm:inline-flex">
                  <span className="size-1 animate-pulse-dot rounded-full bg-mint" />
                  Live
                </span>
              </div>
              <select
                value={scenarioId ?? ""}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "__new__") onNewEmpty();
                  else if (v) onScenario(v);
                }}
                aria-label="Switch workspace scenario"
                title="Switch workspace scenario"
                className="mt-1 max-w-[170px] cursor-pointer truncate border-0 bg-transparent p-0 text-[10px] text-muted-foreground outline-none transition-colors hover:text-foreground sm:max-w-[240px]"
              >
                <option value="">Choose a workspace…</option>
                {SCENARIOS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
                <option value="__new__">+ New empty workspace</option>
              </select>
            </div>
          </div>

          <nav className="hidden items-center gap-0.5 rounded-full border border-white/8 bg-black/20 p-1 md:flex">
            {NAV.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onView(item.id)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] font-medium transition-all duration-300",
                    active
                      ? "bg-white/10 text-foreground shadow-[inset_0_1px_0_0_oklch(1_0_0/10%),0_8px_24px_-14px_oklch(0_0_0/80%)]"
                      : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
                  )}
                >
                  {item.icon}
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-5 -bottom-[3px] h-px bg-gradient-to-r from-transparent via-mint/80 to-transparent" />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5">
            <label className="hidden items-center gap-2 rounded-full border border-white/8 bg-black/15 px-2.5 py-1.5 xl:flex">
              <span className="text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                White-label
              </span>
              <Switch
                checked={whiteLabel}
                onCheckedChange={onWhiteLabel}
                aria-label="Partner white-label preview"
                className="h-[18px] w-8 [&>span]:size-3.5 data-[state=checked]:[&>span]:translate-x-3.5"
              />
            </label>
            <Button
              variant="ghost"
              size="icon"
              onClick={onPartners}
              aria-label="For engineering partners"
              title="For engineering partners"
            >
              <Users className="size-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={onImport} className="gap-1.5">
              <UploadCloud className="size-3.5" />
              <span className="hidden sm:inline">Import</span>
            </Button>
            <Button size="sm" onClick={onSnapReceipt} className="gap-1.5">
              <Camera className="size-3.5" />
              <span className="hidden sm:inline">Scan</span>
            </Button>
            <Button variant="gold" size="sm" onClick={onExport} className="gap-1.5">
              <FileDown className="size-3.5" />
              <span className="hidden lg:inline">Export .xlsx</span>
            </Button>
          </div>

          <nav className="flex w-full items-center gap-1 rounded-full border border-white/8 bg-black/20 p-1 md:hidden">
            {NAV.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onView(item.id)}
                  className={cn(
                    "inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2 text-[11px] font-medium transition-colors",
                    active
                      ? "bg-white/10 text-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </header>
  );
}
