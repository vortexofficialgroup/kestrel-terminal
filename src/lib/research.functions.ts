import { invokeEdge } from "./edge";
import type { InstitutionalDossier } from "./dossier";

const STORAGE_KEY = "kestrel:company-dossiers:v1";
const MAX_SAVED_DOSSIERS = 12;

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

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStoredDossier(value: unknown): value is StoredDossier {
  if (!isRecord(value) || typeof value.slug !== "string" || typeof value.updatedAt !== "string") {
    return false;
  }
  if (!isRecord(value.dossier)) return false;
  return (
    value.dossier.schemaVersion === 2 &&
    typeof value.dossier.entityName === "string" &&
    typeof value.dossier.segment === "string"
  );
}

function readStoredDossiers(): StoredDossier[] {
  if (typeof window === "undefined") {
    throw new Error("Company dossiers can only be read in a browser.");
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Browser dossier storage has an invalid format.");
  }

  const valid = parsed.filter(isStoredDossier);
  if (valid.length !== parsed.length) {
    console.warn("Ignoring malformed records in browser dossier storage.");
  }
  return valid;
}

export function saveDossierLocally(slug: string, dossier: InstitutionalDossier): void {
  if (typeof window === "undefined") {
    throw new Error("Company dossiers can only be saved in a browser.");
  }

  const next: StoredDossier[] = [
    { slug, updatedAt: new Date().toISOString(), dossier },
    ...readStoredDossiers().filter((saved) => saved.slug !== slug),
  ].slice(0, MAX_SAVED_DOSSIERS);

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function listRecentDossiers(): RecentDossier[] {
  return readStoredDossiers()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(({ slug, updatedAt, dossier }) => ({
      entity_slug: slug,
      entity_name: dossier.entityName,
      segment: dossier.segment,
      updated_at: updatedAt,
    }));
}

export function getDossier({ data }: { data: { slug: string } }): InstitutionalDossier | null {
  return readStoredDossiers().find((saved) => saved.slug === data.slug)?.dossier ?? null;
}

/** Calls the research Edge Function; generated results are stored only by the browser. */
export const runResearch = async ({
  data,
}: {
  data: { entity: string; deep?: boolean };
}): Promise<ResearchResult> => {
  try {
    return await invokeEdge<ResearchResult>("research-entity", {
      query: data.entity,
      deep: data.deep ?? false,
    });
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
