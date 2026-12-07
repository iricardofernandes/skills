import { useEffect, useRef, useState } from 'react'
import { Brief } from '../brief/Brief'
import { tweaks } from '../landing'
import { tweakProblems, type Tweak } from '../landing/types'
import { PRODUCT } from '../product'
import { emptyBrief, validateBrief, validateTweaks, type TweakValues } from '../schema'
import { SAVE_LABEL, useStored } from './useStored'
import './studio.css'

// Two views: the brief (the person's direction, with mocks) and the preview
// of the landing the agent built, with the controls the agent exposed for it.

type View = 'brief' | 'preview'
type Device = 'desktop' | 'phone'

// Tweaks the server would reject break saving and the preview silently: say so loudly
const PROBLEMS = tweakProblems(tweaks)
if (PROBLEMS.length) console.error(`Landing tweaks: ${PROBLEMS.join('; ')}`)
const VIEWS: { id: View; label: string }[] = [{ id: 'brief', label: 'Brief' }, { id: 'preview', label: 'Preview' }]

const defaults = (): TweakValues => Object.fromEntries(tweaks.map((t) => [t.id, t.default]))
const readBrief = (saved: unknown) => (saved === null ? emptyBrief() : validateBrief(saved))
const readTweaks = (saved: unknown) => ({ ...defaults(), ...(saved === null ? {} : validateTweaks(saved)) })

export function Studio() {
  const [view, setView] = useState<View>(tweaks.length ? 'preview' : 'brief')
  const [brief, setBrief, briefState] = useStored('/__brief', emptyBrief(), readBrief)
  const [values, setValues, tweakState] = useStored<TweakValues>('/__tweaks', defaults(), readTweaks)
  const state = view === 'brief' ? briefState : tweakState

  return (
    <div className="st" style={{ '--mk-accent': PRODUCT.tokens.accent } as React.CSSProperties}>
      <header className="st-bar">
        <span className="st-name">{PRODUCT.name} landing</span>
        <div className="st-tabs" role="tablist" aria-label="Studio" onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          const next = VIEWS[(VIEWS.findIndex((v) => v.id === view) + 1) % VIEWS.length]!.id
          setView(next)
          document.getElementById(`tab-${next}`)?.focus()
        }}>
          {VIEWS.map((v) => (
            <button
              key={v.id}
              id={`tab-${v.id}`}
              type="button"
              role="tab"
              aria-selected={view === v.id}
              aria-controls={`panel-${v.id}`}
              tabIndex={view === v.id ? 0 : -1}
              onClick={() => setView(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>
        <span className="st-status" role="status" data-state={state}>{SAVE_LABEL[state]}</span>
      </header>

      <main className="st-main">
        {view === 'brief' ? (
          <div id="panel-brief" className="st-brief" role="tabpanel" aria-labelledby="tab-brief">
            <Brief
              brief={brief}
              onChange={setBrief}
              disabled={briefState === 'loading' || briefState === 'load-error'}
              saving={briefState === 'saving'}
              saveFailed={briefState === 'error'}
            />
          </div>
        ) : (
          <Preview values={values} setValues={setValues} disabled={tweakState === 'loading' || tweakState === 'load-error'} />
        )}
      </main>
    </div>
  )
}

function Preview({ values, setValues, disabled }: { values: TweakValues; setValues: (v: TweakValues) => void; disabled: boolean }) {
  const [device, setDevice] = useState<Device>('desktop')
  const frame = useRef<HTMLIFrameElement>(null)
  const latest = useRef(values)
  latest.current = values

  const post = () => frame.current?.contentWindow?.postMessage({ type: 'landing-tweaks', values: latest.current }, location.origin)

  // The preview says when it is listening; answer with the current values
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data?.type === 'landing-ready') post()
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])

  useEffect(post, [values])

  return (
    <div id="panel-preview" className="st-preview" role="tabpanel" aria-labelledby="tab-preview">
      <div className="st-stage">
        <div className="st-device" role="group" aria-label="Preview width">
          <button type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}>Desktop</button>
          <button type="button" aria-pressed={device === 'phone'} onClick={() => setDevice('phone')}>Phone</button>
        </div>
        <div className="st-frame" data-device={device}>
          <iframe ref={frame} title="Landing preview" src="/?preview" />
        </div>
      </div>
      <aside className="st-tweaks" aria-label="Adjustments">
        <h2>Adjust</h2>
        {PROBLEMS.length > 0 && (
          <p className="st-problem" role="alert">These controls can’t be saved until the agent fixes them: {PROBLEMS.join('; ')}.</p>
        )}
        {tweaks.length === 0 ? (
          <p className="st-empty">Controls for what the agent builds appear here: the speed of an animation, the strength of a light, the order of sections.</p>
        ) : (
          <fieldset disabled={disabled}>
            {tweaks.map((t) => <Control key={t.id} t={t} value={values[t.id]} onChange={(v) => setValues({ ...values, [t.id]: v })} />)}
          </fieldset>
        )}
      </aside>
    </div>
  )
}

function Control({ t, value, onChange }: { t: Tweak; value: unknown; onChange: (v: number | string | boolean) => void }) {
  if (t.kind === 'toggle') {
    return (
      <label className="st-control st-control--toggle">
        <input type="checkbox" checked={typeof value === 'boolean' ? value : t.default} onChange={(e) => onChange(e.target.checked)} />
        <span>{t.label}</span>
        {t.hint && <small>{t.hint}</small>}
      </label>
    )
  }
  if (t.kind === 'range') {
    const v = typeof value === 'number' ? value : t.default
    return (
      <label className="st-control">
        <span>{t.label} <output>{v}</output></span>
        <input type="range" min={t.min} max={t.max} step={t.step} value={v} onChange={(e) => onChange(Number(e.target.value))} />
        {t.hint && <small>{t.hint}</small>}
      </label>
    )
  }
  const v = typeof value === 'string' ? value : t.default
  return (
    <div className="st-control" role="group" aria-label={t.label}>
      <span>{t.label}</span>
      <div className="st-seg">
        {t.options.map((o) => (
          <button key={o.value} type="button" aria-pressed={o.value === v} onClick={() => onChange(o.value)}>{o.label}</button>
        ))}
      </div>
      {t.hint && <small>{t.hint}</small>}
    </div>
  )
}
