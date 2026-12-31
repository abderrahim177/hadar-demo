import { useLocale } from '../i18n/LocaleContext.jsx'
import WaveRing from './WaveRing.jsx'
import { MicIcon, StopIcon } from './Icons.jsx'

function formatSeconds(value) {
  const total = Math.max(0, Math.ceil(value))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export default function MicStage({
  status,
  remaining,
  onStart,
  onStop,
  disabled,
  analyserRef,
  errorText,
}) {
  const { t } = useLocale()
  const recording = status === 'recording'

  const hint = errorText
    ? errorText
    : recording
      ? t.recording
      : disabled
        ? t.micDisabled
        : t.micIdle

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex h-[196px] w-[196px] items-center justify-center">
        <WaveRing analyserRef={analyserRef} active={recording} dimmed={disabled && !recording} />
        <button
          type="button"
          onClick={recording ? onStop : onStart}
          data-testid="mic"
          disabled={disabled && !recording}
          aria-label={recording ? t.stop : t.start}
          className={[
            'relative z-10 flex h-[128px] w-[128px] items-center justify-center rounded-full',
            'transition-all duration-300 ease-out',
            recording
              ? 'recording-halo border-2 border-lime bg-surface text-lime'
              : disabled
                ? 'border border-line bg-surface-2 text-muted'
                : 'bg-lime text-on-lime shadow-[0_0_50px_-8px_var(--glow)] hover:scale-[1.03] active:scale-[0.98]',
          ].join(' ')}
        >
          {recording ? (
            <div className="flex flex-col items-center gap-1">
              <span className="font-display text-[1.55rem] font-semibold tabular-nums leading-none">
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
        className={[
          'max-w-[16rem] text-center text-[0.8rem] leading-relaxed',
          errorText ? 'text-lime-ink' : 'text-muted',
        ].join(' ')}
        role={errorText ? 'alert' : undefined}
      >
        {hint}
      </p>
    </div>
  )
}
