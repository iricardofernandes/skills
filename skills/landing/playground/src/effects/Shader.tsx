import { useCallback, useEffect, useRef, useState } from 'react'

// Draws one effect from src/effects/shaders.ts. One canvas pixel per CSS
// pixel (crisp grain, low cost); pauses off screen; one still frame under
// reduced motion; a broken shader or colour logs and leaves the ground plain.

const VERT = 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'

type Props = {
  frag: string
  /** The page ground and the one ink, as any CSS colour. */
  ground: string
  ink: string
  /** 0 is still; 1 calm; above 1 lively. */
  speed?: number
  /** Where the art radiates from, as fractions of the box (x from the left, y from the top). */
  origin?: [number, number]
  /** Fade the art toward the top, where the copy sits; otherwise leave a quiet core round the origin. */
  calmTop?: boolean
  className?: string
}

/** Any CSS colour as 0–1 RGB, resolved by the browser. */
function toRgb(colour: string): [number, number, number] {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Shader: no 2D canvas to resolve colours')
  // An unparsable colour leaves fillStyle as it was: try two sentinels to tell it from a real black or white
  ctx.fillStyle = '#000000'
  ctx.fillStyle = colour
  const first = ctx.fillStyle
  ctx.fillStyle = '#ffffff'
  ctx.fillStyle = colour
  if (first === '#000000' && ctx.fillStyle === '#ffffff') throw new Error(`Shader: "${colour}" is not a colour the browser can read`)
  ctx.fillRect(0, 0, 1, 1)
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data
  return [r! / 255, g! / 255, b! / 255]
}

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) throw new Error('Shader: could not create a shader')
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Shader: ${gl.getShaderInfoLog(s)}`)
  return s
}

export function Shader({ frag, ground, ink, speed = 1, origin = [0.5, 0.55], calmTop = true, className }: Props) {
  const ref = useRef<HTMLCanvasElement | null>(null)
  // Bumped when the GPU gives a lost context back, so the effect rebuilds
  const [epoch, setEpoch] = useState(0)

  // Release the context only when the canvas really leaves the page, not on
  // StrictMode's rehearsal unmount, which would leave the remount a dead one
  const setCanvas = useCallback((el: HTMLCanvasElement | null) => {
    if (!el) ref.current?.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
    ref.current = el
  }, [])

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl', { antialias: false })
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
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(`Shader: ${gl.getProgramInfoLog(prog)}`)
      colours = { bg: toRgb(ground), ink: toRgb(ink) }
    } catch (error) {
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
    const rate = reduce ? 0 : speed
    let raf = 0
    let visible = true
    const start = performance.now()
    let last = 6
    const draw = (time: number) => {
      last = time
      gl.uniform1f(u('t'), time)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const resize = () => {
      canvas.width = Math.max(1, canvas.clientWidth)
      canvas.height = Math.max(1, canvas.clientHeight)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(u('r'), canvas.width, canvas.height)
      gl.uniform2f(u('o'), origin[0], 1 - origin[1])
      draw(last)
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

    const onLost = (e: Event) => {
      e.preventDefault()
      cancelAnimationFrame(raf)
    }
    const onRestored = () => setEpoch((n) => n + 1)
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', onRestored)

    return () => {
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      release()
    }
  }, [frag, ground, ink, speed, origin[0], origin[1], calmTop, epoch]) // eslint-disable-line react-hooks/exhaustive-deps

  return <canvas ref={setCanvas} className={className} aria-hidden="true" />
}
