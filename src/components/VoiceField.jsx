import { useEffect, useRef } from 'react'

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

// A quiet undulating surface seen from above, in two depth layers that drift at
// different speeds. Depth and slow life, no radial motion, no zoom, nothing
// moving toward the viewer. Very low contrast: it is atmosphere, not an effect.
const FRAG = `
precision mediump float;
uniform vec2 uRes;
uniform float uTime;
uniform float uAmp;
uniform vec3 uAccent;
uniform float uIntensity;

float height(vec2 p, float t, float a) {
  float h = 0.0;
  h += sin(p.x * 1.55 + t * 0.075) * 0.42 * a;
  h += sin(p.x * 0.95 - p.y * 1.15 + t * 0.048) * 0.30 * a;
  h += sin(p.y * 1.05 + t * 0.030) * 0.22 * a;
  return h;
}

float shade(vec2 p, float t, float a) {
  float e = 0.08;
  float hx = height(p + vec2(e, 0.0), t, a) - height(p - vec2(e, 0.0), t, a);
  float hz = height(p + vec2(0.0, e), t, a) - height(p - vec2(0.0, e), t, a);
  vec3 n = normalize(vec3(-hx / (2.0 * e) * 2.3, 1.0, -hz / (2.0 * e) * 2.3));
  vec3 lightDir = normalize(vec3(-0.30, 0.90, 0.35));
  float light = clamp(dot(n, lightDir), 0.0, 1.0);
  return pow(light, 2.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;

  vec3 ro = vec3(0.0, 2.6, 0.0);
  vec3 rd = normalize(vec3(uv.x * 1.15, -1.5, uv.y - 0.15));

  if (rd.y > -0.02) { gl_FragColor = vec4(uAccent, 0.0); return; }

  float t = -ro.y / rd.y;
  if (t < 0.0 || t > 60.0) { gl_FragColor = vec4(uAccent, 0.0); return; }

  vec3 pos = ro + rd * t;
  float amp = 1.0 + uAmp * 0.55;
  float tm = uTime;
  vec2 q = pos.xz * 4.0;

  // near layer and far layer move at different speeds: parallax, no approach
  float nearLight = shade(q, tm, amp);
  float farLight = shade(q * 0.52 + vec2(3.1, 1.7), tm * 0.55, amp);

  float fogNear = smoothstep(16.0, 2.5, t);
  float fogFar = smoothstep(26.0, 4.0, t);

  // the sides and the very top stay quiet so the reading column is calmest
  float sides = smoothstep(1.20, 0.42, abs(uv.x));
  float top = smoothstep(0.62, 0.10, uv.y);

  float a1 = (0.004 + nearLight * 0.15) * fogNear;
  float a2 = (0.003 + farLight * 0.10) * fogFar;
  float alpha = uIntensity * sides * top * (a1 + a2);
  alpha *= 1.0 + uAmp * 0.35;

  gl_FragColor = vec4(uAccent, clamp(alpha, 0.0, 0.24));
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
  const stateRef = useRef({ active: false })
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

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const data = new Uint8Array(256)
    let frame = 0
    let smooth = 0
    let clock = 0
    let last = performance.now()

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

    const draw = () => {
      resize()
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uTime, clock)
      gl.uniform1f(uAmp, smooth)
      gl.uniform1f(uIntensity, intensity)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const render = () => {
      frame = requestAnimationFrame(render)
      const now = performance.now()
      const delta = Math.min(0.05, (now - last) / 1000)
      last = now
      if (document.hidden) return

      const analyser = analyserRef?.current
      let target = 0
      if (stateRef.current.active && analyser) {
        analyser.getByteFrequencyData(data)
        let sum = 0
        for (let index = 0; index < 40; index += 1) sum += data[index] || 0
        target = Math.min(1, sum / 40 / 190)
      }
      smooth += (target - smooth) * 0.06

      // reduced motion freezes the surface: it stays, it just stops moving
      if (!reduceMotion.matches) clock += delta

      draw()
    }

    draw()
    render()
    return () => cancelAnimationFrame(frame)
  }, [analyserRef, intensity])

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity: 'var(--field-opacity, 1)' }}
      aria-hidden="true"
    />
  )
}
