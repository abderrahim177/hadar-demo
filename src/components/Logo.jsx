/**
 * The mark: the kashida (the horizontal stroke that joins Arabic letters)
 * drawn as a voice wave. One continuous line that rises, falls, and ends
 * on the apricot dot. Drawn in currentColor so it takes the text colour of
 * whatever it sits in; the dot is always the brand accent.
 */
export default function Logo({
  size = 32,
  stroke = 10,
  dot = 6.4,
  className = '',
  title,
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : 'true'}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <path
        d="M6 42 C 14 20, 24 20, 32 33 S 45 47, 51 30"
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeLinecap="round"
      />
      <circle cx="55.5" cy="19" r={dot} fill="var(--accent)" />
    </svg>
  )
}
