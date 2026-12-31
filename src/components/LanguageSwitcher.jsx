import { useLocale } from '../i18n/LocaleContext.jsx'

const LABELS = { ar: 'ع', en: 'EN', fr: 'FR' }

export default function LanguageSwitcher() {
  const { lang, setLang, languages, t } = useLocale()

  return (
    <div
      role="group"
      aria-label={t.langLabel}
      className="flex items-center gap-0.5 rounded-full border border-line bg-surface/70 p-0.5 backdrop-blur"
    >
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
              'min-w-8 rounded-full px-2 py-1 text-[0.7rem] font-semibold transition-colors duration-200',
              active ? 'bg-lime text-on-lime' : 'text-muted hover:text-text',
            ].join(' ')}
          >
            {LABELS[code]}
          </button>
        )
      })}
    </div>
  )
}
