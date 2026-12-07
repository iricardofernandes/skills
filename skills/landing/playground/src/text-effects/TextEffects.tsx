import { useEffect, useState, type CSSProperties } from 'react'
import type { TEXT_EFFECT } from '../schema'
import './text-effects.css'

// The studio's own text animations for the hero's entrance: original code,
// references the person points at ("like this") and starting points the agent
// adapts. Each replays on a loop in the gallery; under reduced motion it shows
// the finished line.

export type TextEffectId = (typeof TEXT_EFFECT)[number]

export const TEXT_EFFECTS: Record<TextEffectId, string> = {
  blur: 'Blur in',
  letters: 'Letters rise',
  words: 'Words rise',
  mask: 'Line mask',
  scramble: 'Scramble',
  type: 'Typewriter',
  shine: 'Shine',
  rotate: 'Rotating word',
}

const reduced = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** A counter that ticks every `ms`, used to replay an effect from the start. */
function useReplay(ms: number) {
  const [n, setN] = useState(0)
  useEffect(() => {
    if (reduced()) return
    const id = setInterval(() => setN((x) => x + 1), ms)
    return () => clearInterval(id)
  }, [ms])
  return n
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*'

function Scramble({ text }: { text: string }) {
  const [shown, setShown] = useState(text)
  const run = useReplay(3200)
  useEffect(() => {
    if (reduced()) return
    let frame = 0
    const id = setInterval(() => {
      frame++
      const settled = Math.floor(frame / 2)
      setShown(text.split('').map((ch, i) => (ch === ' ' || i < settled ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]!)).join(''))
      if (settled >= text.length) clearInterval(id)
    }, 30)
    return () => clearInterval(id)
  }, [run, text])
  return <span className="tx-mono">{shown}</span>
}

function Typewriter({ text }: { text: string }) {
  const [count, setCount] = useState(text.length)
  const run = useReplay(3200)
  useEffect(() => {
    if (reduced()) return
    setCount(0)
    const id = setInterval(() => setCount((c) => (c >= text.length ? c : c + 1)), 55)
    return () => clearInterval(id)
  }, [run, text])
  return <span>{text.slice(0, count)}<i className="tx-caret" aria-hidden="true" /></span>
}

function Rotating({ text }: { text: string }) {
  const words = text.split(' ')
  const head = words.slice(0, -1).join(' ')
  const options = [words.at(-1)!, 'faster.', 'together.']
  const step = useReplay(1600)
  return (
    <span>
      {head}{' '}
      <span className="tx-rotate">
        {options.map((w, i) => (
          <span key={w} data-on={i === step % options.length || undefined}>{w}</span>
        ))}
        <span className="tx-rotate__sizer" aria-hidden="true">{options.reduce((a, b) => (b.length > a.length ? b : a))}</span>
      </span>
    </span>
  )
}

/** One text effect, replaying on a loop. `text` is short: three to five words. */
export function TextEffect({ id, text }: { id: TextEffectId; text: string }) {
  const run = useReplay(3200)
  if (id === 'scramble') return <Scramble text={text} />
  if (id === 'type') return <Typewriter text={text} />
  if (id === 'rotate') return <Rotating text={text} />
  if (id === 'shine') return <span className="tx-shine">{text}</span>
  if (id === 'blur') return <span key={run} className="tx-blur">{text}</span>
  if (id === 'mask') return <span key={run} className="tx-mask"><span>{text}</span></span>
  // Words stay whole so a line never breaks inside one; letters animate inside their word
  const gap = id === 'letters' ? 28 : 70
  let index = 0
  return (
    <span key={run} className="tx-split" aria-label={text}>
      {text.split(/(\s+)/).map((word, w) => {
        if (/^\s+$/.test(word)) return word
        if (id === 'words') return <span key={w} className="tx-piece" aria-hidden="true" style={{ '--i': index++, '--gap': `${gap}ms` } as CSSProperties}>{word}</span>
        return (
          <span key={w} className="tx-word" aria-hidden="true">
            {word.split('').map((ch, c) => <span key={c} className="tx-piece" style={{ '--i': index++, '--gap': `${gap}ms` } as CSSProperties}>{ch}</span>)}
          </span>
        )
      })}
    </span>
  )
}
