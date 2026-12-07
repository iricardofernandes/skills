// Shapes and validation shared by the browser and the dev server. The server
// stores only what passes validateBrief (landing.brief.json: catalog choices
// plus the person's capped notes) and validateTweaks (landing.tweaks.json:
// control values). Config and validateConfig below serve src/reference only.

export const THEME = ['dark', 'light'] as const
export const LAYOUT = ['centered', 'split', 'giant'] as const
export const BACKGROUND = ['solid', 'gradient', 'grain', 'signal', 'dots', 'stripes'] as const
export const TONE = ['accent', 'mono'] as const
export const SPEED = ['still', 'calm', 'lively'] as const
export const PRODUCT_KIND = ['demo', 'shot', 'none'] as const
export const DIVIDER = ['hairline', 'none', 'shift'] as const
export const SECTION = ['collection', 'steps', 'statement', 'closing'] as const

export type Theme = (typeof THEME)[number]
export type HeroLayout = (typeof LAYOUT)[number]
export type BackgroundKind = (typeof BACKGROUND)[number]
export type BackgroundTone = (typeof TONE)[number]
export type BackgroundSpeed = (typeof SPEED)[number]
export type ProductKind = (typeof PRODUCT_KIND)[number]
export type Dividers = (typeof DIVIDER)[number]
export type SectionId = (typeof SECTION)[number]

/** The person's choices. Saved as landing.config.json; the agent builds from it. */
export type Config = {
  version: 1
  theme: Theme
  hero: {
    layout: HeroLayout
    background: { kind: BackgroundKind; tone: BackgroundTone; speed: BackgroundSpeed }
    product: ProductKind
  }
  dividers: Dividers
  sections: SectionId[]
  /** The closing section repeats the hero's background. */
  closingEcho: boolean
}

function pick<T extends string>(allowed: readonly T[], value: unknown, field: string): T {
  if (typeof value === 'string' && (allowed as readonly string[]).includes(value)) return value as T
  throw new Error(`${field} must be one of ${allowed.join(', ')}`)
}

