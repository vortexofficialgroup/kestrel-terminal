import type {
  BookkeepingRow,
  Cell,
  Sheet,
  SourceLineage,
  TaxStatus,
  Workspace,
} from "@/lib/workspace";
import { RECEIPT_COLUMNS, cryptoRandomId } from "@/lib/workspace";
import { recalculateSheet } from "@/lib/formulaEngine";
import { supabase } from "@/integrations/supabase/client";
import { warmFxForCurrency } from "@/lib/fxRates";

export interface ReceiptExtraction {
  receiptId: string;
  date: string;
  merchantName: string;
  itemSummary: string;
  supplierTrn: string;
  paymentMethod: BookkeepingRow["Payment_Method"];
  accountCode: string;
  bookkeepingCategory: string;
  currency: string;
  grossAmount: number;
  confidence: number;
  bboxes: Array<{ label: string; x: number; y: number; width: number; height: number }>;
}

export const SAMPLE_RECEIPT_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="720" viewBox="0 0 420 720">
<rect width="420" height="720" fill="#f8f4ec"/>
<rect x="20" y="20" width="380" height="680" fill="#fff" stroke="#ddd" stroke-width="2"/>
<text x="40" y="60" font-family="monospace" font-size="22" fill="#111">Kestrel Cafe</text>
<text x="40" y="90" font-family="monospace" font-size="12" fill="#555">DIFC, Dubai · TRN 100123456789012</text>
<line x1="40" y1="110" x2="380" y2="110" stroke="#ccc"/>
<text x="40" y="140" font-family="monospace" font-size="12" fill="#333">Date 2026-12-05</text>
<text x="40" y="170" font-family="monospace" font-size="12" fill="#333">1x Flat White        18.00</text>
<text x="40" y="195" font-family="monospace" font-size="12" fill="#333">1x Croissant         12.00</text>
<line x1="40" y1="215" x2="380" y2="215" stroke="#ccc"/>
<text x="40" y="245" font-family="monospace" font-size="13" fill="#111">Subtotal            30.00</text>
<text x="40" y="270" font-family="monospace" font-size="13" fill="#111">VAT 5%               1.43</text>
<text x="40" y="300" font-family="monospace" font-size="16" fill="#111" font-weight="bold">TOTAL AED          31.43</text>
<text x="40" y="340" font-family="monospace" font-size="12" fill="#555">Card · Apple Pay</text>
<text x="40" y="660" font-family="monospace" font-size="10" fill="#999">Simplified Tax Invoice</text>
</svg>`;

export function sampleReceiptImageUrl(): string {
  return `data:image/svg+xml;base64,${btoa(SAMPLE_RECEIPT_SVG)}`;
}

export function isValidTrn(trn: string): boolean {
  const value = trn.replace(/\D/g, "");
  return /^\d{15}$/.test(value) && !/^0+$/.test(value);
}

export function evaluateUaeVatStatus(
  trn: string,
  grossAmount: number,
  currency = "AED",
): TaxStatus {
  const hasTrn = isValidTrn(trn);
  const aed = currency.toUpperCase() === "AED";
  if (aed && grossAmount > 10000) return "Full Tax Invoice Required (>10k AED)";
  if (!hasTrn) return "Missing TRN — Input VAT Blocked";
  return "Valid Simplified Tax Invoice";
}

export function classifyAccountCode(
  merchant: string,
  summary: string,
): { code: string; label: string } {
  const t = `${merchant} ${summary}`.toLowerCase();
  if (/taxi|rta|uber|careem|fuel|petrol|salik|parking/.test(t))
    return { code: "6210", label: "6210 · Ground Transport & Fuel" };
  if (/lunch|dinner|meal|hospitality|restaurant|cafe|coffee|difc/.test(t))
    return { code: "6120", label: "6120 · Client Meals & Hospitality" };
  if (/aws|cloud|software|saas|subscription|microsoft|adobe/.test(t))
    return { code: "6300", label: "6300 · Software & Cloud" };
  if (/utilities|telecom|internet|phone|dewa|etisalat|du/.test(t))
    return { code: "6400", label: "6400 · Utilities & Telecom" };
  if (/office|hardware|carrefour|supplies|equipment/.test(t))
    return { code: "6100", label: "6100 · Office & Hardware" };
  return { code: "6000", label: "6000 · General Expenses" };
}

export function nextReceiptId(existing: number, year = 2026): string {
  return `RCP-${year}-${String(existing + 1).padStart(3, "0")}`;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function buildReceiptRow(
  extraction: ReceiptExtraction,
  sheetRowIndex: number,
  source: SourceLineage,
): Cell[] {
  const gross = round2(extraction.grossAmount);
  const excelRow = sheetRowIndex + 2;
  const netFormula = `=ROUND(K${excelRow}/1.05, 2)`;
  const vatFormula = `=ROUND(K${excelRow}-I${excelRow}, 2)`;
  const net = round2(gross / 1.05);
  const vat = round2(gross - net);
  const status = evaluateUaeVatStatus(extraction.supplierTrn, gross, extraction.currency);
  const lineage: SourceLineage = {
    ...source,
    confidence: extraction.confidence,
    taxStatus: status,
    proofId: extraction.receiptId,
  };
  const bbox = (label: string): SourceLineage["bbox"] | undefined => {
    const found = extraction.bboxes.find((b) => {
      const value = b.label.toLowerCase();
      return (
        value.includes(label) ||
        (label === "merchant" && (value.includes("vendor") || value.includes("supplier"))) ||
        (label === "total" && (value.includes("gross") || value.includes("amount")))
      );
    });
    return found
      ? { x: found.x, y: found.y, width: found.width, height: found.height, label: found.label }
      : undefined;
  };
  const cell = (value: string | number, formula?: string, bboxLabel?: string): Cell => ({
    value,
    raw: value,
    result: value,
    formula,
    confidence: extraction.confidence,
    source: { ...lineage, bbox: bboxLabel ? bbox(bboxLabel) : undefined },
    taxStatus: status,
  });
  return [
    cell(extraction.receiptId),
    cell(extraction.date, undefined, "date"),
    cell(extraction.merchantName, undefined, "merchant"),
    cell(extraction.itemSummary, undefined, "item"),
    cell(extraction.supplierTrn, undefined, "trn"),
    cell(extraction.paymentMethod, undefined, "payment"),
    cell(extraction.accountCode, undefined, "account"),
    cell(extraction.bookkeepingCategory, undefined, "category"),
    cell(net, netFormula, "total"),
    cell(vat, vatFormula, "total"),
    cell(gross, undefined, "total"),
    cell(extraction.currency, undefined, "total"),
    cell(status, undefined, "trn"),
  ];
}

export const RECEIPT_COLUMN_COUNT = RECEIPT_COLUMNS.length;

export async function extractReceiptImage(input: {
  imageBase64: string;
  mimeType: string;
  fileName?: string;
  workspaceId?: string;
  sample?: boolean;
}): Promise<ReceiptExtraction> {
  if (input.sample) return sampleReceiptExtraction();

  // Server-side proprietary engine; provider details are never exposed to the UI.
  try {
    const { data, error } = await supabase.functions.invoke<
      ReceiptExtraction & { ok?: boolean; error?: string; needsConfirmation?: boolean }
    >("ingest-receipt", {
      body: {
        imageBase64: input.imageBase64,
        mimeType: input.mimeType,
        fileName: input.fileName ?? "receipt.jpg",
        workspaceId: input.workspaceId,
      },
    });
    if (!error && data && data.ok !== false && data.merchantName) {
      // Detected non-AED currencies warm the shared 12-hour FX cache.
      void warmFxForCurrency(data.currency);
      return data;
    }
  } catch {
    /* fall through to offline sample-free confirmation */
  }

  // Honest fallback: keep image, do not fabricate. Append an unverified row requiring confirmation.
  return {
    receiptId: nextReceiptId(Date.now() % 1000),
    date: new Date().toISOString().slice(0, 10),
    merchantName: "Unverified Receipt",
    itemSummary: input.fileName ?? "Captured receipt",
    supplierTrn: "",
    paymentMethod: "Card",
    accountCode: "6000",
    bookkeepingCategory: "6000 · General Expenses",
    currency: "AED",
    grossAmount: 0,
    confidence: 0.4,
    bboxes: [],
  };
}

export function sampleReceiptExtraction(): ReceiptExtraction {
  return {
    receiptId: "RCP-2026-014",
    date: "2026-12-05",
    merchantName: "Kestrel Cafe",
    itemSummary: "Flat White + Croissant",
    supplierTrn: "100123456789012",
    paymentMethod: "Apple Pay / Digital",
    accountCode: "6120",
    bookkeepingCategory: "6120 · Client Meals & Hospitality",
    currency: "AED",
    grossAmount: 31.43,
    confidence: 0.98,
    bboxes: [
      { label: "Merchant Name", x: 8, y: 7, width: 55, height: 4 },
      { label: "TRN", x: 8, y: 11, width: 70, height: 3 },
      { label: "Date", x: 8, y: 17, width: 30, height: 3 },
      { label: "Total Amount", x: 8, y: 41, width: 55, height: 4 },
    ],
  };
}

export async function fileToBase64(file: Blob): Promise<string> {
  const buf = await file.arrayBuffer();
  let binary = "";
  const bytes = new Uint8Array(buf);
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function appendReceiptToWorkspace(
  ws: Workspace,
  extraction: ReceiptExtraction,
  imageUrl?: string,
): Workspace {
  const master = ws.sheets.find((s) => s.name === "Master_Reconciled_Ledger");
  if (!master) return ws;
  const sheetRowIndex = master.rows.length; // 0-based; formula row = +1
  const receiptId = extraction.receiptId || nextReceiptId(sheetRowIndex);
  const source: SourceLineage = {
    sourceId: receiptId,
    sourceName: extraction.merchantName,
    kind: "receipt",
    proofId: receiptId,
    confidence: extraction.confidence,
  };
  const row = buildReceiptRow({ ...extraction, receiptId }, sheetRowIndex, source);
  const nextMaster = recalculateSheet({ ...master, rows: [...master.rows, row] }, (name) =>
    ws.sheets.find((s) => s.name === name),
  );
  const sources = [
    ...ws.sources,
    {
      id: receiptId,
      name: `${extraction.merchantName} · ${extraction.date}`,
      kind: "receipt" as const,
      addedAt: new Date().toISOString(),
      receiptId,
      imageUrl,
    },
  ];
  return {
    ...ws,
    sheets: ws.sheets.map((s) => (s.name === "Master_Reconciled_Ledger" ? nextMaster : s)),
    sources,
  };
}

export function newSourceId(): string {
  return cryptoRandomId();
}

export type { BookkeepingRow };
