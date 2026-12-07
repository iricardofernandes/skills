import { NOTE_MAX, REFERENCES_MAX, type Brief as BriefValue } from '../schema'
import { EFFECTS } from '../effects/shaders'
import { GroundRefs } from './GroundRefs'
import { IntroRefs } from './IntroRefs'
import { Mock } from './Mock'
import { QUESTIONS, type Question } from './questions'

// The questionnaire: one question per block, a mock per choice, the person's
// own words under each. Choices are intents; the agent creates from them.

type Update = (fn: (current: BriefValue) => BriefValue) => void
type Patch = Partial<BriefValue> | ((current: BriefValue) => Partial<BriefValue>)
type Props = { brief: BriefValue; onChange: Update; disabled: boolean; saveFailed: boolean; saving: boolean }

export function Brief({ brief, onChange, disabled, saveFailed, saving }: Props) {
  const answered = QUESTIONS.filter((q) => (q.multi ? brief.after.length > 0 : brief[q.key] !== null)).length
  // Sent means written to the file the agent reads, not just pressed
  const sent = brief.status === 'ready' && !saving && !saveFailed
  // Every change starts from the latest brief, so quick successive edits never undo each other
  const set = (patch: Patch) => onChange((b) => ({ ...b, ...(typeof patch === 'function' ? patch(b) : patch), status: 'draft' }))

  return (
    <fieldset className="br" disabled={disabled}>
      <header className="br-intro">
        <h1>How should the landing feel?</h1>
        <p>Pick what is closest to what you have in mind and add your own words. These are directions, not designs: the agent creates the page from them.</p>
      </header>

      {QUESTIONS.map((q, i) => (
        <QuestionBlock key={q.key} n={i + 1} q={q} brief={brief} set={set} extra={q.key === 'ground' ? <GroundRefs brief={brief} set={set} /> : q.key === 'heroIntro' ? <IntroRefs brief={brief} set={set} /> : undefined} />
      ))}

      <section className="br-q">
        <h2><span>{QUESTIONS.length + 1}</span>Anything else?</h2>
        <label className="br-notes">
          <span>Links or names of pages you like, and why</span>
          <textarea rows={3} maxLength={REFERENCES_MAX} value={brief.references} onChange={(e) => set({ references: e.target.value })} />
        </label>
        <label className="br-notes">
          <span>Anything the questions missed</span>
          <textarea rows={3} maxLength={NOTE_MAX} value={brief.notes.more} onChange={(e) => { const more = e.target.value; set((b) => ({ notes: { ...b.notes, more } })) }} />
        </label>
      </section>

      <footer className="br-send">
        <p>
          {saveFailed
            ? 'Not sent: the brief couldn’t be saved. Try again; if it keeps failing, see the console.'
            : sent
              ? 'Sent. Tell the agent in chat that the brief is ready.'
              : `${answered} of ${QUESTIONS.length} answered. Unanswered ones are the agent’s call.`}
        </p>
        <button type="button" className="br-button" disabled={sent || (saving && brief.status === 'ready')} onClick={() => onChange((b) => ({ ...b, status: 'ready' }))}>
          {sent ? 'Sent to the agent' : saving && brief.status === 'ready' ? 'Sending…' : 'Send to the agent'}
        </button>
      </footer>
    </fieldset>
  )
}

function QuestionBlock({ n, q, brief, set, extra }: { n: number; q: Question; brief: BriefValue; set: (patch: Patch) => void; extra?: React.ReactNode }) {
  const order = (value: string) => (q.multi ? brief.after.indexOf(value as BriefValue['after'][number]) : -1)
  const isOn = (value: string) => (q.multi ? order(value) >= 0 : brief[q.key] === value)

  const toggle = (value: string) => {
    if (q.multi) {
      const v = value as BriefValue['after'][number]
      set((b) => ({ after: b.after.includes(v) ? b.after.filter((x) => x !== v) : [...b.after, v] }))
      return
    }
    set((b) => {
      const next = b[q.key] === value ? null : value
      // Changing the ground keeps only the references of its own kind, none hidden
      if (q.key === 'ground') {
        const hasGallery = next === 'art' || next === 'gradient' || next === 'texture'
        return {
          ground: next as BriefValue['ground'],
          groundRefs: b.groundRefs.filter((id) => EFFECTS[id].kind === next),
          // Links show only with the gallery; never keep any the person can no longer see
          groundLinks: hasGallery ? b.groundLinks : [],
        }
      }
      // An instant entrance has no text animation: drop its references and links
      if (q.key === 'heroIntro' && (next === null || next === 'instant')) return { heroIntro: next as BriefValue['heroIntro'], introRefs: [], introLinks: [] }
      return { [q.key]: next } as Partial<BriefValue>
    })
  }

  return (
    <section className="br-q" aria-labelledby={`q-${q.key}`}>
      <h2 id={`q-${q.key}`}><span>{n}</span>{q.title}</h2>
      <p className="br-why">{q.why}</p>
      <div className="br-choices" role="group" aria-labelledby={`q-${q.key}`}>
        {q.choices.map((c) => (
          <button key={c.value} type="button" className="br-choice" aria-pressed={isOn(c.value)} onClick={() => toggle(c.value)}>
            <Mock id={`${q.key}:${c.value}`} label={c.label} />
            <span className="br-choice__label">
              {c.label}
              {q.multi && isOn(c.value) && <em aria-label={`position ${order(c.value) + 1}`}>{order(c.value) + 1}</em>}
            </span>
            <span className="br-choice__hint">{c.hint}</span>
          </button>
        ))}
      </div>
      {extra}
      <label className="br-notes">
        <span>In your words <small>(optional)</small> — {q.notes}</span>
        <textarea
          rows={2}
          maxLength={NOTE_MAX}
          value={brief.notes[q.key]}
          onChange={(e) => { const text = e.target.value; set((b) => ({ notes: { ...b.notes, [q.key]: text } })) }}
        />
      </label>
    </section>
  )
}
