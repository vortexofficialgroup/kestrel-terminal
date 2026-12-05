import type { BoundingBox, Cell, Sheet, SourceLineage } from "@/lib/workspace";

export interface PdfTextSpan {
  str: string;
  x: number;
  y: number;
  width: number;
  height: number;
  page: number;
  pageWidth: number;
  pageHeight: number;
}

export interface PdfLine {
  page: number;
  y: number;
  spans: PdfTextSpan[];
  text: string;
  bbox: BoundingBox;
}

export interface StatementTransaction {
  date: string;
  description: string;
  amount: number;
  debit: number | null;
  credit: number | null;
  balance: number | null;
  page: number;
  bbox: BoundingBox;
  raw: string;
}

export interface ParsedStatement {
  pageCount: number;
  transactions: StatementTransaction[];
  skippedLines: number;
}

const DATE_START = /^(\d{1,2}[/-]\d{1,2}[/-]\d{2,4}|\d{4}-\d{2}-\d{2})\b/;
const AMOUNT = /(?:^|\s)([-+]?\(?\d{1,3}(?:,\d{3})*(?:\.\d{1,2})\)?)(?:\s*(Cr|Dr))?/gi;

export function groupTextSpans(spans: PdfTextSpan[], tolerance = 2.5): PdfLine[] {
  const byPage = new Map<number, PdfTextSpan[]>();
  for (const span of spans) {
    if (!span.str || !span.str.trim()) continue;
    const list = byPage.get(span.page) ?? [];
    list.push(span);
    byPage.set(span.page, list);
  }

  const lines: PdfLine[] = [];
  for (const [page, pageSpans] of [...byPage.entries()].sort((a, b) => a[0] - b[0])) {
    const groups: PdfTextSpan[][] = [];
    for (const span of [...pageSpans].sort((a, b) => b.y - a.y || a.x - b.x)) {
      const group = groups.find((g) => Math.abs(g[0]!.y - span.y) <= tolerance);
      if (group) group.push(span);
      else groups.push([span]);
    }
    for (const group of groups) {
      group.sort((a, b) => a.x - b.x);
      const first = group[0]!;
      lines.push({
        page,
        y: first.y,
        spans: group,
        text: group
          .map((s) => s.str)
          .join(" ")
          .replace(/\s+/g, " ")
          .trim(),
        bbox: lineBbox(group),
      });
    }
  }
  return lines;
}

/**
 * Bank PDFs repeat page furniture and legal footers on every page. Remove lines
 * whose normalised text appears on more than one page before parsing rows.
 */
export function stripRepeatedLines(lines: PdfLine[]): PdfLine[] {
  const pagesByKey = new Map<string, Set<number>>();
  for (const line of lines) {
    const key = normaliseFurniture(line.text);
    if (!key) continue;
    const pages = pagesByKey.get(key) ?? new Set<number>();
    pages.add(line.page);
    pagesByKey.set(key, pages);
  }
  return lines.filter((line) => {
    if (DATE_START.test(line.text)) return true;
    const pages = pagesByKey.get(normaliseFurniture(line.text));
    return !pages || pages.size < 2;
  });
}

export function parseStatementLines(lines: PdfLine[]): ParsedStatement {
  const transactions: StatementTransaction[] = [];
  let skippedLines = 0;
  let maxPage = 1;

  for (const line of stripRepeatedLines(lines)) {
    maxPage = Math.max(maxPage, line.page);
    const dateMatch = line.text.match(DATE_START);
    if (!dateMatch) {
      if (line.text.trim()) skippedLines++;
      continue;
    }

    const date = parseStatementDate(dateMatch[1]!);
    if (!date) {
      skippedLines++;
      continue;
    }

    const afterDate = line.text.slice(dateMatch[0].length).trim();
    const amounts = extractAmounts(afterDate);
    if (amounts.length === 0) {
      skippedLines++;
      continue;
    }

    const amountMatch = amounts[amounts.length - 1]!;
    const balanceMatch = amounts.length >= 2 ? amounts[amounts.length - 1] : null;
    const primary = balanceMatch ? amounts[amounts.length - 2]! : amountMatch;
    const amount = Math.abs(primary.value);
    if (!Number.isFinite(amount) || amount === 0) {
      skippedLines++;
      continue;
    }

    const description = stripAmounts(afterDate)
      .replace(/\b(?:Dr|Cr)\b/gi, "")
      .trim();
    const isCredit = /\bcr\b/i.test(primary.suffix ?? "") || /\bcredit\b/i.test(description);
    const isDebit = /\bdr\b/i.test(primary.suffix ?? "") || !isCredit;

    transactions.push({
      date,
      description: description || "Bank transaction",
      amount,
      debit: isDebit ? amount : null,
      credit: isCredit ? amount : null,
      balance: balanceMatch?.value ?? null,
      page: line.page,
      bbox: line.bbox,
      raw: line.text,
    });
  }

  return { pageCount: maxPage, transactions, skippedLines };
}

