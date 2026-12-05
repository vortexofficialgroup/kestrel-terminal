import { describe, expect, it } from "vitest";
import { groupTextSpans, parseStatementLines, type PdfTextSpan } from "./pdfStatement";

function span(row: number, str: string, page: number, x = 40): PdfTextSpan {
  return {
    str,
    x,
    y: 700 - row * 30,
    width: str.length * 5,
    height: 10,
    page,
    pageWidth: 600,
    pageHeight: 800,
  };
}

describe("PDF bank statement parsing", () => {
  it("strips repeated headers/footers and parses multi-page rows", () => {
    const lines = groupTextSpans([
      span(0, "Emirates NBD", 1),
      span(1, "Statement of account", 1),
      span(4, "04/11/2026 AMZN MKTP 995.00 4,995.00", 1),
      span(20, "Page 1 of 2", 1),
      span(0, "Emirates NBD", 2),
      span(1, "Statement of account", 2),
      span(4, "05/11/2026 Careem 45.00 4,950.00", 2),
      span(20, "Page 2 of 2", 2),
    ]);
    const parsed = parseStatementLines(lines);

    expect(parsed.transactions).toHaveLength(2);
    expect(parsed.transactions[0]).toMatchObject({
      date: "2026-11-04",
      amount: 995,
      balance: 4995,
      page: 1,
    });
    expect(parsed.transactions[0]?.description).toContain("AMZN MKTP");
    expect(parsed.transactions[1]?.date).toBe("2026-11-05");
    expect(parsed.transactions[1]?.bbox.width).toBeGreaterThan(0);
  });
});
