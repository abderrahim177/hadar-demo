import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocale } from '../i18n/LocaleContext.jsx'
import { useRecorder } from '../hooks/useRecorder.js'
import Header from '../components/Header.jsx'
import GlowBackdrop from '../components/GlowBackdrop.jsx'
import TopicCard from '../components/TopicCard.jsx'
import DurationPicker from '../components/DurationPicker.jsx'
import MicStage from '../components/MicStage.jsx'
import PlaybackBar from '../components/PlaybackBar.jsx'
import DemoNote from '../components/DemoNote.jsx'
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

  const errorText =
    status === 'error' ? (error === 'unsupported' ? t.unsupported : t.permissionError) : ''

  const showPlayback = status === 'ready' && recording

  return (
    <div className="relative flex min-h-dvh flex-col bg-page text-text">
      <GlowBackdrop />
      <div className="relative z-10 flex min-h-dvh flex-col">
        <Header />

        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-5 pb-6 pt-4 sm:gap-5 sm:pt-6">
          <p className="animate-fade-up max-w-md text-center text-[0.82rem] leading-relaxed text-muted">
            {t.tagline}
          </p>

          <div className="animate-fade-up w-full [animation-delay:80ms]">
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
            disabled={spinning || status === 'recording'}
            data-testid="spin"
            className={[
              'flex items-center gap-2 rounded-full px-5 py-2.5 text-[0.85rem] font-semibold transition-all duration-200',
              spinning || status === 'recording'
                ? 'cursor-not-allowed border border-line bg-surface text-muted'
                : 'bg-lime text-on-lime hover:scale-[1.02] active:scale-[0.98]',
            ].join(' ')}
          >
            <SpinIcon className={`h-4 w-4 ${spinning ? 'spinning' : ''}`} />
            {spinning ? t.spinning : topicIndex === null ? t.spin : t.spinAgain}
          </button>

          <DurationPicker value={duration} onChange={setDuration} disabled={status === 'recording'} />

          {showPlayback ? (
            <PlaybackBar
              recording={recording}
              lang={lang}
              onAgain={handleAgain}
              onNewTopic={spin}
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

          <DemoNote />
        </main>
      </div>
    </div>
  )
}
