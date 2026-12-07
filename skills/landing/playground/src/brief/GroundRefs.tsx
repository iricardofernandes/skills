import { EFFECTS, EFFECTS_BY_KIND, type EffectId, type EffectKind } from '../effects/shaders'
import { Shader } from '../effects/Shader'
import { PRODUCT } from '../product'
import { GROUND_REFS_MAX, type Brief } from '../schema'
import { Links } from './Links'

// "Like this": live effects from the studio's own gallery, plus links to
// effects anywhere (ReactBits, 21st.dev, any site). References, not a menu:
// the agent adapts or makes an original for the brand.

type Patch = (current: Brief) => Partial<Brief>

const KIND: Partial<Record<NonNullable<Brief['ground']>, EffectKind>> = { art: 'art', gradient: 'gradient', texture: 'texture' }
const GROUND = '#151514'

export function GroundRefs({ brief, set }: { brief: Brief; set: (patch: Patch) => void }) {
  const kind = brief.ground ? KIND[brief.ground] : undefined
  if (!kind) return null

  const ids = EFFECTS_BY_KIND(kind)
  const full = brief.groundRefs.length >= GROUND_REFS_MAX
  const toggle = (id: EffectId) =>
    set((b) => ({ groundRefs: b.groundRefs.includes(id) ? b.groundRefs.filter((x) => x !== id) : b.groundRefs.length >= GROUND_REFS_MAX ? b.groundRefs : [...b.groundRefs, id] }))

  return (
    <div className="gr">
      <p className="gr-intro">
        <strong>Like this?</strong> Mark up to {GROUND_REFS_MAX} that feel close, in your brand’s colour, or paste links to effects you’ve seen. The agent makes the page’s own from them.
      </p>

      {full && <p className="gr-full">Up to {GROUND_REFS_MAX}: unmark one to pick another.</p>}
      <div className="gr-grid" role="group" aria-label="Reference effects">
        {ids.map((id) => {
          const on = brief.groundRefs.includes(id)
          return (
            <button key={id} type="button" className="gr-effect" aria-pressed={on} aria-disabled={!on && full ? true : undefined} onClick={() => toggle(id)}>
              <span className="gr-effect__stage">
                <Shader frag={EFFECTS[id].frag} ground={GROUND} ink={PRODUCT.tokens.accent} origin={[0.5, 0.62]} className="gr-effect__canvas" />
                <span className="gr-effect__copy" aria-hidden="true"><b /><i /></span>
              </span>
              <span className="gr-effect__label">{EFFECTS[id].label}</span>
            </button>
          )
        })}
      </div>

      <Links brief={brief} set={set} field="groundLinks" label="Effects from elsewhere (ReactBits, 21st.dev, any site)" />
    </div>
  )
}
