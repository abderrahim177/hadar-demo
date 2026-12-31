import { useLocale } from '../i18n/LocaleContext.jsx'

export default function Brand() {
  const { t } = useLocale()

  return (
    <div className="flex flex-col items-start leading-none">
      <div className="flex items-center gap-2">
        <span className="font-wordmark text-[1.75rem] leading-none tracking-tight text-text sm:text-[1.95rem]">
          {t.brand}
        </span>
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
        </span>
      </div>
      <span className="mt-2 text-[0.6rem] font-medium uppercase tracking-[0.3em] text-muted">
        {t.name}
      </span>
    </div>
  )
}
