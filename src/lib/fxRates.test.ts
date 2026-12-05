import { describe, expect, it } from "vitest";
import {
  FX_REFRESH_INTERVAL_MS,
  parseFrankfurterRate,
  parseOpenErRate,
} from "../../supabase/functions/_shared/fx";
import { formatFxRate, fxAgeLabel } from "./fxRates";

describe("FX provider parsing", () => {
  it("reads a Frankfurter single-pair response", () => {
    const rate = parseFrankfurterRate(
      { date: "2026-12-05", base: "AED", quote: "USD", rate: 0.27229 },
      "AED",
      "USD",
    );
    expect(rate?.rate).toBeCloseTo(0.27229, 6);
    expect(rate?.observedAt).toBe("2026-12-05T00:00:00.000Z");
  });

  it("reads a Frankfurter multi-pair response", () => {
    const rate = parseFrankfurterRate(
      [
        { date: "2026-12-05", base: "AED", quote: "EUR", rate: 0.25151 },
        { date: "2026-12-05", base: "AED", quote: "USD", rate: 0.27229 },
      ],
      "AED",
      "USD",
    );
    expect(rate?.rate).toBeCloseTo(0.27229, 6);
  });

  it("reads the Open Access fallback response", () => {
    const rate = parseOpenErRate(
      {
        result: "success",
        base_code: "AED",
        time_last_update_unix: 1796428951,
        rates: { USD: 0.272294 },
      },
      "AED",
      "USD",
    );
    expect(rate?.rate).toBeCloseTo(0.272294, 6);
  });

  it("rejects invalid or mismatched responses", () => {
    expect(parseFrankfurterRate({ base: "AED", quote: "USD", rate: -1 }, "AED", "USD")).toBeNull();
    expect(
      parseFrankfurterRate({ base: "AED", quote: "EUR", rate: 0.25 }, "AED", "USD"),
    ).toBeNull();
    expect(parseOpenErRate({ result: "error", rates: { USD: 1 } }, "AED", "USD")).toBeNull();
  });

  it("uses a 12-hour refresh window", () => {
    expect(FX_REFRESH_INTERVAL_MS).toBe(12 * 60 * 60 * 1000);
  });
});

describe("FX presentation", () => {
  it("formats quote precision by magnitude", () => {
    expect(formatFxRate(0.272314)).toBe("0.27231");
    expect(formatFxRate(3.6725)).toBe("3.6725");
    expect(formatFxRate(123.456)).toBe("123.46");
  });

  it("labels refresh age", () => {
    const now = Date.parse("2026-12-05T12:00:00.000Z");
    expect(fxAgeLabel("2026-12-05T11:59:30.000Z", now)).toBe("just now");
    expect(fxAgeLabel("2026-12-05T11:35:00.000Z", now)).toBe("25m ago");
    expect(fxAgeLabel("2026-12-05T07:00:00.000Z", now)).toBe("5h ago");
  });
});
