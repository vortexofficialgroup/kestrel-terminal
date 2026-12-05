import { useCallback, useEffect, useState } from "react";
import { Activity, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  FX_REFRESH_MS,
  formatFxRate,
  fxAgeLabel,
  loadFxRates,
  readCachedFxSnapshot,
  type FxSnapshot,
} from "@/lib/fxRates";

export function FxRatesStrip({ className }: { className?: string }) {
  const [snapshot, setSnapshot] = useState<FxSnapshot | null>(() => readCachedFxSnapshot());
  const [loading, setLoading] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const next = await loadFxRates();
      setSnapshot(next);
      setUnavailable(false);
    } catch {
      setUnavailable(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), FX_REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const updated = snapshot ? fxAgeLabel(snapshot.refreshedAt || snapshot.loadedAt) : "connecting";
  const stale = !snapshot || snapshot.stale || unavailable;

  return (
    <article
      className={cn(
        "bento flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:gap-5",
        className,
      )}
      aria-live="polite"
    >
      <div className="flex min-w-[10rem] items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mint/10 text-mint ring-1 ring-inset ring-mint/20">
          <Activity className="size-4" />
        </span>
        <div className="min-w-0">
          <div className="eyebrow">FX market</div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span
              className={cn(
                "size-1.5 rounded-full",
                stale ? "bg-amber" : "animate-pulse-dot bg-mint",
              )}
            />
            {snapshot ? `${updated} · AED base` : "Loading reference rates"}
          </div>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-3 xl:grid-cols-5">
        {snapshot?.rates.map((rate) => (
          <div key={`${rate.base}/${rate.quote}`} className="min-w-0">
            <div className="flex items-baseline gap-1.5">
              <span className="num text-[13px] font-semibold">{formatFxRate(rate.rate)}</span>
              <span className="font-mono text-[9px] uppercase tracking-wider text-muted-foreground">
                {rate.quote}
              </span>
            </div>
            <div className="mt-0.5 text-[9px] text-muted-foreground">
              1 {rate.base} in {rate.quote}
            </div>
          </div>
        ))}
        {!snapshot && (
          <div className="col-span-full text-[11px] text-muted-foreground">
            {unavailable
              ? "FX reference rates are temporarily unavailable."
              : "Fetching AED reference rates…"}
          </div>
        )}
      </div>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => void refresh()}
        disabled={loading}
        aria-label="Refresh FX rates"
        title="Refresh FX rates"
        className="shrink-0 self-end sm:self-auto"
      >
        <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
      </Button>
    </article>
  );
}
