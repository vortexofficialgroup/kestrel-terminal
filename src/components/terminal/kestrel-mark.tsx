/**
 * The Kestrel glyph: a simple kite mark in warm gold.
 * Container-agnostic; the header supplies the round ink tile.
 */
export function KestrelMark({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M5 21 L16 6.5 L27 21 L20 17.6 L16 25.5 L12 17.6 Z" fill="#d9b46a" />
    </svg>
  );
}
