import { useLocale } from '../i18n/LocaleContext.jsx'
import { useAccount } from '../account/AccountContext.jsx'

export default function DemoNote() {
  const { t } = useLocale()
  const { status, signedIn } = useAccount()

  const text = status === 'ready' && signedIn ? t.accountNote : t.demoNote

  return (
    <p className="max-w-sm text-center text-[0.66rem] leading-relaxed text-muted/80">{text}</p>
  )
}
