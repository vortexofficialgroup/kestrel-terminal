import { Link, useRouterState } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Command, Mic, X } from "lucide-react";
import { useEffect, useState } from "react";
import { KestrelLogo } from "./kestrel-mark";
import { useTerminal } from "./terminal-context";

const NAV = [
  { to: "/", label: "Overview" },
  { to: "/sandbox", label: "Audit Sandbox" },
  { to: "/roi-model", label: "Impact Model" },
] as const;

export function AppHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { setPaletteOpen, setDeskOpen } = useTerminal();
  const [menuOpen, setMenuOpen] = useState(false);
  // Close the phone menu whenever the page changes.
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);
  return (
    <header className={`glass-bar sticky top-0 border-b border-border/70 no-print ${menuOpen ? "z-[60]" : "z-40"}`}>
      <div className="mx-auto flex h-14 max-w-[1200px] items-center gap-6 px-5 md:h-16 lg:px-8">
        <Link to="/" aria-label="Kestrel home" className="shrink-0">
          <KestrelLogo />
        </Link>
        <nav className="mx-auto hidden items-center gap-1 rounded-full border border-border bg-card p-1 shadow-[0_1px_2px_rgb(17_20_18/5%)] md:flex">
          {NAV.map((n) => {
            const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
            return (
              <Link
                key={n.to}
                to={n.to}
                className={`relative rounded-full px-4 py-1.5 text-[13.5px] font-medium transition-colors duration-300 ${
                  active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-primary"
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
            className="hidden items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-[13px] text-foreground shadow-[0_1px_2px_rgb(17_20_18/5%)] transition-colors hover:bg-secondary md:flex"
          >
            <Mic className="size-3.5 text-gold" /> AuditDesk
          </button>
          <button
            onClick={() => setPaletteOpen(true)}
            aria-label="Jump to"
            className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-2 text-[13px] text-muted-foreground shadow-[0_1px_2px_rgb(17_20_18/5%)] transition-colors hover:bg-secondary hover:text-foreground md:flex"
          >
            <Command className="size-3.5" />
            <span className="hidden lg:inline">Jump to…</span>
          </button>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="-mr-2 flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-secondary md:hidden"
          >
            {menuOpen ? (
              <X className="size-5" />
            ) : (
              <span className="flex w-[18px] flex-col gap-[5px]" aria-hidden="true">
                <span className="h-[1.6px] rounded-full bg-current" />
                <span className="h-[1.6px] w-3/4 self-end rounded-full bg-current" />
              </span>
            )}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 bottom-0 top-14 z-40 bg-background md:hidden"
          >
            <motion.nav
              initial={{ y: -8 }}
              animate={{ y: 0 }}
              exit={{ y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="flex h-full flex-col px-5 pb-8 pt-4"
              aria-label="Main"
            >
              {NAV.map((n) => {
                const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
                return (
                  <Link
                    key={n.to}
                    to={n.to}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between border-b border-border py-5 text-[26px] font-semibold tracking-[-0.03em] ${
                      active ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {n.label}
                    {active && <span className="size-2 rounded-full bg-gold" aria-hidden="true" />}
                  </Link>
                );
              })}
              <div className="mt-auto grid gap-3">
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setDeskOpen(true);
                  }}
                  className="flex h-12 items-center justify-center gap-2 rounded-full bg-primary text-[15px] font-medium text-primary-foreground"
                >
                  <Mic className="size-4" /> Ask the AuditDesk
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setPaletteOpen(true);
                  }}
                  className="flex h-12 items-center justify-center gap-2 rounded-full border border-border text-[15px] font-medium"
                >
                  <Command className="size-4" /> Jump to a page
                </button>
              </div>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
