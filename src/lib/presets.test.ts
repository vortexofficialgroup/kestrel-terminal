import { describe, expect, it } from "vitest";
import { SEGMENTS } from "./dossier";
import { PRESET_DOSSIERS } from "./presets";

describe("fictional company presets", () => {
  it("keeps exactly the three commercial sectors and no real company profiles", () => {
    expect(SEGMENTS.map(({ id }) => id)).toEqual([
      "FINANCIAL_CORE_SYSTEMS",
      "TELECOM_CLOUD_ITSM",
      "B2B_SAAS",
    ]);
    expect(PRESET_DOSSIERS).toHaveLength(3);
    expect(new Set(PRESET_DOSSIERS.map(({ segment }) => segment))).toEqual(
      new Set(SEGMENTS.map(({ id }) => id)),
    );
    expect(PRESET_DOSSIERS.every(({ entityName }) => entityName.includes("Fictional Sample"))).toBe(
      true,
    );
    expect(
      PRESET_DOSSIERS.every((dossier) =>
        dossier.sources.every((source) => source.url.startsWith("https://example.com/")),
      ),
    ).toBe(true);
  });
});
