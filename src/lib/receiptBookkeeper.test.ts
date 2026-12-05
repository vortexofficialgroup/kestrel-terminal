import { describe, expect, it } from "vitest";
import { buildReceiptRow, isValidTrn, sampleReceiptExtraction } from "./receiptBookkeeper";

describe("Receipt trust metadata", () => {
  it("validates 15-digit UAE TRNs without accepting all zeros", () => {
    expect(isValidTrn("100123456789012")).toBe(true);
    expect(isValidTrn("100 1234 5678 9012")).toBe(true);
    expect(isValidTrn("000000000000000")).toBe(false);
    expect(isValidTrn("1234")).toBe(false);
  });

  it("attaches the right bounding box to the right ledger cells", () => {
    const row = buildReceiptRow(sampleReceiptExtraction(), 0, {
      sourceId: "RCP-2026-014",
      sourceName: "Kestrel Cafe",
      kind: "receipt",
      proofId: "RCP-2026-014",
    });
    expect(row[2]?.source?.bbox?.label).toBe("Merchant Name");
    expect(row[10]?.source?.bbox?.label).toBe("Total Amount");
    expect(row[4]?.source?.bbox?.label).toBe("TRN");
  });
});
