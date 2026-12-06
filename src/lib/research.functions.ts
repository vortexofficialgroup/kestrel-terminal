import { invokeEdge } from "./edge";
import type { InstitutionalDossier } from "./dossier";

const STORAGE_KEY = "kestrel:company-dossiers:v1";
const MAX_SAVED_DOSSIERS = 12;
const savedDossiers = new Map<string, StoredDossier>();

let legacyStorageCleared = false;

interface StoredDossier {
  slug: string;
  updatedAt: string;
  dossier: InstitutionalDossier;
}

export interface RecentDossier {
  entity_slug: string;
  entity_name: string;
  segment: InstitutionalDossier["segment"];
  updated_at: string;
}

export type ResearchResult =
  | {
      ok: true;
      slug: string;
      dossier: InstitutionalDossier;
      sourceCount: number;
      elapsedMs: number;
    }
  | { ok: false; error: string };

function clearLegacyStorage(): void {
  if (legacyStorageCleared || typeof window === "undefined") return;
  legacyStorageCleared = true;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Could not clear previously saved company dossiers", error);
  }
}

function withCollectionDefaults(dossier: InstitutionalDossier): InstitutionalDossier {
  return {
    ...dossier,
    remediationRoadmap: Array.isArray(dossier.remediationRoadmap) ? dossier.remediationRoadmap : [],
    regulatoryCoverage: Array.isArray(dossier.regulatoryCoverage) ? dossier.regulatoryCoverage : [],
    auditWorkstreamRouting: Array.isArray(dossier.auditWorkstreamRouting)
      ? dossier.auditWorkstreamRouting
      : [],
    governanceRiskRadar: Array.isArray(dossier.governanceRiskRadar)
      ? dossier.governanceRiskRadar
      : [],
    sources: Array.isArray(dossier.sources) ? dossier.sources : [],
  };
}

export function saveDossierLocally(slug: string, dossier: InstitutionalDossier): void {
  if (typeof window === "undefined") {
    throw new Error("Company dossiers can only be saved in a browser.");
  }
  clearLegacyStorage();

  const next: StoredDossier[] = [
    { slug, updatedAt: new Date().toISOString(), dossier: withCollectionDefaults(dossier) },
    ...Array.from(savedDossiers.values()).filter((saved) => saved.slug !== slug),
  ].slice(0, MAX_SAVED_DOSSIERS);

  savedDossiers.clear();
  for (const saved of next) savedDossiers.set(saved.slug, saved);
}

export function listRecentDossiers(): RecentDossier[] {
  clearLegacyStorage();
  return Array.from(savedDossiers.values())
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(({ slug, updatedAt, dossier }) => ({
      entity_slug: slug,
      entity_name: dossier.entityName,
      segment: dossier.segment,
      updated_at: updatedAt,
    }));
}

export function getDossier({ data }: { data: { slug: string } }): InstitutionalDossier | null {
  clearLegacyStorage();
  const saved = savedDossiers.get(data.slug);
  return saved ? withCollectionDefaults(saved.dossier) : null;
}

/** Calls the research Edge Function; generated results are stored only by the browser. */
export const runResearch = async ({
  data,
}: {
  data: { entity: string; deep?: boolean };
}): Promise<ResearchResult> => {
  try {
    const result = await invokeEdge<ResearchResult>("research-entity", {
      query: data.entity,
      deep: data.deep ?? false,
    });
    return result.ok ? { ...result, dossier: withCollectionDefaults(result.dossier) } : result;
  } catch (error) {
    console.error("Research failed", error);
    const detail = error instanceof Error ? error.message : "";
    return {
      ok: false,
      error: detail
        ? `The research pipeline couldn't complete this dossier (${detail}). Please try again.`
        : "The research pipeline couldn't complete this dossier. Please try again.",
    };
  }
};
