import { describe, expect, it } from "vitest";
import {
  normaliseVendor,
  reconcileTransactions,
  vendorSimilarity,
  type Transaction,
} from "./reconciliation";

function tx(
  id: string,
  kind: Transaction["kind"],
  date: string,
  vendor: string,
  amount: number,
): Transaction {
  return {
    id,
    sheetId: kind === "receipt" ? "master" : "bank",
    rowIndex: 0,
    kind,
    date,
    timestamp: Date.parse(`${date}T00:00:00.000Z`),
    vendor,
    description: vendor,
    amount,
  };
}

describe("Cross-file reconciliation", () => {
  it("normalises common UAE card descriptors", () => {
    expect(normaliseVendor("AMZN MKTP AE")).toBe("amazon marketplace");
    expect(vendorSimilarity("AMZN MKTP", "Amazon.ae")).toBeGreaterThan(0.6);
  });

  it("matches fuzzy vendors by amount and ±3-day date window", () => {
    const result = reconcileTransactions(
      [tx("r1", "receipt", "2026-11-04", "Amazon.ae", 995)],
      [tx("p1", "payment", "2026-11-06", "AMZN MKTP AE", 995)],
    );
    expect(result.matches).toHaveLength(1);
    expect(result.discrepancies).toHaveLength(0);
  });

  it("isolates duplicate bills and unmatched charges", () => {
    const result = reconcileTransactions(
      [
        tx("r1", "receipt", "2026-11-04", "Careem", 45),
        tx("r2", "receipt", "2026-11-05", "Careem", 45),
        tx("r3", "receipt", "2026-11-07", "Carrefour", 120),
      ],
      [
        tx("p1", "payment", "2026-11-06", "Careem", 45),
        tx("p2", "payment", "2026-11-08", "Unknown vendor", 300),
      ],
    );
    expect(result.matches).toHaveLength(1);
    expect(result.discrepancies.some((d) => d.kind === "duplicate-charge")).toBe(true);
    expect(result.discrepancies.some((d) => d.kind === "unmatched-bank-debit")).toBe(true);
  });
});
