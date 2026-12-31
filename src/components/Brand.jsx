import { useLocale } from '../i18n/LocaleContext.jsx'

export default function Brand() {
  const { t } = useLocale()

  return (
    <div className="flex flex-col items-start leading-none">
      <div className="flex items-baseline gap-1.5">
        <span className="font-wordmark text-[1.6rem] font-bold tracking-tight text-text sm:text-[1.75rem]">
          {t.brand}
        </span>
        <span className="mb-1 inline-block h-2 w-2 rounded-full bg-lime" aria-hidden="true" />
      </div>
      <span className="mt-1.5 text-[0.62rem] font-medium uppercase tracking-[0.28em] text-muted">
        {t.name}
      </span>
    </div>
  )
}
