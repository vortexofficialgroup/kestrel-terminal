import { beforeEach, describe, expect, it, vi } from "vitest";
import { PRESET_DOSSIERS } from "./presets";

describe("browser dossier storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.resetModules();
  });

  it("keeps dossiers in memory, repairs missing sections, and clears legacy storage", async () => {
    const { getDossier, listRecentDossiers, saveDossierLocally } =
      await import("./research.functions");
    const dossier = { ...PRESET_DOSSIERS[0]!, isPreset: false };
    Reflect.set(dossier, "regulatoryCoverage", undefined);
    Reflect.set(dossier, "sources", undefined);

    saveDossierLocally(dossier.slug, dossier);

    expect(getDossier({ data: { slug: dossier.slug } })).toMatchObject({
      ...dossier,
      regulatoryCoverage: [],
      sources: [],
    });
    expect(listRecentDossiers()).toEqual([
      {
        entity_slug: dossier.slug,
        entity_name: dossier.entityName,
        segment: dossier.segment,
        updated_at: expect.any(String),
      },
    ]);
    expect(window.localStorage.getItem("kestrel:company-dossiers:v1")).toBeNull();

    vi.resetModules();
    const freshModule = await import("./research.functions");
    expect(freshModule.getDossier({ data: { slug: dossier.slug } })).toBeNull();
  });
});
