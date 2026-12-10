import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { History, Loader2, Search, Zap } from "lucide-react";
import { toast } from "sonner";
import { DossierSkeleton, DossierView } from "@/components/terminal/dossier-view";
import { useTerminal } from "@/components/terminal/terminal-context";
import { SEGMENTS, type InstitutionalDossier } from "@/lib/dossier";
import { findPreset, PRESET_DOSSIERS } from "@/lib/presets";
import {
  getDossier,
  listRecentDossiers,
  runResearch,
  saveDossierLocally,
  type RecentDossier,
} from "@/lib/research.functions";

export const Route = createFileRoute("/sandbox")({
  validateSearch: (s: Record<string, unknown>): { entity?: string; focus?: string; q?: string } => ({
    ...(typeof s["entity"] === "string" ? { entity: s["entity"] } : {}),
    ...(typeof s["focus"] === "string" ? { focus: s["focus"] } : {}),
    ...(typeof s["q"] === "string" ? { q: s["q"].slice(0, 120) } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Company Pre-Audit Sandbox — Kestrel Terminal" },
      {
        name: "description",
        content:
          "Generate source-linked pre-audit dossiers for fictional or commercial B2B SaaS, financial technology, telecom and cloud companies.",
      },
      { property: "og:title", content: "Company Pre-Audit Sandbox — Kestrel Terminal" },
      {
        property: "og:description",
        content:
          "Source-linked company pre-audits in seconds, with control gaps and remediation priorities.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Sandbox,
});

function Sandbox() {
  const { entity, focus, q: initialQuery } = Route.useSearch();
  const navigate = useNavigate({ from: "/sandbox" });
  const { setActiveDossier } = useTerminal();
  const research = useServerFn(runResearch);

  const [recent, setRecent] = useState<RecentDossier[]>([]);
  const [query, setQuery] = useState(initialQuery ?? "");
  const [deep, setDeep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [live, setLive] = useState<{ slug: string; dossier: InstitutionalDossier } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const preset = findPreset(entity) ?? (!entity ? PRESET_DOSSIERS[0] : undefined);
  const needsFetch = !!entity && !preset && live?.slug !== entity;
  const saved = useQuery({
    queryKey: ["dossier", entity],
    queryFn: () => getDossier({ data: { slug: entity! } }),
    enabled: needsFetch,
  });

  const current: { key: string; dossier: InstitutionalDossier } | null = preset
    ? { key: preset.slug, dossier: preset }
    : live && live.slug === entity
      ? { key: live.slug, dossier: live.dossier }
      : saved.data
        ? { key: entity!, dossier: saved.data }
        : null;

  useEffect(() => {
    if (current) setActiveDossier(current.dossier);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current?.key]);

  useEffect(() => {
    try {
      setRecent(listRecentDossiers());
    } catch (error) {
      console.error("Browser-saved dossiers unavailable", error);
      toast.error("Saved browser dossiers couldn't be loaded.");
    }
  }, []);

  useEffect(() => {
    if (focus === "search") inputRef.current?.focus();
  }, [focus]);

  useEffect(() => {
    if (!loading) return;
    setStage(0);
    const timers = [1800, 3200, 6500].map((ms, i) => setTimeout(() => setStage(i + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, [loading]);

  const activeSegment = current?.dossier.segment ?? "FINANCIAL_CORE_SYSTEMS";

  const runSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (q.length < 2 || loading) return;
    setLoading(true);
    const res = await research({ data: { entity: q, deep } }).catch(() => null);
    setLoading(false);
    if (!res || !res.ok) {
      toast.error(res && !res.ok ? res.error : "Research failed. Please try again.");
      return;
    }
    setLive({ slug: res.slug, dossier: res.dossier });
    try {
      saveDossierLocally(res.slug, res.dossier);
      setRecent(listRecentDossiers());
      toast.success(
        `Dossier ready · ${res.sourceCount} sources · ${(res.elapsedMs / 1000).toFixed(1)}s`,
      );
    } catch (error) {
      console.error("Browser dossier save failed", error);
      toast.error("Dossier is ready for this session, but browser storage couldn't save it.");
    }
    void navigate({ search: { entity: res.slug } });
  };

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-8 sm:pt-10 lg:px-8 lg:pt-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-[13px] text-gold">Audit Sandbox</div>
          <h1 className="font-display mt-2 text-[34px] leading-[1.08] sm:text-5xl sm:leading-[1.05] md:text-[56px]">
            Research any company, before the audit.
          </h1>
        </div>
      </div>

      {/* Segment tabs */}
      <div className="mt-6 grid grid-cols-3 gap-1 rounded-2xl border border-border bg-card p-1 shadow-[0_1px_2px_rgb(23_24_27/5%)] sm:flex sm:gap-1.5 sm:rounded-[22px] sm:p-1.5">
        {SEGMENTS.map((s) => {
          const p = PRESET_DOSSIERS.find((d) => d.segment === s.id)!;
          const active =
            preset?.segment === s.id || (!preset && activeSegment === s.id && !!current);
          return (
            <button
              key={s.id}
              onClick={() => navigate({ search: { entity: p.slug } })}
              aria-pressed={active}
              className={`relative min-w-0 rounded-xl px-2 py-2.5 text-center transition-colors duration-300 sm:whitespace-nowrap sm:rounded-2xl sm:px-5 sm:py-3 sm:text-left ${
                active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <span className="block truncate text-[14px] font-medium sm:hidden">{p.entityName.split(" ")[0]}</span>
              <span className={`block truncate text-[11.5px] sm:hidden ${active ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{s.short}</span>
              <span className="hidden text-sm font-medium sm:block">{s.label}</span>
              <span className={`mt-0.5 hidden text-[12px] sm:block ${active ? "text-primary-foreground/70" : "text-muted-foreground"}`}>{p.entityName}</span>
            </button>
          );
        })}
      </div>

      {/* Live search */}
      <div className="mt-5 grid grid-cols-1 gap-3 lg:grid-cols-[1fr_auto]">
        <form
          onSubmit={runSearch}
          className="panel flex items-center gap-2 !rounded-full p-1.5 pl-2 transition-shadow sm:p-2 sm:pl-3 duration-300 focus-within:border-hairline-strong"
        >
          <Search className="ml-2 size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Company name"
            enterKeyHint="search"
            className="h-10 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground sm:text-sm"
            maxLength={120}
          />
          <label className="hidden cursor-pointer items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-hairline-strong hover:text-foreground md:flex">
            <input
              type="checkbox"
              checked={deep}
              onChange={(e) => setDeep(e.target.checked)}
              className="accent-[var(--color-primary)]"
            />
            Deeper research
          </label>
          <button
            type="submit"
            disabled={loading || query.trim().length < 2}
            className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-300 hover:bg-[#0b2f24] disabled:opacity-40 sm:px-6"
          >
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Zap className="size-4" />}
            <span className="hidden sm:inline">Generate dossier</span>
            <span className="sm:hidden">Generate</span>
          </button>
        </form>
        {recent.length > 0 && (
          <div className="panel flex flex-wrap items-center gap-2 p-2 lg:max-w-md">
            <History className="ml-1 size-4 shrink-0 text-muted-foreground" />
            {recent.slice(0, 6).map((r) => (
              <button
                key={r.entity_slug}
                onClick={() => navigate({ search: { entity: r.entity_slug } })}
                className={`max-w-full truncate rounded-full border px-2.5 py-1 text-xs transition-all duration-300 ${
                  entity === r.entity_slug
                    ? "border-primary/30 bg-primary/[0.07] text-primary"
                    : "border-border bg-card text-muted-foreground hover:border-hairline-strong hover:text-foreground"
                }`}
              >
                {r.entity_name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6">
        {loading ? (
          <DossierSkeleton stage={stage} />
        ) : current ? (
          <DossierView key={current.key} dossier={current.dossier} cacheKey={current.key} />
        ) : saved.isLoading ? (
          <DossierSkeleton stage={3} />
        ) : (
          <div className="panel p-10 text-center text-muted-foreground">
            That company dossier isn't available. Pick a sector above or run a live company search.
          </div>
        )}
      </div>
    </div>
  );
}
