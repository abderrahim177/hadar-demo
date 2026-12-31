import { useLocale } from '../i18n/LocaleContext.jsx'

const OPTIONS = [30, 60, 120]

export default function DurationPicker({ value, onChange, disabled }) {
  const { t } = useLocale()

  return (
    <div className="flex flex-col items-center gap-2">
      <span className="text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-muted">
        {t.durationLabel}
      </span>
      <div className="flex items-center gap-1 rounded-full border border-line bg-surface/60 p-1">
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
                'rounded-full px-3.5 py-1.5 text-[0.78rem] font-medium transition-colors duration-200',
                active ? 'bg-text text-page' : 'text-muted hover:text-text',
                disabled ? 'cursor-not-allowed opacity-50' : '',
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
