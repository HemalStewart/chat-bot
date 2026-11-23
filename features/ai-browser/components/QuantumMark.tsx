/** Quantum Intelligence brand mark: white tile with a black orbital glyph. */
export const QuantumMark = ({ className = "h-7 w-7" }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <rect width="32" height="32" rx="7" fill="#ffffff" />
    <ellipse cx="16" cy="16" rx="10" ry="4.2" fill="none" stroke="#000" strokeWidth="1.8" />
    <ellipse
      cx="16"
      cy="16"
      rx="10"
      ry="4.2"
      fill="none"
      stroke="#000"
      strokeWidth="1.8"
      transform="rotate(60 16 16)"
    />
    <ellipse
      cx="16"
      cy="16"
      rx="10"
      ry="4.2"
      fill="none"
      stroke="#000"
      strokeWidth="1.8"
      transform="rotate(-60 16 16)"
    />
    <circle cx="16" cy="16" r="2.2" fill="#000" />
  </svg>
);
