import * as pdfjs from "pdfjs-dist";

// Use bundled worker; Vite resolves the URL.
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

export interface RenderedPage {
  pageNumber: number;
  dataUrl: string;
  width: number;
  height: number;
  text: string;
}

export async function renderPdfPages(
  source: string | Blob | ArrayBuffer,
  maxPages = 20,
  scale = 1.5,
): Promise<RenderedPage[]> {
  const data = await toArrayBuffer(source);
  const doc = await pdfjs.getDocument({ data }).promise;
  const count = Math.min(doc.numPages, maxPages);
  const pages: RenderedPage[] = [];
  for (let p = 1; p <= count; p++) {
    const page = await doc.getPage(p);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);
    const ctx = canvas.getContext("2d");
    if (ctx) {
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
    }
    const textContent = await page.getTextContent();
    const text = textContent.items.map((it) => ("str" in it ? it.str : "")).join(" ");
    pages.push({
      pageNumber: p,
      dataUrl: canvas.toDataURL("image/png"),
      width: canvas.width,
      height: canvas.height,
      text,
    });
  }
  return pages;
}

export async function extractPdfText(
  source: string | Blob | ArrayBuffer,
  maxPages = 20,
): Promise<string> {
  const pages = await renderPdfPages(source, maxPages, 1);
  return pages.map((p) => p.text).join("\n");
}

async function toArrayBuffer(source: string | Blob | ArrayBuffer): Promise<ArrayBuffer> {
  if (typeof source === "string") {
    const res = await fetch(source);
    return await res.arrayBuffer();
  }
  if (source instanceof ArrayBuffer) return source;
  return await source.arrayBuffer();
}
