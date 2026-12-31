import { useRef, useState } from 'react'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { PauseIcon, PlayIcon, TrashIcon } from './Icons.jsx'

const LOCALES = { ar: 'ar-MA', en: 'en-GB', fr: 'fr-FR' }

function formatDuration(value) {
  const total = Math.max(0, Math.round(value || 0))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

function formatDate(value, lang) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  try {
    return new Intl.DateTimeFormat(LOCALES[lang] || 'en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  } catch (error) {
    return date.toISOString().slice(0, 16).replace('T', ' ')
  }
}

/**
 * One take on the server. Playback goes through the signed URL the API hands
 * out; when that URL has expired the audio errors and the list is refreshed.
 */
export default function TakeRow({ item, analysisConfigured, onAnalyse, onDelete, onReload }) {
  const { t, lang } = useLocale()
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  const toggle = () => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => {
          setFailed(true)
          onReload?.()
        })
    } else {
      audio.pause()
      setPlaying(false)
    }
  }

  const analyse = async () => {
    setPending(true)
    setFailed(false)
    try {
      await onAnalyse(item)
    } catch (error) {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  const analysis = item.analysis
  // The topic is the row's title; the meta line carries only when and how long.
  const meta = [formatDate(item.created_at, lang), formatDuration(item.duration_seconds)]
    .filter(Boolean)
    .join(' · ')

  let analysisNode = null
  if (analysis?.status === 'completed') {
    analysisNode = (
      <p className="text-[0.66rem] leading-relaxed text-text/85" data-testid="analysis-score">
        <span className="text-muted/80">{t.analysisScore}</span>{' '}
        <span className="font-semibold text-accent-ink">{analysis.score}</span>
        {analysis.feedback ? <span className="text-muted/90"> · {analysis.feedback}</span> : null}
      </p>
    )
  } else if (analysis?.status === 'unconfigured') {
    analysisNode = <p className="text-[0.66rem] leading-relaxed text-muted/80">{t.analysisUnavailable}</p>
  } else if (analysis?.status === 'failed') {
    analysisNode = <p className="text-[0.66rem] leading-relaxed text-muted/80">{t.analysisFailed}</p>
  } else if (analysisConfigured === false) {
    analysisNode = <p className="text-[0.66rem] leading-relaxed text-muted/80">{t.analysisUnavailable}</p>
  } else {
    analysisNode = (
      <button
        type="button"
        onClick={analyse}
        disabled={pending}
        className={[
          'text-[0.66rem] font-medium text-accent-ink/85 underline-offset-4 transition-colors duration-300 hover:text-accent-ink hover:underline',
          pending ? 'cursor-wait opacity-70' : '',
        ].join(' ')}
      >
        {pending ? t.analysing : t.analyse}
      </button>
    )
  }

  return (
    <li className="flex items-start gap-2.5 rounded-2xl border border-line bg-surface/70 px-3 py-2.5">
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? t.pause : t.play}
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent-ink transition-transform duration-300 hover:scale-105 active:scale-95"
      >
        {playing ? <PauseIcon className="h-3 w-3" /> : <PlayIcon className="ms-0.5 h-3 w-3" />}
      </button>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[0.76rem] leading-snug text-text">{item.topic?.text || t.playbackTitle}</p>
        <p className="mt-0.5 truncate text-[0.62rem] text-muted/80">{meta}</p>
        <div className="mt-1">{analysisNode}</div>
        {failed && <p className="mt-1 text-[0.62rem] text-accent-ink">{t.analysisFailed}</p>}
      </div>

      <button
        type="button"
        onClick={() => onDelete(item)}
        aria-label={t.delete}
        title={t.delete}
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line text-muted transition-all duration-300 hover:border-accent/60 hover:text-accent-ink active:scale-95"
      >
        <TrashIcon className="h-3.5 w-3.5" />
      </button>

      <audio
        ref={audioRef}
        src={item.audio_url}
        preload="none"
        onEnded={() => setPlaying(false)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false)
          onReload?.()
        }}
        className="hidden"
      />
    </li>
  )
}
