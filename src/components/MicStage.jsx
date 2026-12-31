import { useLocale } from '../i18n/LocaleContext.jsx'
import WaveRing from './WaveRing.jsx'
import { MicIcon, StopIcon } from './Icons.jsx'

function formatSeconds(value) {
  const total = Math.max(0, Math.ceil(value))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export default function MicStage({ status, remaining, onStart, onStop, disabled, analyserRef, errorText }) {
  const { t } = useLocale()
  const recording = status === 'recording'

  const hint = errorText ? errorText : recording ? t.recording : disabled ? t.micDisabled : t.micIdle

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex h-[200px] w-[200px] items-center justify-center">
        <WaveRing analyserRef={analyserRef} active={recording} dimmed={disabled && !recording} />

        {recording && (
          <>
            <span className="halo" aria-hidden="true" />
            <span className="halo halo-2" aria-hidden="true" />
          </>
        )}

        <button
          type="button"
          onClick={recording ? onStop : onStart}
          disabled={disabled && !recording}
          data-testid="mic"
          aria-label={recording ? t.stop : t.start}
          className={[
            'relative z-10 flex h-[124px] w-[124px] items-center justify-center rounded-full',
            'transition-[transform,background-color,color,box-shadow,border-color] duration-500 ease-[cubic-bezier(.2,.8,.25,1)]',
            recording
              ? 'border-2 border-accent bg-surface text-accent'
              : disabled
                ? 'border border-line bg-surface-2 text-muted'
                : 'breathe bg-accent text-on-accent shadow-[0_22px_60px_-24px_var(--glow-strong)] hover:scale-[1.035] active:scale-[0.955]',
          ].join(' ')}
        >
          {recording ? (
            <div className="flex flex-col items-center gap-1">
              <span className="font-display text-[1.5rem] font-semibold leading-none tabular-nums">
                {formatSeconds(remaining)}
              </span>
              <StopIcon className="h-5 w-5" />
            </div>
          ) : (
            <MicIcon className="h-10 w-10" />
          )}
        </button>
      </div>

      <p
        className={['max-w-[17rem] text-center text-[0.8rem] leading-relaxed', errorText ? 'text-accent-ink' : 'text-muted'].join(' ')}
        role={errorText ? 'alert' : undefined}
      >
        {hint}
      </p>
    </div>
  )
}
