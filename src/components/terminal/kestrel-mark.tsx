/**
 * The Kestrel mark: a K monogram in an evergreen tile. The upper arm sweeps
 * like a kestrel's wing; the brass leg is the single accent.
 */
export function KestrelMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0e3a2c" />
      <path d="M11 8.5 V23.5" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
      <path
        d="M11.6 18 C15 12.6 18.8 9.6 23.8 8"
        stroke="#fff"
        strokeWidth="3.2"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M15.4 15.2 L22.4 23.5" stroke="#d9a94a" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}

/** Mark plus wordmark, used in the header and footer. */
export function KestrelLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <KestrelMark className="size-8" />
      <span className="text-[19px] font-semibold tracking-[-0.035em] text-foreground">Kestrel</span>
    </span>
  );
}
