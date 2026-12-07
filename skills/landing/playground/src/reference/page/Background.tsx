import { useCallback, useEffect, useRef, type CSSProperties } from 'react'
import type { BackgroundKind, BackgroundSpeed } from '../config'

// Brand-made backgrounds: the product's accent (or its ink) on the page
// ground. Grain and stipple instead of glows and neon gradients. Each shader
// pauses off screen and draws one still frame under reduced motion.

const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'

const HEAD = `
precision highp float;
uniform vec2 r; uniform float t; uniform vec2 o; uniform float c;
uniform vec3 bg; uniform vec3 ink;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
vec2 P(vec2 frag){ vec2 p = (frag - o * r) / r.y; p.x *= .82; return p; }
float calmTop(){ return mix(1., smoothstep(.92, .52, gl_FragCoord.y / r.y), c); }
float falloff(float d, float rate){ float core = mix(.3, .16, c); return exp(-d * rate) * smoothstep(.06 + core, .3 + core, d); }
vec3 stipple(float k){
  float n = h(floor(gl_FragCoord.xy) + floor(t * 12.));
  return mix(bg, ink, clamp(k * .35 + step(n, k) * .65, 0., 1.));
}
`

const FRAG: Record<'signal' | 'dots' | 'stripes', string> = {
  signal: HEAD + `
void main(){
  float d = length(P(gl_FragCoord.xy));
  float ring = pow(.5 + .5 * cos(d * 26. - t * .55), 6.);
  gl_FragColor = vec4(stipple(clamp(ring * falloff(d, 1.3) * calmTop() * 1.6, 0., 1.)), 1.);
}`,
  stripes: HEAD + `
void main(){
  vec2 p = P(gl_FragCoord.xy);
  float d = length(p);
  float band = pow(.5 + .5 * sin((p.x + p.y) * 9. - t * .35), 8.);
  gl_FragColor = vec4(stipple(clamp(band * falloff(d, .9) * calmTop() * 1.5, 0., 1.)), 1.);
}`,
  dots: HEAD + `
void main(){
  float cell = 14.;
  vec2 id = floor(gl_FragCoord.xy / cell);
  vec2 centre = id * cell + cell * .5;
  float d = length(P(centre));
  float wave = .5 + .5 * cos(d * 20. - t * .6);
  float k = clamp(wave * falloff(d, 1.1) * calmTop() * 1.4, 0., 1.);
  float dotR = (.08 + .34 * k) * cell;
  float inDot = 1. - smoothstep(dotR - .75, dotR + .75, length(gl_FragCoord.xy - centre));
  gl_FragColor = vec4(mix(bg, ink, inDot * (.25 + .75 * k)), 1.);
}`,
}

const SPEED: Record<BackgroundSpeed, number> = { still: 0, calm: 1, lively: 2.2 }

/** Any CSS colour (hex, rgb(), hsl(), oklch()…) as 0–1 RGB, resolved by the browser. */
function toRgb(colour: string): [number, number, number] {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Background: no 2D canvas to resolve colours')
  ctx.fillStyle = '#000'
  ctx.fillStyle = colour
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r! / 255, g! / 255, b! / 255]
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) throw new Error('Background: could not create a shader')
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Background: ${gl.getShaderInfoLog(s)}`)
  return s
}

type Props = {
  kind: BackgroundKind
  speed: BackgroundSpeed
  ground: string
  ink: string
  origin: [number, number]
  /** Fade the art out toward the top, where the copy sits. */
  calmTop?: boolean
}

export function Background({ kind, speed, ground, ink, origin, calmTop = true }: Props) {
  if (kind === 'solid') return null
  if (kind === 'grain') return <div className="lp-bg lp-bg--grain" aria-hidden="true" />
  if (kind === 'gradient') {
    return <div className="lp-bg lp-bg--gradient" aria-hidden="true" style={{ '--light': ink, '--light-x': `${origin[0] * 100}%` } as CSSProperties} />
  }
  return <Shader frag={FRAG[kind]} speed={speed} ground={ground} ink={ink} origin={origin} calmTop={calmTop} />
}

function Shader({ frag, speed, ground, ink, origin, calmTop }: Omit<Props, 'kind'> & { frag: string }) {
  const ref = useRef<HTMLCanvasElement | null>(null)

  // Release the GL context only when the canvas really leaves the page. An
  // effect cleanup also runs on StrictMode's rehearsal unmount, where losing
  // the context would leave the remounted shader with a dead one.
  const setCanvas = useCallback((el: HTMLCanvasElement | null) => {
    if (!el) ref.current?.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
    ref.current = el
  }, [])

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl', { antialias: false })
    // Without WebGL the section's own ground stays, which is a fine fallback
    if (!canvas || !gl || gl.isContextLost()) return

    const prog = gl.createProgram()
    const buffer = gl.createBuffer()
    if (!prog || !buffer) return
    const shaders: WebGLShader[] = []
    const release = () => {
      shaders.forEach((sh) => gl.deleteShader(sh))
      gl.deleteBuffer(buffer)
      gl.deleteProgram(prog)
    }

    let colours: { bg: [number, number, number]; ink: [number, number, number] }
    try {
      shaders.push(compile(gl, gl.VERTEX_SHADER, VERT), compile(gl, gl.FRAGMENT_SHADER, frag))
      shaders.forEach((sh) => gl.attachShader(prog, sh))
      gl.linkProgram(prog)
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`Background: ${gl.getProgramInfoLog(prog)}`)
      colours = { bg: toRgb(ground), ink: toRgb(ink) }
    } catch (error) {
      // A broken shader or colour must not take the page down: log it and keep the plain ground
      console.error(error)
      release()
      return
    }

    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    const u = (name: string) => gl.getUniformLocation(prog, name)
    gl.uniform3fv(u('bg'), colours.bg)
    gl.uniform3fv(u('ink'), colours.ink)
    gl.uniform1f(u('c'), calmTop ? 1 : 0)

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const rate = reduce ? 0 : SPEED[speed]
    let raf = 0
    let visible = true
    const start = performance.now()
    const draw = (time: number) => {
      gl.uniform1f(u('t'), time)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    // One canvas pixel per CSS pixel: the grain stays crisp and the cost low
    const resize = () => {
      canvas.width = canvas.clientWidth
      canvas.height = canvas.clientHeight
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u('r'), canvas.width, canvas.height)
      gl.uniform2f(u('o'), origin[0], 1 - origin[1])
      draw(6)
    }
    const loop = () => {
      if (visible) draw(6 + ((performance.now() - start) / 1000) * rate)
      raf = requestAnimationFrame(loop)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = Boolean(e?.isIntersecting) })
    io.observe(canvas)
    if (rate > 0) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      release()
    }
  }, [frag, speed, ground, ink, origin[0], origin[1], calmTop]) // eslint-disable-line react-hooks/exhaustive-deps

  return <canvas ref={setCanvas} className="lp-bg" aria-hidden="true" />
}
