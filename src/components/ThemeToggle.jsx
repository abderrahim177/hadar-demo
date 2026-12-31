import { useTheme } from '../theme/ThemeContext.jsx'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { MoonIcon, SunIcon } from './Icons.jsx'

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme()
  const { t } = useLocale()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      data-testid="theme-toggle"
      aria-label={`${t.themeLabel}: ${isDark ? t.dark : t.light}`}
      title={isDark ? t.light : t.dark}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface/70 text-text backdrop-blur transition-colors duration-200 hover:border-line-strong"
    >
      {isDark ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
    </button>
  )
}
