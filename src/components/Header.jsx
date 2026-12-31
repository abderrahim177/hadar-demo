import Brand from './Brand.jsx'
import LanguageSwitcher from './LanguageSwitcher.jsx'
import ThemeToggle from './ThemeToggle.jsx'

export default function Header() {
  return (
    <header className="flex w-full items-start justify-between gap-3 px-5 pt-5 sm:px-8 sm:pt-7">
      <Brand />
      <div className="flex items-center gap-2">
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  )
}
