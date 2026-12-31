import { useLocale } from '../i18n/LocaleContext.jsx'

const OPTIONS = [30, 60, 120]

export default function DurationPicker({ value, onChange, disabled }) {
  const { t, dir } = useLocale()
  const index = Math.max(0, OPTIONS.indexOf(value))
  const slot = { width: 'calc((100% - 8px) / 3)' }
  const pillStyle = dir === 'rtl'
    ? { ...slot, right: `calc(4px + ${index} * ((100% - 8px) / 3))` }
    : { ...slot, left: `calc(4px + ${index} * ((100% - 8px) / 3))` }

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-[0.58rem] font-semibold uppercase tracking-[0.32em] text-muted">
        {t.durationLabel}
      </span>
      <div className="relative flex rounded-full border border-line bg-surface/60 p-1">
        <span
          aria-hidden="true"
          className="absolute bottom-1 top-1 rounded-full bg-accent transition-[left,right,background-color] duration-500 ease-[cubic-bezier(.3,.9,.2,1)]"
          style={pillStyle}
        />
        {OPTIONS.map((seconds) => {
          const active = seconds === value
          return (
            <button
              key={seconds}
              type="button"
              onClick={() => onChange(seconds)}
              disabled={disabled}
              aria-pressed={active}
              className={[
                'relative z-10 min-w-[4.6rem] rounded-full px-3 py-1.5 text-[0.78rem] font-medium transition-colors duration-300',
                active ? 'text-on-accent' : 'text-muted hover:text-text',
                disabled ? 'cursor-not-allowed opacity-60' : '',
              ].join(' ')}
            >
              {t.durations[seconds]}
            </button>
          )
        })}
      </div>
    </div>
  )
}
