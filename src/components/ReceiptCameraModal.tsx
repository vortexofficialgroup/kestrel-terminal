import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, X, Zap, Image as ImageIcon, Crosshair, Contrast } from "lucide-react";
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="panel w-full max-w-2xl overflow-hidden p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Camera className="size-4 text-emerald" />
            <div className="text-sm font-semibold">Receipt Capture & Bookkeeping</div>
            <div className="eyebrow !text-[9px]">Kestrel proprietary engine</div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close">
            <X className="size-4" />
          </Button>
        </div>

        <div className="relative aspect-video bg-black">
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
            <div className="flex size-full items-center justify-center text-center text-sm text-muted-foreground">
              {error ?? "Starting camera…"}
              <br />
              Use native capture or Snap Sample Physical Receipt.
            </div>
          )}
          {/* receipt framing guide */}
          <div className="pointer-events-none absolute inset-8 rounded-lg border-2 border-emerald/70 shadow-[0_0_24px_oklch(0.7_0.15_163/40%)]">
            <span className="absolute -left-0.5 -top-0.5 size-6 rounded-tl-lg border-l-4 border-t-4 border-emerald" />
            <span className="absolute -right-0.5 -top-0.5 size-6 rounded-tr-lg border-r-4 border-t-4 border-emerald" />
            <span className="absolute -bottom-0.5 -left-0.5 size-6 rounded-bl-lg border-b-4 border-l-4 border-emerald" />
            <span className="absolute -bottom-0.5 -right-0.5 size-6 rounded-br-lg border-b-4 border-r-4 border-emerald" />
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border px-4 py-3">
          <Button
            variant={contrast ? "default" : "outline"}
            size="sm"
            onClick={() => setContrast((v) => !v)}
          >
            <Contrast className="size-3.5" /> Auto-contrast
          </Button>
          <Button
            variant={deskew ? "default" : "outline"}
            size="sm"
            onClick={() => setDeskew((v) => !v)}
          >
            <Crosshair className="size-3.5" /> Deskew preview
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
              <ImageIcon className="size-3.5" /> Native camera / photo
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
              className="bg-emerald text-white hover:bg-emerald/90"
            >
              <Zap className="size-3.5" />{" "}
              {processing ? "Processing 1.5s…" : "Snap Sample Physical Receipt"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

const SAMPLE_RECEIPT_SVG_STR = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="720" viewBox="0 0 420 720"><rect width="420" height="720" fill="#f8f4ec"/><rect x="20" y="20" width="380" height="680" fill="#fff" stroke="#ddd" stroke-width="2"/><text x="40" y="60" font-family="monospace" font-size="22" fill="#111">Kestrel Cafe</text><text x="40" y="90" font-family="monospace" font-size="12" fill="#555">DIFC, Dubai · TRN 100123456789012</text><text x="40" y="140" font-family="monospace" font-size="12" fill="#333">Date 2026-12-05</text><text x="40" y="300" font-family="monospace" font-size="16" fill="#111" font-weight="bold">TOTAL AED 31.43</text></svg>`;
