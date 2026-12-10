import type { DossierSource, SearchProvider } from "@/lib/dossier";
import { PROVIDER_LABEL } from "@/lib/dossier";

export function SourceBadges({
  refs,
  sources,
}: {
  refs?: number[] | undefined;
  sources: DossierSource[];
}) {
  if (!refs?.length) return null;
  return (
    <span className="inline-flex flex-wrap gap-1">
      {refs.map((r) => {
        const s = sources[r];
        if (!s) return null;
        return <SourceBadge key={r} index={r} source={s} />;
      })}
    </span>
  );
}

const TONE: Record<SearchProvider, string> = {
  RESEARCH: "text-emerald hover:bg-emerald/10",
  SEARCH: "text-azure hover:bg-azure/10",
  REFERENCE: "text-muted-foreground hover:bg-secondary hover:text-foreground",
};

export function SourceBadge({ index, source }: { index: number; source: DossierSource }) {
  return (
    <a
      href={source.url}
      target="_blank"
      rel="noreferrer"
      title={`${source.title} — ${PROVIDER_LABEL[source.provider]}`}
      className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-border bg-card px-2 py-0.5 text-[11px] transition-colors duration-200 ${TONE[source.provider]}`}
    >
      Source {index + 1}
    </a>
  );
}
