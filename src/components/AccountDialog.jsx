import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { useAccount } from '../account/AccountContext.jsx'
import { UserIcon } from './Icons.jsx'

function errorText(t, error) {
  if (!error) return ''
  if (error.status === 429) return t.accountThrottled
  if (error.status === 422) {
    const taken = Array.isArray(error.errors?.email) && error.errors.email.some((message) => /taken/i.test(message))
    return taken ? t.accountEmailTaken : t.accountInvalid
  }
  if (error.status === 401) return t.accountInvalid
  return t.accountNetwork
}

function Field({ label, inputRef, ...props }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[0.58rem] font-semibold uppercase tracking-[0.24em] text-muted">
        {label}
      </span>
      <input
        ref={inputRef}
        {...props}
        className="w-full rounded-2xl border border-line bg-surface-2/60 px-4 py-2.5 text-[0.85rem] text-text outline-none transition-colors duration-300 placeholder:text-muted/60 focus:border-accent/60"
      />
    </label>
  )
}

export default function AccountDialog({ open, onClose }) {
  const { t } = useLocale()
  const { signIn, signUp, busy, error, clearError } = useAccount()
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const [mode, setMode] = useState('login')
  const [fields, setFields] = useState({ name: '', email: '', password: '', confirm: '' })
  const firstFieldRef = useRef(null)

  useEffect(() => {
    if (open) {
      setMounted(true)
      setMode('login')
      setFields({ name: '', email: '', password: '', confirm: '' })
      clearError()
      const id = requestAnimationFrame(() => setShown(true))
      return () => cancelAnimationFrame(id)
    }
    setShown(false)
    const id = setTimeout(() => setMounted(false), 240)
    return () => clearTimeout(id)
  }, [open, clearError])

  useEffect(() => {
    if (!shown) return undefined
    firstFieldRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [shown, onClose])

  if (!mounted) return null

  const set = (key) => (event) => setFields((current) => ({ ...current, [key]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    const ok =
      mode === 'login'
        ? await signIn({ email: fields.email.trim(), password: fields.password })
        : await signUp({
            name: fields.name.trim(),
            email: fields.email.trim(),
            password: fields.password,
            passwordConfirmation: fields.confirm,
          })
    if (ok) onClose()
  }

  const message = errorText(t, error)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-5" role="presentation">
      <button
        type="button"
        aria-label={t.accountClose}
        onClick={onClose}
        className={[
          'absolute inset-0 cursor-default bg-[#150C08]/60 backdrop-blur-[3px] transition-opacity duration-300',
          shown ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-title"
        data-testid="account-dialog"
        className={[
          'relative w-full max-w-sm overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)]',
          'transition-[opacity,transform] duration-300 ease-[cubic-bezier(.2,.85,.25,1)]',
          shown ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-[0.96] opacity-0',
        ].join(' ')}
      >
        <div
          className="pointer-events-none absolute -top-20 end-[-2rem] h-40 w-40 rounded-full opacity-50 blur-3xl"
          style={{ background: 'var(--glow)' }}
          aria-hidden="true"
        />
        <div className="relative">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-line text-accent-ink">
            <UserIcon className="h-5 w-5" />
          </span>
          <h2 id="account-title" className="mt-4 font-display text-[1.15rem] font-semibold leading-snug text-text">
            {t.accountTitle}
          </h2>
          <p className="mt-2 text-[0.78rem] leading-relaxed text-muted">{t.accountIntro}</p>

          <div className="relative mt-4 flex rounded-full border border-line bg-surface-2/50 p-1 text-[0.74rem]">
            {['login', 'register'].map((key) => {
              const active = mode === key
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setMode(key)
                    clearError()
                  }}
                  data-testid={`account-tab-${key}`}
                  aria-pressed={active}
                  className={[
                    'flex-1 rounded-full px-3 py-1.5 font-medium transition-colors duration-300',
                    active ? 'bg-accent text-on-accent' : 'text-muted hover:text-text',
                  ].join(' ')}
                >
                  {key === 'login' ? t.accountLogin : t.accountRegister}
                </button>
              )
            })}
          </div>

          <form onSubmit={submit} className="mt-4 flex flex-col gap-3">
            {mode === 'register' && (
              <Field
                inputRef={firstFieldRef}
                label={t.accountName}
                value={fields.name}
                onChange={set('name')}
                autoComplete="name"
                required
                minLength={2}
              />
            )}
            <Field
              inputRef={mode === 'login' ? firstFieldRef : undefined}
              label={t.accountEmail}
              type="email"
              dir="ltr"
              value={fields.email}
              onChange={set('email')}
              autoComplete="email"
              required
            />
            <Field
              label={t.accountPassword}
              type="password"
              dir="ltr"
              value={fields.password}
              onChange={set('password')}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />
            {mode === 'register' && (
              <Field
                label={t.accountPasswordConfirm}
                type="password"
                dir="ltr"
                value={fields.confirm}
                onChange={set('confirm')}
                autoComplete="new-password"
                required
              />
            )}

            {message && (
              <p role="alert" data-testid="account-error" className="text-[0.74rem] leading-relaxed text-accent-ink">
                {message}
              </p>
            )}

            <div className="mt-1 flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-line px-3 py-2.5 text-[0.8rem] font-medium text-text transition-colors duration-300 hover:border-line-strong"
              >
                {t.accountClose}
              </button>
              <button
                type="submit"
                disabled={busy}
                data-testid="account-submit"
                className={[
                  'flex-1 rounded-full bg-accent px-3 py-2.5 text-[0.8rem] font-semibold text-on-accent',
                  'transition-transform duration-300 hover:scale-[1.015] active:scale-[0.985]',
                  busy ? 'cursor-wait opacity-70' : '',
                ].join(' ')}
              >
                {mode === 'login' ? t.accountSubmitLogin : t.accountSubmitRegister}
              </button>
            </div>
          </form>

          <p className="mt-3 text-[0.62rem] leading-relaxed text-muted/75">{t.accountTokenNote}</p>
        </div>
      </div>
    </div>
  )
}
