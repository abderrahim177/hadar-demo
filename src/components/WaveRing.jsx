import { useEffect, useRef } from 'react'

const BAR_COUNT = 60

export default function WaveRing({ analyserRef, active, dimmed = false, size = 196 }) {
  const canvasRef = useRef(null)
  const levelRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const context = canvas.getContext('2d')
    const data = new Uint8Array(512)
    let frame = 0
    let phase = 0

    const readColor = () => {
      const styles = getComputedStyle(document.documentElement)
      const name = dimmed ? '--muted' : '--lime'
      return styles.getPropertyValue(name).trim() || '#CCFF00'
    }
    let color = readColor()

    const draw = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      const width = canvas.clientWidth || size
      const height = canvas.clientHeight || size
      if (canvas.width !== Math.round(width * ratio)) {
        canvas.width = Math.round(width * ratio)
        canvas.height = Math.round(height * ratio)
        color = readColor()
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)

      const centerX = width / 2
      const centerY = height / 2
      const innerRadius = width * 0.36
      const analyser = analyserRef?.current

      let targetLevel = 0
      if (analyser && active) {
        analyser.getByteFrequencyData(data)
        let sum = 0
        const bins = 48
        for (let index = 0; index < bins; index += 1) sum += data[index] || 0
        targetLevel = sum / bins / 255
      }
      levelRef.current += (targetLevel - levelRef.current) * 0.25
      phase += 0.045

      context.lineCap = 'round'
      context.lineWidth = Math.max(2, width * 0.011)

      for (let index = 0; index < BAR_COUNT; index += 1) {
        const angle = (index / BAR_COUNT) * Math.PI * 2 - Math.PI / 2
        let amplitude = 0
        if (active && analyser) {
          const bin = Math.floor((index / BAR_COUNT) * 46) + 2
          const raw = (data[bin] || 0) / 255
          amplitude = raw * width * 0.09 + levelRef.current * width * 0.02
        } else {
          amplitude = (Math.sin(phase + index * 0.55) + 1) * 0.5 * width * 0.008 + width * 0.006
        }
        const outer = Math.min(
          innerRadius + 4 + Math.max(amplitude, width * 0.008),
          width * 0.485
        )
        const x1 = centerX + Math.cos(angle) * innerRadius
        const y1 = centerY + Math.sin(angle) * innerRadius
        const x2 = centerX + Math.cos(angle) * outer
        const y2 = centerY + Math.sin(angle) * outer
        const alpha = active ? 0.95 : dimmed ? 0.5 : 0.4
        context.strokeStyle = color
        context.globalAlpha = alpha
        context.beginPath()
        context.moveTo(x1, y1)
        context.lineTo(x2, y2)
        context.stroke()
      }
      context.globalAlpha = 1
      frame = requestAnimationFrame(draw)
    }

    draw()
    return () => cancelAnimationFrame(frame)
  }, [analyserRef, active, dimmed, size])

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true" />
}