function record(value: unknown, field: string): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${field} must be an object`)
  return value as Record<string, unknown>
}

/** Rebuilds a config from untrusted input with only known keys; throws on anything else. */
export function validateConfig(input: unknown): Config {
  const c = record(input, 'config')
  if (c.version !== 1) throw new Error('version must be 1')
  const hero = record(c.hero, 'hero')
  const bg = record(hero.background, 'hero.background')
  if (!Array.isArray(c.sections)) throw new Error('sections must be an array')
  const sections = c.sections.map((s, i) => pick(SECTION, s, `sections[${i}]`))
  if (new Set(sections).size !== sections.length) throw new Error('sections must not repeat')
  if (typeof c.closingEcho !== 'boolean') throw new Error('closingEcho must be a boolean')

  return {
    version: 1,
    theme: pick(THEME, c.theme, 'theme'),
    hero: {
      layout: pick(LAYOUT, hero.layout, 'hero.layout'),
      background: {
        kind: pick(BACKGROUND, bg.kind, 'hero.background.kind'),
        tone: pick(TONE, bg.tone, 'hero.background.tone'),
        speed: pick(SPEED, bg.speed, 'hero.background.speed'),
      },
      product: pick(PRODUCT_KIND, hero.product, 'hero.product'),
    },
    dividers: pick(DIVIDER, c.dividers, 'dividers'),
    sections,
    closingEcho: c.closingEcho,
  }
}

// ---------------------------------------------------------------------------
// The brief: the person's intent, gathered with mocks. Choices are intents,
// not implementations; the notes are the person's own words, capped in size.

export const HEADER = ['minimal', 'center-links', 'left-links', 'floating'] as const
/** What opens from the header's links, on hover. */
export const HEADER_MENU = ['links', 'dropdown', 'morph'] as const
/** What the header does as the page scrolls. Independent of the menu. */
export const HEADER_SCROLL = ['static', 'sticky', 'condense', 'hide'] as const
export const TITLE = ['centered', 'split', 'aside', 'giant', 'overlay'] as const
export const SHOWCASE = ['story', 'screenshot', 'interactive', 'composition', 'none'] as const
export const GROUND = ['solid', 'gradient', 'art', 'texture', 'image'] as const
/** How the hero arrives, once, on load. */
export const HERO_INTRO = ['instant', 'rise', 'build', 'words'] as const
/** How the sections after the hero move. */
export const SECTION_MOTION = ['still', 'reveal', 'alive', 'scroll'] as const
export const AFTER = ['features', 'figures', 'bento', 'steps', 'collection', 'logos', 'statement', 'pricing', 'closing'] as const
/** Effects in the studio's own gallery (src/effects), pickable as "like this" references. */
export const EFFECT = ['rings', 'dots', 'bands', 'aurora', 'silk', 'flow', 'beams', 'liquid', 'light', 'horizon', 'mesh', 'grain', 'grid', 'halftone'] as const
export const GROUND_REFS_MAX = 6
/** Text animations in the studio's own gallery (src/text-effects), pickable as references for the hero's entrance. */
export const TEXT_EFFECT = ['blur', 'letters', 'words', 'mask', 'scramble', 'type', 'shine', 'rotate'] as const
export const INTRO_REFS_MAX = 4
export const GROUND_LINKS_MAX = 5
export const URL_MAX = 300
/** "use": install that component in the project (licence permitting); "inspire": make an original from it. */
export const LINK_MODE = ['use', 'inspire'] as const
export type GroundLink = { url: string; mode: (typeof LINK_MODE)[number] }

/** Which theme the page ships in; "both" follows the system with a switch. */
export const PAGE_THEME = ['dark', 'light', 'both'] as const
export const ENERGY = ['calm', 'expressive', 'editorial'] as const
export const NOTE_KEYS = ['header', 'headerMenu', 'headerScroll', 'title', 'showcase', 'ground', 'heroIntro', 'after', 'sectionMotion', 'theme', 'energy', 'more'] as const
export const NOTE_MAX = 600
export const REFERENCES_MAX = 1000

export type Brief = {
  version: 1
  /** "ready" once the person sends it to the agent. */
  status: 'draft' | 'ready'
  header: (typeof HEADER)[number] | null
  headerMenu: (typeof HEADER_MENU)[number] | null
  headerScroll: (typeof HEADER_SCROLL)[number] | null
  title: (typeof TITLE)[number] | null
  showcase: (typeof SHOWCASE)[number] | null
  ground: (typeof GROUND)[number] | null
  /** Gallery effects the person marked as references for the ground. */
  groundRefs: (typeof EFFECT)[number][]
  /** Links to effects elsewhere (ReactBits, 21st.dev, any site). */
  groundLinks: GroundLink[]
  heroIntro: (typeof HERO_INTRO)[number] | null
  /** Text animations the person marked as references for the hero's entrance. */
  introRefs: (typeof TEXT_EFFECT)[number][]
  /** Links to text animations elsewhere. */
  introLinks: GroundLink[]
  /** Sections after the hero, in the order the person picked them. */
  after: (typeof AFTER)[number][]
  sectionMotion: (typeof SECTION_MOTION)[number] | null
  theme: (typeof PAGE_THEME)[number] | null
  energy: (typeof ENERGY)[number] | null
  notes: Record<(typeof NOTE_KEYS)[number], string>
  /** Links or names of pages the person likes. */
  references: string
}

export function emptyBrief(): Brief {
  return {
    version: 1,
    status: 'draft',
    header: null,
    headerMenu: null,
    headerScroll: null,
    title: null,
    showcase: null,
    ground: null,
    groundRefs: [],
    groundLinks: [],
    heroIntro: null,
    introRefs: [],
    introLinks: [],
    after: [],
    sectionMotion: null,
    theme: null,
    energy: null,
    notes: { header: '', headerMenu: '', headerScroll: '', title: '', showcase: '', ground: '', heroIntro: '', after: '', sectionMotion: '', theme: '', energy: '', more: '' },
    references: '',
  }
}

function optional<T extends string>(allowed: readonly T[], value: unknown, field: string): T | null {
  return value === null || value === undefined ? null : pick(allowed, value, field)
}

function text(value: unknown, max: number, field: string): string {
  if (value === undefined || value === null) return ''
  if (typeof value !== 'string') throw new Error(`${field} must be text`)
  if (value.length > max) throw new Error(`${field} is longer than ${max} characters`)
  return value
}

function uniqueList(value: unknown, max: number, field: string): unknown[] {
  if (value === undefined || value === null) return []
  if (!Array.isArray(value)) throw new Error(`${field} must be a list`)
  if (value.length > max) throw new Error(`${field} holds at most ${max}`)
  return value
}

/** Hosts that point back into the person's machine or network. */
const PRIVATE_HOST = /^(localhost|.*\.localhost|.*\.local|.*\.internal|.*\.lan|0\.0\.0\.0|\[.*\])$/i

function isPrivateIPv4(host: string): boolean {
  const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(host)
  if (!m) return false
  const a = Number(m[1])
  const b = Number(m[2])
  return a === 127 || a === 10 || a === 0 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254) || (a === 100 && b >= 64 && b <= 127)
}

/** Why a pasted link is refused, or null when it is a public https page. Shared by the studio and the server. */
export function linkProblem(value: string): string | null {
  let parsed: URL
  try {
    parsed = new URL(value.trim())
  } catch {
    return 'That doesn’t look like a link.'
  }
  if (parsed.protocol !== 'https:') return 'Use an https link.'
  if (parsed.username || parsed.password) return 'Remove the sign-in details from the link.'
  if (parsed.port) return 'Use a link without a port number.'
  const host = parsed.hostname.replace(/\.$/, '')
  if (PRIVATE_HOST.test(host) || isPrivateIPv4(host)) return 'Use a link to a public site.'
  // Measured as stored: normalising can lengthen it (a trailing slash, percent-encoding, punycode)
  if (parsed.toString().length > URL_MAX) return `Links are at most ${URL_MAX} characters.`
  return null
}

/** A web link the person pasted: a public https page, capped, no credentials or port. */
function link(value: unknown, field: string): GroundLink {
  const l = record(value, field)
  const url = text(l.url, URL_MAX, `${field}.url`).trim()
  const problem = linkProblem(url)
  if (problem) throw new Error(`${field}.url: ${problem}`)
  return { url: new URL(url).toString(), mode: pick(LINK_MODE, l.mode, `${field}.mode`) }
}

/** Rebuilds a brief from untrusted input with only known keys; throws on anything else. */
export function validateBrief(input: unknown): Brief {
  const b = record(input, 'brief')
  if (b.version !== 1) throw new Error('version must be 1')
  const notes = record(b.notes ?? {}, 'notes')
  const after = Array.isArray(b.after) ? b.after.map((s, i) => pick(AFTER, s, `after[${i}]`)) : []
  if (new Set(after).size !== after.length) throw new Error('after must not repeat')

  return {
    version: 1,
    status: pick(['draft', 'ready'] as const, b.status, 'status'),
    header: optional(HEADER, b.header, 'header'),
    // An earlier brief kept both in one "headerMotion" answer; carry it into the right one
    headerMenu: optional(HEADER_MENU, b.headerMenu ?? (b.headerMotion === 'morph' ? 'morph' : undefined), 'headerMenu'),
    headerScroll: optional(HEADER_SCROLL, b.headerScroll ?? (b.headerMotion === 'condense' || b.headerMotion === 'hide' ? b.headerMotion : undefined), 'headerScroll'),
    title: optional(TITLE, b.title, 'title'),
    showcase: optional(SHOWCASE, b.showcase, 'showcase'),
    ground: optional(GROUND, b.ground, 'ground'),
    groundRefs: [...new Set(uniqueList(b.groundRefs, GROUND_REFS_MAX, 'groundRefs').map((x, i) => pick(EFFECT, x, `groundRefs[${i}]`)))],
    groundLinks: uniqueList(b.groundLinks, GROUND_LINKS_MAX, 'groundLinks').map((x, i) => link(x, `groundLinks[${i}]`)),
    heroIntro: optional(HERO_INTRO, b.heroIntro, 'heroIntro'),
    introRefs: [...new Set(uniqueList(b.introRefs, INTRO_REFS_MAX, 'introRefs').map((x, i) => pick(TEXT_EFFECT, x, `introRefs[${i}]`)))],
    introLinks: uniqueList(b.introLinks, GROUND_LINKS_MAX, 'introLinks').map((x, i) => link(x, `introLinks[${i}]`)),
    after,
    sectionMotion: optional(SECTION_MOTION, b.sectionMotion, 'sectionMotion'),
    theme: optional(PAGE_THEME, b.theme, 'theme'),
    energy: optional(ENERGY, b.energy, 'energy'),
    notes: Object.fromEntries(NOTE_KEYS.map((k) => [k, text(notes[k] ?? (k === 'headerMenu' ? notes.headerMotion : undefined), NOTE_MAX, `notes.${k}`)])) as Brief['notes'],
    references: text(b.references, REFERENCES_MAX, 'references'),
  }
}

// ---------------------------------------------------------------------------
// Tweaks: values for the controls the agent exposes for the landing it built.

export type TweakValue = number | string | boolean
export type TweakValues = Record<string, TweakValue>

/** Tweak ids: lowercase kebab-case, at most 40 characters. */
export const TWEAK_ID = /^[a-z][a-z0-9-]{0,39}$/
export const TWEAK_TEXT_MAX = 60
export const TWEAKS_MAX = 40

export function validateTweaks(input: unknown): TweakValues {
  const t = record(input, 'tweaks')
  const entries = Object.entries(t)
  if (entries.length > TWEAKS_MAX) throw new Error('too many tweaks')
  for (const [id, value] of entries) {
    if (!TWEAK_ID.test(id)) throw new Error(`tweak id "${id.slice(0, 40)}" is not allowed`)
    const ok = typeof value === 'boolean' || (typeof value === 'number' && Number.isFinite(value)) || (typeof value === 'string' && value.length <= TWEAK_TEXT_MAX)
    if (!ok) throw new Error(`tweak ${id} has an invalid value`)
  }
  return Object.fromEntries(entries) as TweakValues
}
