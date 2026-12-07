import { TEXT_EFFECTS, TextEffect, type TextEffectId } from '../text-effects/TextEffects'
import { INTRO_REFS_MAX, type Brief } from '../schema'
import { Links } from './Links'

// "Like this": the studio's own text animations, replaying, plus links to any
// elsewhere. References for how the headline arrives, not a menu.

type Patch = (current: Brief) => Partial<Brief>
const SAMPLE = 'Your team, on call.'

export function IntroRefs({ brief, set }: { brief: Brief; set: (patch: Patch) => void }) {
  if (!brief.heroIntro || brief.heroIntro === 'instant') return null
  const ids = Object.keys(TEXT_EFFECTS) as TextEffectId[]
  const full = brief.introRefs.length >= INTRO_REFS_MAX
  const toggle = (id: TextEffectId) =>
    set((b) => ({ introRefs: b.introRefs.includes(id) ? b.introRefs.filter((x) => x !== id) : b.introRefs.length >= INTRO_REFS_MAX ? b.introRefs : [...b.introRefs, id] }))

  return (
    <div className="gr">
      <p className="gr-intro">
        <strong>How should the words arrive?</strong> Mark up to {INTRO_REFS_MAX} that feel close, or paste links to text animations you’ve seen. The agent makes the headline’s own from them.
      </p>
      {full && <p className="gr-full">Up to {INTRO_REFS_MAX}: unmark one to pick another.</p>}
      <div className="gr-grid" role="group" aria-label="Reference text animations">
        {ids.map((id) => {
          const on = brief.introRefs.includes(id)
          return (
            <button key={id} type="button" className="gr-effect" aria-pressed={on} aria-disabled={!on && full ? true : undefined} onClick={() => toggle(id)}>
              <span className="gr-effect__stage gr-effect__stage--text" aria-hidden="true">
                <TextEffect id={id} text={SAMPLE} />
              </span>
              <span className="gr-effect__label">{TEXT_EFFECTS[id]}</span>
            </button>
          )
        })}
      </div>
      <Links brief={brief} set={set} field="introLinks" label="Text animations from elsewhere (ReactBits, 21st.dev, any site)" />
    </div>
  )
}
