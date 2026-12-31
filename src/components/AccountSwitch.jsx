import { useLocale } from '../i18n/LocaleContext.jsx'
import { useAccount } from '../account/AccountContext.jsx'
import { UserIcon } from './Icons.jsx'

/**
 * The quiet way in and out of the signed-in mode. It only exists once the API
 * has answered, so the free demo looks exactly as it always did.
 */
export default function AccountSwitch({ onOpen }) {
  const { t } = useLocale()
  const { status, signedIn, user, signOut } = useAccount()

  if (status !== 'ready') return null

  if (!signedIn) {
    return (
      <button
        type="button"
        onClick={onOpen}
        data-testid="account-open"
        className="rounded-full px-2 py-0.5 text-[0.66rem] font-medium text-accent-ink/85 underline-offset-4 transition-colors duration-300 hover:text-accent-ink hover:underline"
      >
        {t.accountSignIn}
      </button>
    )
  }

  return (
    <span className="flex items-center gap-1.5 text-[0.66rem] text-muted/85">
      <UserIcon className="h-3.5 w-3.5 text-accent-ink/70" />
      <span className="max-w-[10rem] truncate">{user?.name || t.accountLabel}</span>
      <span aria-hidden="true" className="text-muted/40">
        ·
      </span>
      <button
        type="button"
        onClick={signOut}
        data-testid="account-signout"
        className="text-accent-ink/85 underline-offset-4 transition-colors duration-300 hover:text-accent-ink hover:underline"
      >
        {t.accountSignOut}
      </button>
    </span>
  )
}
