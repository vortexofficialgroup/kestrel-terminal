import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";
import {
  excelSerialToDate,
  normalizeDate,
  parseAccountingNumber,
  readWorkbook,
} from "./excelParser";

function workbookBlob(): Blob {
  const ws = XLSX.utils.aoa_to_sheet([
    ["Acme Trading LLC"],
    ["Petty cash report"],
    [],
    ["Category", "Date", "Vendor", "Amount"],
    ["Office", 46361, "Carrefour", 120],
    [null, 46362, "RTA", 45],
    ["Office", null, "Du", 80],
    ["Grand Total", null, null, 245],
  ]);
  ws["!merges"] = [{ s: { r: 4, c: 0 }, e: { r: 5, c: 0 } }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Petty Cash");
  const data = XLSX.write(wb, { type: "array", bookType: "xlsx" }) as ArrayBuffer;
  const blob = new Blob([data]);
  Object.defineProperty(blob, "arrayBuffer", { value: async () => data });
  return blob;
}

describe("Excel un-messing", () => {
  it("detects the real header row beneath title banners", async () => {
    const info = await readWorkbook(workbookBlob(), "Petty_Cash.xlsx");
    expect(info.sheets[0]?.headerRow).toBe(3);
    expect(info.cleanedSheets[0]?.columns).toEqual(["Category", "Date", "Vendor", "Amount"]);
  });

  it("unmerges/forward-fills grouped categories and strips total rows", async () => {
    const info = await readWorkbook(workbookBlob(), "Petty_Cash.xlsx");
    const sheet = info.cleanedSheets[0]!;
    expect(sheet.rows).toHaveLength(3);
    expect(sheet.rows[1]?.[0]?.value).toBe("Office");
    expect(info.sheets[0]?.strippedTotalRows).toEqual([7]);
  });

  it("keeps citations on the real source row after filtering", async () => {
    const info = await readWorkbook(workbookBlob(), "Petty_Cash.xlsx");
    const sheet = info.cleanedSheets[0]!;
    expect(sheet.rows[0]?.[1]?.source?.cellRef).toBe("Petty Cash!B5");
    expect(sheet.rows[1]?.[1]?.source?.cellRef).toBe("Petty Cash!B6");
  });

  it("converts Excel serial dates and UAE day-first dates", () => {
    expect(excelSerialToDate(46361)).toBe("2026-12-05");
    expect(normalizeDate("05/12/2026")).toBe("2026-12-05");
    expect(normalizeDate("31/12/2026")).toBe("2026-12-31");
  });

  it("parses accounting negatives and currency prefixes", () => {
    expect(parseAccountingNumber("(AED 1,250.00)")).toBe(-1250);
    expect(parseAccountingNumber("$-90.50")).toBe(-90.5);
  });
});
