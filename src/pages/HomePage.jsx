import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { useRecorder } from '../hooks/useRecorder.js'
import Header from '../components/Header.jsx'
import GlowBackdrop from '../components/GlowBackdrop.jsx'
import VoiceField from '../components/VoiceField.jsx'
import TopicCard from '../components/TopicCard.jsx'
import DurationPicker from '../components/DurationPicker.jsx'
import MicStage from '../components/MicStage.jsx'
import PlaybackBar from '../components/PlaybackBar.jsx'
import DemoNote from '../components/DemoNote.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import { DottedRing, Grain } from '../components/HandDrawn.jsx'
import { SpinIcon } from '../components/Icons.jsx'

const SPIN_DELAYS = [70, 70, 70, 80, 85, 95, 105, 120, 135, 155, 175, 200, 230, 265, 305, 350, 400, 460]

export default function HomePage() {
  const { t, topics, lang } = useLocale()
  const { status, error, remaining, recording, start, stop, reset, analyserRef } = useRecorder()

  const [topicIndex, setTopicIndex] = useState(null)
  const [tick, setTick] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [landed, setLanded] = useState(false)
  const [duration, setDuration] = useState(60)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const timersRef = useRef([])

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  useEffect(() => {
    document.title = `${t.brand} — ${t.tagline}`
  }, [t])

  const spin = useCallback(() => {
    if (spinning || status === 'recording') return
    clearTimers()
    reset()
    setLanded(false)
    setSpinning(true)
    const finalIndex = Math.floor(Math.random() * topics.length)
    let elapsed = 0
    SPIN_DELAYS.forEach((delay, position) => {
      elapsed += delay
      const isLast = position === SPIN_DELAYS.length - 1
      timersRef.current.push(
        setTimeout(() => {
          setTopicIndex(isLast ? finalIndex : Math.floor(Math.random() * topics.length))
          setTick((value) => value + 1)
          if (isLast) {
            setSpinning(false)
            setLanded(true)
          }
        }, elapsed)
      )
    })
  }, [clearTimers, reset, spinning, status, topics.length])

  const handleStart = () => {
    if (topicIndex === null || spinning) return
    start(duration)
  }

  const handleAgain = () => {
    reset()
    setLanded(false)
  }

  const confirmDelete = () => {
    setConfirmOpen(false)
    reset()
    setLanded(false)
  }

  const errorText =
    status === 'error' ? (error === 'unsupported' ? t.unsupported : t.permissionError) : ''

  const showPlayback = status === 'ready' && recording
  const busy = spinning || status === 'recording'

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-page text-text">
      <div className="pointer-events-none absolute inset-0">
        <VoiceField analyserRef={analyserRef} active={status === 'recording'} />
        <GlowBackdrop />
      </div>

      <div className="relative z-10 flex min-h-dvh flex-col">
        <Header />

        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-5 pb-6 pt-4 sm:gap-5 sm:pt-6">
          <p className="rise max-w-md text-center text-[0.8rem] leading-relaxed text-muted" style={{ '--d': '70ms' }}>
            {t.tagline}
          </p>

          <div className="rise w-full" style={{ '--d': '140ms' }}>
            <TopicCard
              topic={topicIndex === null ? '' : topics[topicIndex]}
              tick={tick}
              spinning={spinning}
              landed={landed}
            />
          </div>

          <button
            type="button"
            onClick={spin}
            disabled={busy}
            data-testid="spin"
            style={{ '--d': '210ms' }}
            className={[
              'rise flex items-center gap-2 rounded-full px-5 py-2.5 text-[0.85rem] font-semibold',
              'transition-[transform,background-color,color,box-shadow] duration-400 ease-[cubic-bezier(.2,.8,.25,1)]',
              busy
                ? 'cursor-not-allowed border border-line bg-surface text-muted'
                : 'bg-accent text-on-accent shadow-[0_16px_40px_-20px_var(--glow-strong)] hover:scale-[1.03] active:scale-[0.97]',
            ].join(' ')}
          >
            <SpinIcon className={`h-4 w-4 ${spinning ? 'spinning' : ''}`} />
            {spinning ? t.spinning : topicIndex === null ? t.spin : t.spinAgain}
          </button>

          <div className="rise" style={{ '--d': '280ms' }}>
            <DurationPicker value={duration} onChange={setDuration} disabled={status === 'recording'} />
          </div>

          <div className="relative flex min-h-[214px] w-full flex-col items-center justify-center">
            <DottedRing className="pointer-events-none absolute left-1/2 top-1/2 h-[300px] w-[300px] -translate-x-1/2 -translate-y-1/2 text-accent/25" />
            {showPlayback ? (
              <PlaybackBar
                recording={recording}
                lang={lang}
                onAgain={handleAgain}
                onNewTopic={spin}
                onDeleteRequest={() => setConfirmOpen(true)}
              />
            ) : (
              <MicStage
                status={status}
                remaining={remaining}
                onStart={handleStart}
                onStop={stop}
                disabled={topicIndex === null || spinning}
                analyserRef={analyserRef}
                errorText={errorText}
              />
            )}
          </div>

          <div className="rise" style={{ '--d': '340ms' }}>
            <DemoNote />
          </div>
        </main>
      </div>

      <Grain />

      <ConfirmDialog
        open={confirmOpen}
        title={t.deleteTitle}
        body={t.deleteBody}
        cancelLabel={t.cancel}
        confirmLabel={t.confirmDelete}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
