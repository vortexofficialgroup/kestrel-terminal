import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "framer-motion";
import { History, Loader2, Search, Zap } from "lucide-react";
import { toast } from "sonner";
import { DossierSkeleton, DossierView } from "@/components/terminal/dossier-view";
import { useTerminal } from "@/components/terminal/terminal-context";
import type { InstitutionalDossier } from "@/lib/dossier";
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
      { title: "Research — Kestrel" },
      {
        name: "description",
        content:
          "Build a source-linked pre-audit dossier on any company in seconds.",
      },
      { property: "og:title", content: "Research — Kestrel" },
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

  const shortName = (name: string) => name.replace(/ \(Fictional Sample\)$/, "").split(" ")[0];
  const chip = (active: boolean) =>
    `max-w-full truncate rounded-full border px-3.5 py-1.5 text-[13px] transition-colors duration-200 ${
      active
        ? "border-primary bg-primary text-primary-foreground"
        : "border-border bg-card text-foreground/80 hover:border-hairline-strong hover:text-foreground"
    }`;

  return (
    <div className="mx-auto max-w-[1200px] px-5 pb-16 pt-7 sm:pt-9 lg:px-8 lg:pt-11">
      <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] sm:text-[32px]">
        Research a company
      </h1>
      <p className="mt-1.5 text-[14.5px] text-muted-foreground">
        Type a company name to build its pre-audit dossier from public sources.
      </p>

      {/* Live search */}
      <form
        onSubmit={runSearch}
        className="panel mt-5 flex items-center gap-2 !rounded-full p-1.5 pl-2 transition-shadow duration-300 focus-within:border-hairline-strong sm:p-2 sm:pl-3"
      >
        <Search className="ml-2 size-4 shrink-0 text-muted-foreground" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Company name"
          aria-label="Company name"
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

      {/* Open a sample or a dossier from this browser */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="mr-0.5 text-[13px] text-muted-foreground">Samples</span>
        {PRESET_DOSSIERS.map((p) => (
          <button
            key={p.slug}
            onClick={() => navigate({ search: { entity: p.slug } })}
            aria-pressed={preset?.slug === p.slug}
            className={chip(preset?.slug === p.slug)}
          >
            {shortName(p.entityName)}
          </button>
        ))}
        {recent.length > 0 && (
          <>
            <span aria-hidden className="mx-1 h-4 w-px bg-border" />
            <History className="size-4 shrink-0 text-muted-foreground" aria-label="Recent" />
            {recent.slice(0, 6).map((r) => (
              <button
                key={r.entity_slug}
                onClick={() => navigate({ search: { entity: r.entity_slug } })}
                aria-pressed={entity === r.entity_slug}
                className={chip(entity === r.entity_slug)}
              >
                {r.entity_name}
              </button>
            ))}
          </>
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
            That dossier isn't available. Open a sample or search for the company again.
          </div>
        )}
      </div>
    </div>
  );
}
