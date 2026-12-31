import { useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { DownloadIcon, PauseIcon, PlayIcon, TrashIcon } from './Icons.jsx'

function formatTime(value) {
  if (!Number.isFinite(value)) return '0:00'
  const total = Math.max(0, Math.round(value))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export default function PlaybackBar({ recording, lang, onAgain, onNewTopic, onDelete }) {
  const { t } = useLocale()
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(recording?.seconds || 0)
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    setPlaying(false)
    setCurrentTime(0)
    setDuration(recording?.seconds || 0)
  }, [recording])

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    } else {
      audio.pause()
      setPlaying(false)
    }
  }

  const handleDelete = () => {
    if (leaving) return
    const audio = audioRef.current
    if (audio) {
      audio.pause()
      setPlaying(false)
    }
    setLeaving(true)
    window.setTimeout(onDelete, 240)
  }

  const progress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0
  const fileName = `hadar-${lang}-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.${recording?.ext || 'webm'}`

  return (
    <section
      data-testid="playback"
      className={[
        'w-full max-w-xl rounded-2xl border border-line bg-surface px-4 py-3.5',
        leaving ? 'sheet-out' : 'sheet-in',
      ].join(' ')}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t.pause : t.play}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent transition-transform duration-300 hover:scale-105 active:scale-95"
        >
          {playing ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="ms-0.5 h-4 w-4" />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <span className="truncate text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-muted">
              {t.playbackTitle}
            </span>
            <span dir="ltr" className="shrink-0 text-[0.7rem] tabular-nums text-muted">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>
          <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-150 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <a
          href={recording.url}
          download={fileName}
          aria-label={t.download}
          title={t.download}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-text transition-all duration-300 hover:border-accent/60 hover:text-accent-ink active:scale-95"
        >
          <DownloadIcon className="h-4 w-4" />
        </a>
        <button
          type="button"
          onClick={handleDelete}
          data-testid="delete"
          aria-label={t.delete}
          title={t.delete}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-all duration-300 hover:border-accent/60 hover:text-accent-ink active:scale-95"
        >
          <TrashIcon className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={onAgain}
          className="flex-1 rounded-full bg-accent px-3 py-2 text-[0.78rem] font-semibold text-on-accent transition-transform duration-300 hover:scale-[1.015] active:scale-[0.985]"
        >
          {t.again}
        </button>
        <button
          type="button"
          onClick={onNewTopic}
          className="flex-1 rounded-full border border-line px-3 py-2 text-[0.78rem] font-medium text-text transition-colors duration-300 hover:border-line-strong"
        >
          {t.newTopic}
        </button>
      </div>

      <audio
        ref={audioRef}
        src={recording.url}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const value = event.currentTarget.duration
          if (Number.isFinite(value) && value > 0) setDuration(value)
        }}
        onEnded={() => {
          setPlaying(false)
          setCurrentTime(0)
        }}
        className="hidden"
      />
    </section>
  )
}
