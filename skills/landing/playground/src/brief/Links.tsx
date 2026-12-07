import { useId, useState } from 'react'
import { GROUND_LINKS_MAX, linkProblem, type Brief, type GroundLink } from '../schema'

// Links to references elsewhere (ReactBits, 21st.dev, any site), each marked
// "use this one" or "inspire an original". Shared by every reference gallery.

type LinkField = 'groundLinks' | 'introLinks'
type Patch = (current: Brief) => Partial<Brief>

export function Links({ brief, set, field, label }: { brief: Brief; set: (patch: Patch) => void; field: LinkField; label: string }) {
  const id = useId()
  const [draft, setDraft] = useState('')
  const [error, setError] = useState<string | null>(null)
  const links = brief[field]

  const add = () => {
    const problem = !draft.trim() ? 'Paste a link first.' : linkProblem(draft) ?? (links.length >= GROUND_LINKS_MAX ? `At most ${GROUND_LINKS_MAX} links.` : null)
    setError(problem)
    if (problem) return
    const url = new URL(draft.trim()).toString()
    set((b) => (b[field].some((l) => l.url === url) ? {} : { [field]: [...b[field], { url, mode: 'inspire' }] }))
    setDraft('')
  }
  const setMode = (url: string, mode: GroundLink['mode']) => set((b) => ({ [field]: b[field].map((l) => (l.url === url ? { ...l, mode } : l)) }))
  const remove = (url: string) => set((b) => ({ [field]: b[field].filter((l) => l.url !== url) }))

  return (
    <div className="gr-links">
      <div className="gr-add">
        <label htmlFor={`${id}-url`}>{label}</label>
        <span className="gr-add__row">
          <input
            id={`${id}-url`}
            type="url"
            inputMode="url"
            placeholder="https://"
            value={draft}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(e) => { setDraft(e.target.value); setError(null) }}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }}
          />
          <button type="button" onClick={add}>Add link</button>
        </span>
        {error && <span id={`${id}-error`} className="gr-error" role="alert">{error}</span>}
      </div>

      {links.length > 0 && (
        <ul className="gr-list">
          {links.map((l) => (
            <li key={l.url}>
              <span className="gr-url" title={l.url}>{l.url.replace(/^https?:\/\//, '')}</span>
              <span className="gr-mode" role="group" aria-label={`How to use ${l.url}`}>
                <button type="button" aria-pressed={l.mode === 'use'} onClick={() => setMode(l.url, 'use')}>Use this one</button>
                <button type="button" aria-pressed={l.mode === 'inspire'} onClick={() => setMode(l.url, 'inspire')}>Inspire an original</button>
              </span>
              <button type="button" className="gr-remove" aria-label={`Remove ${l.url}`} onClick={() => remove(l.url)}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <p className="gr-note">“Use this one” installs that component in your project, after you approve the exact command, when its licence allows; “Inspire an original” makes one of your own from it.</p>
    </div>
  )
}
