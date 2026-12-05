import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, X, Zap, Image as ImageIcon, Crosshair, Contrast, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  extractReceiptImage,
  fileToBase64,
  sampleReceiptImageUrl,
  type ReceiptExtraction,
} from "@/lib/receiptBookkeeper";

export function ReceiptCameraModal({
  open,
  onClose,
  onCaptured,
  workspaceId,
}: {
  open: boolean;
  onClose: () => void;
  onCaptured: (extraction: ReceiptExtraction, imageUrl?: string) => void;
  workspaceId?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [contrast, setContrast] = useState(true);
  const [deskew, setDeskew] = useState(true);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setStream(null);
  }, []);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    async function start() {
      setError(null);
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("Camera not available");
        const s = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = s;
        setStream(s);
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          await videoRef.current.play().catch(() => {});
        }
      } catch (e) {
        setError(
          e instanceof Error
            ? e.message
            : "Camera unavailable. Use native capture or Snap Sample Physical Receipt.",
        );
      }
    }
    void start();
    return () => {
      cancelled = true;
      stop();
    };
  }, [open, stop]);

  useEffect(() => {
    if (!open) stop();
  }, [open, stop]);

  async function processImage(blob: Blob, fileName: string, imageUrl: string, sample = false) {
    setProcessing(true);
    const start = Date.now();
    try {
      const base64 = sample ? "" : await fileToBase64(blob);
      const extraction = await extractReceiptImage({
        imageBase64: base64,
        mimeType: blob.type || "image/jpeg",
        fileName,
        workspaceId,
        sample,
      });
      const wait = sample ? 1500 : 0;
      const elapsed = Date.now() - start;
      if (wait - elapsed > 0) await new Promise((r) => setTimeout(r, wait - elapsed));
      onCaptured(extraction, imageUrl);
    } finally {
      setProcessing(false);
    }
  }

  async function snapFromVideo() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const w = video.videoWidth || 1280;
    const h = video.videoHeight || 720;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.filter = contrast ? "contrast(1.15) saturate(1.05)" : "none";
    ctx.drawImage(video, 0, 0, w, h);
    const blob: Blob = await new Promise((res) =>
      canvas.toBlob((b) => res(b ?? new Blob()), "image/jpeg", 0.92),
    );
    const url = canvas.toDataURL("image/jpeg", 0.92);
    await processImage(blob, "captured-receipt.jpg", url, false);
  }

  async function snapSample() {
    const url = sampleReceiptImageUrl();
    // decode SVG to a small PNG-less data URL; offline sample needs no network
    const blob = new Blob([sampleSvg()], { type: "image/svg+xml" });
    await processImage(blob, "Snap_Sample_Physical_Receipt.svg", url, true);
  }

  function sampleSvg(): string {
    // re-import constant lazily to keep module surface small
    return SAMPLE_RECEIPT_SVG_STR;
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    await processImage(file, file.name, url, false);
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-md sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="glass-strong w-full max-w-3xl overflow-hidden rounded-[28px] p-0">
        <div className="flex items-center justify-between border-b border-white/8 px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mint/10 text-mint ring-1 ring-inset ring-mint/20">
              <Camera className="size-4" />
            </span>
            <div className="min-w-0">
              <div className="text-sm font-semibold">Capture a receipt</div>
              <div className="truncate font-mono text-[8px] uppercase tracking-[0.14em] text-muted-foreground">
                Proprietary visual engine · bbox citations
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="size-4" />
          </Button>
        </div>

        <div className="relative aspect-video bg-[radial-gradient(80%_120%_at_50%_0%,oklch(0.3_0.04_270),oklch(0.08_0.01_275))]">
          {stream ? (
            <video
              ref={videoRef}
              className="size-full object-cover"
              style={{
                filter: contrast ? "contrast(1.1)" : "none",
                transform: deskew ? "none" : "none",
              }}
              playsInline
              muted
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-3 p-6 text-center">
              <div className="grid size-14 place-items-center rounded-3xl border border-white/10 bg-white/[0.04] text-muted-foreground">
                <Camera className="size-6" />
              </div>
              <div className="max-w-sm text-sm text-muted-foreground">
                {error ?? "Starting camera…"}
              </div>
              <div className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground/70">
                Native capture or sample receipt works offline
              </div>
            </div>
          )}
          <div className="pointer-events-none absolute inset-8 rounded-2xl border border-mint/55 shadow-[0_0_32px_oklch(0.86_0.16_166/25%),inset_0_0_40px_oklch(0.86_0.16_166/8%)]">
            <span className="absolute -left-px -top-px size-7 rounded-tl-2xl border-l-2 border-t-2 border-mint" />
            <span className="absolute -right-px -top-px size-7 rounded-tr-2xl border-r-2 border-t-2 border-mint" />
            <span className="absolute -bottom-px -left-px size-7 rounded-bl-2xl border-b-2 border-l-2 border-mint" />
            <span className="absolute -bottom-px -right-px size-7 rounded-br-2xl border-b-2 border-r-2 border-mint" />
            <span className="absolute inset-x-8 top-1/2 h-px animate-pulse bg-gradient-to-r from-transparent via-mint/80 to-transparent shadow-[0_0_14px_oklch(0.86_0.16_166/70%)]" />
            <span className="absolute left-2 top-2 rounded-full bg-black/45 px-2 py-1 font-mono text-[8px] uppercase tracking-wider text-mint backdrop-blur-md">
              <ScanLine className="mr-1 inline size-2.5" />
              Align receipt
            </span>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-white/8 px-4 py-3 sm:px-5">
          <Button
            variant={contrast ? "outline" : "ghost"}
            size="sm"
            onClick={() => setContrast((v) => !v)}
            className="gap-1.5"
          >
            <Contrast className="size-3.5" /> Auto-contrast
          </Button>
          <Button
            variant={deskew ? "outline" : "ghost"}
            size="sm"
            onClick={() => setDeskew((v) => !v)}
            className="gap-1.5"
          >
            <Crosshair className="size-3.5" /> Deskew
          </Button>
          <div className="ml-auto flex flex-wrap gap-2">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => void onFile(e.target.files?.[0])}
            />
            <Button variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
              <ImageIcon className="size-3.5" /> Photo
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void snapFromVideo()}
              disabled={!stream || processing}
            >
              <Camera className="size-3.5" /> Shutter
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => void snapSample()}
              disabled={processing}
            >
              <Zap className="size-3.5" /> {processing ? "Processing 1.5s…" : "Snap sample receipt"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

const SAMPLE_RECEIPT_SVG_STR = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="720" viewBox="0 0 420 720"><rect width="420" height="720" fill="#f8f4ec"/><rect x="20" y="20" width="380" height="680" fill="#fff" stroke="#ddd" stroke-width="2"/><text x="40" y="60" font-family="monospace" font-size="22" fill="#111">Kestrel Cafe</text><text x="40" y="90" font-family="monospace" font-size="12" fill="#555">DIFC, Dubai · TRN 100123456789012</text><text x="40" y="140" font-family="monospace" font-size="12" fill="#333">Date 2026-12-05</text><text x="40" y="300" font-family="monospace" font-size="16" fill="#111" font-weight="bold">TOTAL AED 31.43</text></svg>`;
