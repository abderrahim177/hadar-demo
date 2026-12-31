export function Squiggle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 240 14"
      preserveAspectRatio="none"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3 10C24 1.5 44 13 66 6.5C88 0.5 108 13.5 132 7C156 0.5 176 13 198 6.5C216 1.5 228 9 237 8"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        className="squiggle-draw"
      />
    </svg>
  )
}

export function DottedRing({ className = '' }) {
  return (
    <svg viewBox="0 0 200 200" fill="none" className={className} aria-hidden="true">
      <circle
        cx="100"
        cy="100"
        r="94"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="0.5 11"
        className="dotted-spin"
      />
    </svg>
  )
}

export function Grain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 opacity-[0.035] mix-blend-overlay"
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")",
        backgroundSize: '160px 160px',
      }}
    />
  )
}
