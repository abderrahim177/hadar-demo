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
      className="group relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-line bg-surface/70 text-text backdrop-blur transition-all duration-300 hover:border-accent/60 hover:text-accent-ink active:scale-95"
    >
      <span className="absolute inset-0 scale-0 rounded-full bg-accent/15 transition-transform duration-500 group-hover:scale-100" />
      <span className="relative block h-4 w-4">
        <SunIcon
          className={`absolute inset-0 h-4 w-4 transition-all duration-500 ${
            isDark ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
          }`}
        />
        <MoonIcon
          className={`absolute inset-0 h-4 w-4 transition-all duration-500 ${
            isDark ? 'scale-50 opacity-0' : 'scale-100 opacity-100'
          }`}
        />
      </span>
    </button>
  )
}
