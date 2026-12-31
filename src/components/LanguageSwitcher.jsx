import { useLocale } from '../i18n/LocaleContext.jsx'

const LABELS = { ar: 'ع', en: 'EN', fr: 'FR' }

export default function LanguageSwitcher() {
  const { lang, setLang, languages, t, dir } = useLocale()
  const index = Math.max(0, languages.indexOf(lang))
  const slot = { width: 'calc((100% - 6px) / 3)' }
  const pillStyle = dir === 'rtl'
    ? { ...slot, right: `calc(3px + ${index} * ((100% - 6px) / 3))` }
    : { ...slot, left: `calc(3px + ${index} * ((100% - 6px) / 3))` }

  return (
    <div
      role="group"
      aria-label={t.langLabel}
      className="relative flex items-center rounded-full border border-line bg-surface/70 p-[3px] backdrop-blur"
    >
      <span
        aria-hidden="true"
        className="absolute bottom-[3px] top-[3px] rounded-full bg-accent transition-[left,right,background-color] duration-500 ease-[cubic-bezier(.3,.9,.2,1)]"
        style={pillStyle}
      />
      {languages.map((code) => {
        const active = code === lang
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            data-testid={`lang-${code}`}
            aria-pressed={active}
            className={[
              'relative z-10 min-w-8 rounded-full px-2 py-1 text-[0.7rem] font-semibold transition-colors duration-300',
              active ? 'text-on-accent' : 'text-muted hover:text-text',
            ].join(' ')}
          >
            {LABELS[code]}
          </button>
        )
      })}
    </div>
  )
}