export function parseStatementDate(raw: string): string | null {
  const s = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/);
  if (!m) return null;
  const first = parseInt(m[1]!, 10);
  const second = parseInt(m[2]!, 10);
  const year = m[3]!.length === 2 ? 2000 + parseInt(m[3]!, 10) : parseInt(m[3]!, 10);
  const day = first > 12 ? first : second > 12 ? second : first;
  const month = first > 12 ? second : second > 12 ? first : second;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  )
    return null;
  return date.toISOString().slice(0, 10);
}

export function statementSheet(
  parsed: ParsedStatement,
  sourceId: string,
  sourceName: string,
  sheetId = `pdf-statement-${sourceId}`,
): Sheet {
  const columns = ["Date", "Description", "Amount", "Debit", "Credit", "Balance", "Page"];
  const rows: Cell[][] = parsed.transactions.map((tx) => {
    const lineage: SourceLineage = {
      sourceId,
      sourceName,
      kind: "pdf",
      page: tx.page,
      bbox: tx.bbox,
      confidence: 0.9,
    };
    const cell = (value: string | number | null): Cell => ({
      value,
      raw: value,
      result: value,
      source: lineage,
      confidence: 0.9,
    });
    return [
      cell(tx.date),
      cell(tx.description),
      cell(tx.amount),
      cell(tx.debit),
      cell(tx.credit),
      cell(tx.balance),
      cell(tx.page),
    ];
  });
  return {
    id: sheetId,
    name: sourceName.replace(/\.pdf$/i, "") || "Bank statement",
    role: "Transaction Ledger",
    columns,
    rows,
    sourceName,
    headerMetadata: { pageCount: String(parsed.pageCount) },
  };
}

export async function extractStatementFromPdf(
  file: File | Blob,
  maxPages = 40,
): Promise<{ parsed: ParsedStatement; pageCount: number }> {
  const pdfjs = await import("pdfjs-dist");
  if (typeof window !== "undefined") {
    try {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
    } catch {
      pdfjs.GlobalWorkerOptions.workerSrc = `${import.meta.env.BASE_URL ?? "/"}pdf.worker.min.mjs`;
    }
  }
  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const count = Math.min(doc.numPages, maxPages);
  const spans: PdfTextSpan[] = [];

  for (let p = 1; p <= count; p++) {
    const page = await doc.getPage(p);
    const viewport = page.getViewport({ scale: 1 });
    const text = await page.getTextContent();
    for (const item of text.items) {
      if (!("str" in item) || !item.str.trim()) continue;
      const transform = item.transform;
      spans.push({
        str: item.str,
        x: transform[4] ?? 0,
        y: transform[5] ?? 0,
        width: item.width ?? 0,
        height: item.height ?? 8,
        page: p,
        pageWidth: viewport.width,
        pageHeight: viewport.height,
      });
    }
    page.cleanup();
  }

  const parsed = parseStatementLines(groupTextSpans(spans));
  return { parsed: { ...parsed, pageCount: doc.numPages }, pageCount: doc.numPages };
}

function lineBbox(spans: PdfTextSpan[]): BoundingBox {
  const left = Math.min(...spans.map((s) => s.x));
  const right = Math.max(...spans.map((s) => s.x + s.width));
  const bottom = Math.min(...spans.map((s) => s.y));
  const top = Math.max(...spans.map((s) => s.y + s.height));
  const pageWidth = spans[0]?.pageWidth || 1;
  const pageHeight = spans[0]?.pageHeight || 1;
  return {
    x: (left / pageWidth) * 100,
    y: (1 - top / pageHeight) * 100,
    width: ((right - left) / pageWidth) * 100,
    height: ((top - bottom) / pageHeight) * 100,
    label: "Statement row",
  };
}

function normaliseFurniture(text: string): string {
  return text
    .toLowerCase()
    .replace(/page\s*\d+\s*(of|\/)\s*\d+/g, "")
    .replace(/\d+/g, "#")
    .replace(/[^a-z#]+/g, " ")
    .trim();
}

function extractAmounts(text: string): Array<{ value: number; suffix?: string }> {
  const out: Array<{ value: number; suffix?: string }> = [];
  for (const match of text.matchAll(AMOUNT)) {
    const value = parseAmount(match[1] ?? "");
    if (value === null) continue;
    out.push({ value, suffix: match[2]?.toUpperCase() });
  }
  return out;
}

function stripAmounts(text: string): string {
  return text.replace(AMOUNT, " ");
}

function parseAmount(raw: string): number | null {
  let s = raw.trim();
  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  if (s.startsWith("-")) {
    negative = true;
    s = s.slice(1);
  }
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? (negative ? -n : n) : null;
}
