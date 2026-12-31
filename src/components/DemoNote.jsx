import { useLocale } from '../i18n/LocaleContext.jsx'

export default function DemoNote() {
  const { t } = useLocale()

  return (
    <p className="max-w-sm text-center text-[0.66rem] leading-relaxed text-muted/80">{t.demoNote}</p>
  )
}
