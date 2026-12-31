import { useEffect, useRef, useState } from 'react'
import { TrashIcon } from './Icons.jsx'

export default function ConfirmDialog({ open, title, body, cancelLabel, confirmLabel, onCancel, onConfirm }) {
  const [mounted, setMounted] = useState(open)
  const [shown, setShown] = useState(false)
  const cancelRef = useRef(null)

  useEffect(() => {
    if (open) {
      setMounted(true)
      const id = requestAnimationFrame(() => setShown(true))
      return () => cancelAnimationFrame(id)
    }
    setShown(false)
    const id = setTimeout(() => setMounted(false), 240)
    return () => clearTimeout(id)
  }, [open])

  useEffect(() => {
    if (!shown) return undefined
    cancelRef.current?.focus()
    const onKey = (event) => {
      if (event.key === 'Escape') onCancel()
    }
    document.addEventListener('keydown', onKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [shown, onCancel])

  if (!mounted) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-5" role="presentation">
      <button
        type="button"
        aria-label={cancelLabel}
        onClick={onCancel}
        className={[
          'absolute inset-0 cursor-default bg-[#150C08]/60 backdrop-blur-[3px] transition-opacity duration-300',
          shown ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        data-testid="confirm-dialog"
        className={[
          'relative w-full max-w-sm overflow-hidden rounded-3xl border border-line bg-surface p-6 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.8)]',
          'transition-[opacity,transform] duration-300 ease-[cubic-bezier(.2,.85,.25,1)]',
          shown ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-[0.96] opacity-0',
        ].join(' ')}
      >
        <div className="pointer-events-none absolute -top-20 end-[-2rem] h-40 w-40 rounded-full opacity-50 blur-3xl" style={{ background: 'var(--glow)' }} aria-hidden="true" />
        <div className="relative">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-line text-accent-ink">
            <TrashIcon className="h-5 w-5" />
          </span>
          <h2 id="confirm-title" className="mt-4 font-display text-[1.15rem] font-semibold leading-snug text-text">
            {title}
          </h2>
          <p className="mt-2 text-[0.82rem] leading-relaxed text-muted">{body}</p>

          <div className="mt-6 flex items-center gap-2">
            <button
              ref={cancelRef}
              type="button"
              onClick={onCancel}
              data-testid="confirm-cancel"
              className="flex-1 rounded-full border border-line px-3 py-2.5 text-[0.8rem] font-medium text-text transition-colors duration-300 hover:border-line-strong"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              data-testid="confirm-delete"
              className="flex-1 rounded-full bg-accent px-3 py-2.5 text-[0.8rem] font-semibold text-on-accent transition-transform duration-300 hover:scale-[1.015] active:scale-[0.985]"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
