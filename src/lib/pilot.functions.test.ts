import { beforeEach, describe, expect, it } from "vitest";
import { savePilotSimulation } from "./pilot.functions";
import { ROI_DEFAULTS } from "./roi";

describe("browser pilot-simulation storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("saves scenario inputs to browser storage", () => {
    const result = savePilotSimulation({ data: ROI_DEFAULTS, companyName: "Example Corp" });

    expect(result.ok).toBe(true);
    expect(JSON.parse(window.localStorage.getItem("kestrel:pilot-simulations:v1") ?? "[]")).toEqual(
      [
        {
          id: expect.any(String),
          createdAt: expect.any(String),
          inputs: ROI_DEFAULTS,
          companyName: "Example Corp",
        },
      ],
    );
  });
});
