import { useEffect, useRef } from 'react'

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uAmp;
uniform vec3 uAccent;
uniform float uIntensity;

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
  vec2 p = uv - vec2(0.0, -0.10);
  float r = length(p);
  float a = atan(p.y, p.x);

  // sound leaving the mic: rings that compress with distance (perspective)
  float d = 1.0 / (r + 0.30);
  float phase = d * 8.5 - uTime * (0.42 + uAmp * 0.55);
  phase += sin(a * 3.0 + uTime * 0.3) * 0.16;

  float rings = sin(phase * 6.2831);
  float line = smoothstep(0.80, 1.0, rings);
  float rings2 = sin(phase * 6.2831 * 2.0 + 1.7);
  float line2 = smoothstep(0.94, 1.0, rings2) * 0.5;

  float falloff = smoothstep(1.05, 0.12, r);
  float core = smoothstep(0.03, 0.42, r);
  float glow = (line + line2) * falloff * core;

  float bloom = exp(-r * 3.4) * 0.42;
  float alpha = glow * uIntensity * (0.45 + uAmp * 0.8) + bloom * uIntensity * 0.42;

  gl_FragColor = vec4(uAccent, clamp(alpha, 0.0, 1.0));
}
`

function hexToRgb(hex) {
  const value = hex.replace('#', '')
  return [
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255,
  ]
}

export default function VoiceField({ analyserRef, active, intensity = 1 }) {
  const canvasRef = useRef(null)
  const stateRef = useRef({ amp: 0, active: false })
  stateRef.current.active = active

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false })
    if (!gl) return undefined

    const compile = (type, source) => {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      return shader
    }
    const program = gl.createProgram()
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return undefined
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(program, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(program, 'uRes')
    const uTime = gl.getUniformLocation(program, 'uTime')
    const uAmp = gl.getUniformLocation(program, 'uAmp')
    const uAccent = gl.getUniformLocation(program, 'uAccent')
    const uIntensity = gl.getUniformLocation(program, 'uIntensity')

    const accent = hexToRgb('#FF8A4C')
    gl.uniform3f(uAccent, accent[0], accent[1], accent[2])

    const data = new Uint8Array(256)
    let frame = 0
    let smooth = 0
    const started = performance.now()

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      const width = Math.round(canvas.clientWidth * ratio)
      const height = Math.round(canvas.clientHeight * ratio)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
    }

    const render = () => {
      frame = requestAnimationFrame(render)
      if (document.hidden) return
      resize()

      const analyser = analyserRef?.current
      let target = 0
      if (stateRef.current.active && analyser) {
        analyser.getByteFrequencyData(data)
        let sum = 0
        for (let index = 0; index < 40; index += 1) sum += data[index] || 0
        target = Math.min(1, sum / 40 / 190)
      }
      smooth += (target - smooth) * 0.08

      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, (performance.now() - started) / 1000)
      gl.uniform1f(uAmp, smooth)
      gl.uniform1f(uIntensity, intensity)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    render()
    return () => cancelAnimationFrame(frame)
  }, [analyserRef, intensity])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity: 'var(--field-opacity, 0.85)' }}
      aria-hidden="true"
    />
  )
}
