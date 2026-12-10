import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Command, Mic } from "lucide-react";
import { KestrelMark } from "./kestrel-mark";
import { useTerminal } from "./terminal-context";

const NAV = [
  { to: "/", label: "Overview" },
  { to: "/sandbox", label: "Audit Sandbox" },
  { to: "/roi-model", label: "Impact Model" },
] as const;

export function AppHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { setPaletteOpen, setDeskOpen } = useTerminal();
  return (
    <header className="glass-bar sticky top-0 z-40 border-b border-border/70 no-print">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-6 px-5 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-full bg-foreground">
            <KestrelMark />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">Kestrel</span>
        </Link>
        <nav className="mx-auto hidden items-center gap-1 rounded-full border border-border bg-card p-1 shadow-[0_1px_2px_rgb(23_24_27/5%)] md:flex">
          {NAV.map((n) => {
            const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`relative rounded-full px-4 py-1.5 text-[13px] transition-colors duration-300 ${
                  active ? "text-background" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-foreground"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
                <span className="relative">{n.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <button
            onClick={() => setDeskOpen(true)}
            className="hidden items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-[13px] text-foreground shadow-[0_1px_2px_rgb(23_24_27/5%)] transition-colors hover:bg-secondary sm:flex"
          >
            <Mic className="size-3.5 text-gold" /> AuditDesk
          </button>
          <button
            onClick={() => setPaletteOpen(true)}
            aria-label="Jump to"
            className="flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-[13px] text-muted-foreground shadow-[0_1px_2px_rgb(23_24_27/5%)] transition-colors hover:bg-secondary hover:text-foreground"
          >
            <Command className="size-3.5" />
            <span className="hidden lg:inline">Jump to…</span>
          </button>
        </div>
      </div>
      <nav className="flex gap-1 overflow-x-auto border-t border-border/70 px-3 md:hidden">
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            className="whitespace-nowrap rounded-full px-3 py-2.5 text-xs text-muted-foreground transition-colors"
            activeProps={{ className: "text-foreground font-medium" }}
            activeOptions={{ exact: n.to === "/" }}
          >
            {n.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
