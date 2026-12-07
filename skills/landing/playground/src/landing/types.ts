import { TWEAK_ID, TWEAK_TEXT_MAX, TWEAKS_MAX, type TweakValue, type TweakValues } from '../schema'

/**
 * A control the agent exposes for something it built for this landing: the
 * speed of its animation, the strength of its light, the order of its
 * sections. The studio renders these generically; Landing receives the values.
 */
export type Tweak = {
  /** Lowercase kebab-case, at most 40 characters ("art-speed", not "artSpeed"). At most 40 tweaks. */
  id: string
  label: string
  hint?: string
} & (
  | { kind: 'range'; min: number; max: number; step: number; default: number }
  | { kind: 'choice'; options: { value: string; label: string }[]; default: string }
  | { kind: 'toggle'; default: boolean }
)

export type LandingProps = { values: TweakValues }

/** The value of a tweak, falling back to its default when unset or of the wrong kind. */
export function tweak<T extends TweakValue>(values: TweakValues, def: Tweak & { default: T }): T {
  const v = values[def.id]
  return typeof v === typeof def.default ? (v as T) : def.default
}

/** What would make the dev server reject these tweaks' values; empty when they are fine. */
export function tweakProblems(defs: Tweak[]): string[] {
  const problems: string[] = []
  if (defs.length > TWEAKS_MAX) problems.push(`${defs.length} tweaks; at most ${TWEAKS_MAX}`)
  const seen = new Set<string>()
  for (const t of defs) {
    if (!TWEAK_ID.test(t.id)) problems.push(`"${t.id}" is not lowercase kebab-case of at most 40 characters`)
    if (seen.has(t.id)) problems.push(`"${t.id}" is used twice`)
    seen.add(t.id)
    if (t.kind === 'choice') {
      for (const o of t.options) if (o.value.length > TWEAK_TEXT_MAX) problems.push(`"${t.id}": option value longer than ${TWEAK_TEXT_MAX} characters`)
    }
  }
  return problems
}
