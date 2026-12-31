import { useLocale } from '../i18n/LocaleContext.jsx'
import Logo from './Logo.jsx'

/**
 * Mark + wordmark. In Arabic the mark sits to the right of «هضر»; in EN/FR
 * it sits to the left of HDER. Both come from the document direction, so the
 * mark is simply the first child.
 */
export default function Brand() {
  const { t } = useLocale()

  return (
    <div className="flex items-center gap-2 sm:gap-2.5">
      <Logo
        size={32}
        className="h-8 w-8 shrink-0 text-text sm:h-[2.15rem] sm:w-[2.15rem]"
      />
      <span className="font-wordmark text-[1.75rem] leading-none tracking-tight text-text sm:text-[1.95rem]">
        {t.brand}
      </span>
    </div>
  )
}
