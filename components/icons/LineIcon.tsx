/**
 * Simple chat-bubble glyph used to represent the LINE messaging option.
 * Intentionally a generic speech-bubble mark (not a reproduction of LINE's
 * trademarked logo) so no third-party brand asset needs to be bundled.
 */
export function LineIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path
        d="M12 3C6.925 3 2.75 6.5 2.75 10.75c0 3.24 2.36 6.006 5.664 7.06-.222.816-.804 2.947-.92 3.404-.144.567.208.559.437.406.18-.12 2.87-1.949 4.032-2.737.34.03.687.045 1.037.045 5.075 0 9.25-3.5 9.25-7.75S17.075 3 12 3z"
        fill="currentColor"
      />
      <path
        d="M9.2 9v3.6M12 9v3.6M14.8 9v1.8c0 1-.8 1.8-1.8 1.8"
        stroke="#fff"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
