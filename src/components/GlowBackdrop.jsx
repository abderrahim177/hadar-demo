export default function GlowBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="drift absolute left-1/2 top-[64%] h-[520px] w-[520px] rounded-full blur-[110px]"
        style={{ background: 'var(--glow)', opacity: 'var(--glow-alpha, 0.6)' }}
      />
      <div
        className="absolute left-1/2 top-[8%] h-[320px] w-[320px] -translate-x-1/2 rounded-full blur-[120px]"
        style={{ background: 'var(--glow)', opacity: 0.14 }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,transparent_38%,var(--page)_80%)]" />
    </div>
  )
}
