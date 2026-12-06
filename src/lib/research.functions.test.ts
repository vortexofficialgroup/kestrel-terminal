import { beforeEach, describe, expect, it } from "vitest";
import { getDossier, listRecentDossiers, saveDossierLocally } from "./research.functions";
import { PRESET_DOSSIERS } from "./presets";

describe("browser dossier storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("saves generated dossiers locally and lists them without a database", () => {
    const dossier = { ...PRESET_DOSSIERS[0]!, isPreset: false };

    saveDossierLocally(dossier.slug, dossier);

    expect(getDossier({ data: { slug: dossier.slug } })).toEqual(dossier);
    expect(listRecentDossiers()).toEqual([
      {
        entity_slug: dossier.slug,
        entity_name: dossier.entityName,
        segment: dossier.segment,
        updated_at: expect.any(String),
      },
    ]);
  });
});
