import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { KestrelMark } from "@/components/terminal/kestrel-mark";
import { Button } from "@/components/ui/button";
import { AGENTS } from "@/lib/agents";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/agents" as const, label: "Agents" },
  { to: "/sandbox" as const, label: "Live sandbox" },
];

const ANCHORS = [
  { to: "/" as const, hash: "how-it-works", label: "How it works" },
  { to: "/" as const, hash: "why-kestrel", label: "Why Kestrel" },
];

export function SiteShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-h-screen flex-col", className)}>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}

function SiteHeader() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="glass-strong mx-auto w-full max-w-[1240px] rounded-[26px] px-3 py-2.5">
        <div className="flex items-center gap-3">
          <Link to="/" className="group flex min-w-0 items-center gap-2.5">
            <span className="relative grid size-10 shrink-0 place-items-center rounded-[15px] border border-white/12 bg-black/20 shadow-[inset_0_1px_0_0_oklch(1_0_0/14%)]">
              <span className="spectral-orb absolute inset-[3px] rounded-[12px] opacity-90" />
              <span className="absolute inset-[3px] rounded-[12px] bg-[radial-gradient(circle_at_35%_25%,oklch(1_0_0/38%),transparent_45%)]" />
              <span className="display relative text-sm font-bold text-[oklch(0.15_0.02_170)]">
                K
              </span>
            </span>
            <span className="min-w-0 leading-none">
              <span className="flex items-center gap-2">
                <span className="truncate text-[14px] font-semibold tracking-[-0.02em]">
                  Kestrel Terminal
                </span>
                <span className="hidden items-center gap-1 rounded-full border border-mint/20 bg-mint/[0.07] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wider text-mint sm:inline-flex">
                  <span className="size-1 animate-pulse-dot rounded-full bg-mint" />
                  Control plane
                </span>
              </span>
              <span className="mt-1 block truncate text-[10px] text-muted-foreground">
                Financial agents for the close
              </span>
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-0.5 rounded-full border border-white/8 bg-black/20 p-1 lg:flex">
            {NAV.map((item) => {
              const active = pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={cn(
                    "relative inline-flex items-center rounded-full px-3.5 py-2 text-[11px] font-medium transition-all duration-300",
                    active
                      ? "bg-white/10 text-foreground shadow-[inset_0_1px_0_0_oklch(1_0_0/10%),0_8px_24px_-14px_oklch(0_0_0/80%)]"
                      : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground",
                  )}
                >
                  {item.label}
                  {active && (
                    <span className="absolute inset-x-5 -bottom-[3px] h-px bg-gradient-to-r from-transparent via-mint/80 to-transparent" />
                  )}
                </Link>
              );
            })}
            {ANCHORS.map((item) => (
              <Link
                key={item.hash}
                to={item.to}
                hash={item.hash}
                className="rounded-full px-3.5 py-2 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto hidden items-center gap-2 sm:flex">
            <Button variant="outline" size="sm" asChild>
              <Link to="/sandbox" className="gap-1.5">
                Open sandbox
              </Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/agents" className="gap-1.5">
                Meet the agents
                <ArrowRight className="size-3.5" />
              </Link>
            </Button>
          </div>

          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="ml-auto grid size-10 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-foreground transition-colors hover:bg-white/[0.08] sm:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>

        {open && (
          <div className="mt-2 border-t border-white/8 pt-2 sm:hidden">
            <div className="grid gap-1">
              {NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
              {ANCHORS.map((item) => (
                <Link
                  key={item.hash}
                  to={item.to}
                  hash={item.hash}
                  className="rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link to="/sandbox">Open sandbox</Link>
              </Button>
              <Button size="sm" asChild>
                <Link to="/agents">Meet the agents</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="relative mt-16 border-t border-white/8 px-3 pb-8 pt-12 sm:px-5">
      <div className="mx-auto w-full max-w-[1240px]">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="relative grid size-9 place-items-center rounded-xl border border-white/12 bg-black/20">
                <KestrelMark className="size-5" />
              </span>
              <span className="text-sm font-semibold tracking-tight">Kestrel Terminal</span>
            </Link>
            <p className="mt-4 max-w-xs text-xs leading-5 text-muted-foreground">
              Four financial agents that audit tax, catch fraud, reconcile the close and enforce
              spend policy before money moves.
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {["UAE & GCC", "US · UK", "Middle East"].map((region) => (
                <span
                  key={region}
                  className="rounded-full border border-white/10 bg-white/[0.035] px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-muted-foreground"
                >
                  {region}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="eyebrow">Agents</div>
            <ul className="mt-3 space-y-2">
              {AGENTS.map((agent) => (
                <li key={agent.slug}>
                  <Link
                    to="/agents/$slug"
                    params={{ slug: agent.slug }}
                    className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {agent.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="eyebrow">Platform</div>
            <ul className="mt-3 space-y-2">
              <li>
                <Link
                  to="/sandbox"
                  className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  Live sandbox
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  hash="how-it-works"
                  className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  How it works
                </Link>
              </li>
              <li>
                <Link
                  to="/"
                  hash="why-kestrel"
                  className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  Why Kestrel
                </Link>
              </li>
              <li>
                <Link
                  to="/agents"
                  className="text-xs text-muted-foreground transition-colors hover:text-foreground"
                >
                  All agents
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="eyebrow">Coverage</div>
            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              UAE and GCC SMEs, enterprises and accounting firms. US, UK and Middle East finance
              teams. High-volume e-commerce, logistics and SaaS scale-ups. Mid-market and enterprise
              custom builds.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-white/8 pt-5 text-[10px] leading-5 text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Kestrel Terminal. All rights reserved.</p>
          <p className="max-w-xl sm:text-right">
            Pre-audit output supports, and does not replace, professional tax or audit advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
