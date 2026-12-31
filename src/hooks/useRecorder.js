import { useCallback, useEffect, useRef, useState } from 'react'

const MIME_CANDIDATES = [
  'audio/webm;codecs=opus',
  'audio/webm',
  'audio/mp4',
  'audio/ogg;codecs=opus',
]

function pickMimeType() {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return ''
  for (const candidate of MIME_CANDIDATES) {
    if (MediaRecorder.isTypeSupported(candidate)) return candidate
  }
  return ''
}

function extensionFor(type) {
  if (type.includes('mp4')) return 'm4a'
  if (type.includes('ogg')) return 'ogg'
  return 'webm'
}

export function useRecorder() {
  const [status, setStatus] = useState('idle') // idle | recording | ready | error
  const [error, setError] = useState(null) // 'permission' | 'unsupported'
  const [remaining, setRemaining] = useState(0)
  const [recording, setRecording] = useState(null)
  const [analyserReady, setAnalyserReady] = useState(0)

  const analyserRef = useRef(null)
  const streamRef = useRef(null)
  const contextRef = useRef(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const limitRef = useRef(0)
  const startedAtRef = useRef(0)
  const urlRef = useRef(null)

  const releaseAudio = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (contextRef.current) {
      const context = contextRef.current
      contextRef.current = null
      context.close().catch(() => {})
    }
    analyserRef.current = null
  }, [])

  const stop = useCallback(() => {
    const recorder = recorderRef.current
    if (recorder && recorder.state !== 'inactive') recorder.stop()
  }, [])

  const start = useCallback(
    async (seconds) => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
        setError('unsupported')
        setStatus('error')
        return
      }

      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current)
        urlRef.current = null
      }
      setRecording(null)
      setError(null)

      let stream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        })
      } catch (micError) {
        setError('permission')
        setStatus('error')
        return
      }

      streamRef.current = stream
      chunksRef.current = []

      const AudioContextClass = window.AudioContext || window.webkitAudioContext
      if (AudioContextClass) {
        try {
          const context = new AudioContextClass()
          contextRef.current = context
          const source = context.createMediaStreamSource(stream)
          const analyser = context.createAnalyser()
          analyser.fftSize = 1024
          analyser.smoothingTimeConstant = 0.75
          source.connect(analyser)
          analyserRef.current = analyser
          setAnalyserReady((count) => count + 1)
        } catch (audioError) {
          /* the waveform is optional; recording still works */
        }
      }

      const mimeType = pickMimeType()
      let recorder
      try {
        recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
      } catch (recorderError) {
        recorder = new MediaRecorder(stream)
      }
      recorderRef.current = recorder

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunksRef.current.push(event.data)
      }

      recorder.onstop = () => {
        const type = recorder.mimeType || mimeType || 'audio/webm'
        const blob = new Blob(chunksRef.current, { type })
        const url = URL.createObjectURL(blob)
        urlRef.current = url
        const elapsed = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000))
        setRecording({ url, blob, ext: extensionFor(type), seconds: elapsed, size: blob.size })
        setStatus('ready')
        setRemaining(0)
        releaseAudio()
      }

      limitRef.current = seconds
      startedAtRef.current = Date.now()
      recorder.start(250)
      setStatus('recording')
      setRemaining(seconds)

      if (timerRef.current) clearInterval(timerRef.current)
      timerRef.current = setInterval(() => {
        const left = Math.max(0, limitRef.current - (Date.now() - startedAtRef.current) / 1000)
        setRemaining(left)
        if (left <= 0.05) {
          clearInterval(timerRef.current)
          timerRef.current = null
          const current = recorderRef.current
          if (current && current.state !== 'inactive') current.stop()
        }
      }, 200)
    },
    [releaseAudio]
  )

  const reset = useCallback(() => {
    const recorder = recorderRef.current
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop()
      } catch (stopError) {
        /* already stopped */
      }
    }
    recorderRef.current = null
    releaseAudio()
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current)
      urlRef.current = null
    }
    setRecording(null)
    setStatus('idle')
    setError(null)
    setRemaining(0)
  }, [releaseAudio])

  useEffect(
    () => () => {
      releaseAudio()
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    },
    [releaseAudio]
  )

  return { status, error, remaining, recording, start, stop, reset, analyserRef, analyserReady }
}
