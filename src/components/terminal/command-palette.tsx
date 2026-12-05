import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Calculator, Landmark, LayoutDashboard, Mic, Network, Search } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { SANDBOX_PRESETS } from "@/lib/presets";
import { SEGMENTS } from "@/lib/dossier";
import { useTerminal } from "./terminal-context";

export function CommandPalette() {
  const { paletteOpen, setPaletteOpen } = useTerminal();
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setPaletteOpen]);

  const go = (fn: () => void) => {
    setPaletteOpen(false);
    fn();
  };

  return (
    <CommandDialog open={paletteOpen} onOpenChange={setPaletteOpen}>
      <CommandInput placeholder="Search UAE telemetry presets, views, actions…" />
      <CommandList>
        <CommandEmpty>No match.</CommandEmpty>
        <CommandGroup heading="Sandbox Presets">
          {SANDBOX_PRESETS.map((p) => (
            <CommandItem
              key={p.id}
              value={`${p.label} ${p.subtitle}`}
              onSelect={() => go(() => navigate({ to: "/sandbox", search: { preset: p.id } }))}
            >
              <Landmark className="text-gold" />
              <span className="flex-1">{p.label}</span>
              <span className="num text-[10px] text-muted-foreground">{p.subtitle}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Actions">
          <CommandItem
            value="live system search research"
            onSelect={() =>
              go(() => navigate({ to: "/sandbox", search: { preset: SANDBOX_PRESETS[0]!.id } }))
            }
          >
            <Search className="text-azure" /> Run Live Evaluation
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Views">
          <CommandItem value="overview home" onSelect={() => go(() => navigate({ to: "/" }))}>
            <LayoutDashboard /> Overview
          </CommandItem>
          <CommandItem
            value="architecture bridge"
            onSelect={() => go(() => navigate({ to: "/architecture" }))}
          >
            <Network /> Architecture Bridge
          </CommandItem>
          <CommandItem
            value="engineering partners"
            onSelect={() => go(() => navigate({ to: "/partners" }))}
          >
            <Calculator className="text-emerald" /> For Engineering Partners
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
