import type { Product } from '../product/types'

import type {
  BackgroundKind, BackgroundSpeed, BackgroundTone, Config, Dividers, HeroLayout, ProductKind, SectionId, Theme,
} from '../schema'
import { BACKGROUND, DIVIDER, LAYOUT, PRODUCT_KIND, SPEED, THEME, TONE } from '../schema'

export type {
  BackgroundKind, BackgroundSpeed, BackgroundTone, Config, Dividers, HeroLayout, ProductKind, SectionId, Theme,
} from '../schema'

export type Option<T extends string> = { value: T; label: string; hint: string }

export const THEMES: Option<Theme>[] = [
  { value: 'dark', label: 'Dark', hint: 'A dark stage; product and art carry the colour.' },
  { value: 'light', label: 'Light', hint: 'The product’s light ground.' },
]

export const LAYOUTS: Option<HeroLayout>[] = [
  { value: 'centered', label: 'Centered', hint: 'Short copy centred, the product large below it.' },
  { value: 'split', label: 'Split', hint: 'Copy on the left, the product bleeding off the right.' },
  { value: 'giant', label: 'Giant title', hint: 'Only the headline at display size, then the product.' },
]

export const BACKGROUNDS: Option<BackgroundKind>[] = [
  { value: 'solid', label: 'Solid', hint: 'The page ground, nothing else.' },
  { value: 'gradient', label: 'Gradient', hint: 'A soft light from the top that fades before the product.' },
  { value: 'grain', label: 'Grain', hint: 'A still, fine grain over the ground.' },
  { value: 'signal', label: 'Rings', hint: 'Rings travelling out from behind the product.' },
  { value: 'dots', label: 'Dot field', hint: 'A dot grid that swells in waves.' },
  { value: 'stripes', label: 'Bands', hint: 'Diagonal bands drifting across, stippled.' },
]

export const TONES: Option<BackgroundTone>[] = [
  { value: 'accent', label: 'Accent', hint: 'In the product’s accent colour.' },
  { value: 'mono', label: 'Mono', hint: 'In the page’s ink, quieter.' },
]

export const SPEEDS: Option<BackgroundSpeed>[] = [
  { value: 'still', label: 'Still', hint: 'One frame, no motion.' },
  { value: 'calm', label: 'Calm', hint: 'Slow, barely noticed.' },
  { value: 'lively', label: 'Lively', hint: 'Clearly moving.' },
]

export const PRODUCTS: Option<ProductKind>[] = [
  { value: 'demo', label: 'Animated', hint: 'The product doing its main job, on a loop.' },
  { value: 'shot', label: 'Screenshot', hint: 'A still of the product, framed.' },
  { value: 'none', label: 'None', hint: 'Copy and background only.' },
]

export const DIVIDERS: Option<Dividers>[] = [
  { value: 'hairline', label: 'Hairlines', hint: 'A fine rule between sections.' },
  { value: 'none', label: 'None', hint: 'Space alone separates sections.' },
  { value: 'shift', label: 'Ground shift', hint: 'Sections alternate between two grounds.' },
]

export const SECTIONS: { id: SectionId; label: string }[] = [
  { id: 'collection', label: 'Collection' },
  { id: 'steps', label: 'Steps in one line' },
  { id: 'statement', label: 'Statement' },
  { id: 'closing', label: 'Closing' },
]

/** Sections the product has content for. Closing is always available. */
export function availableSections(product: Product): SectionId[] {
  return SECTIONS.map((s) => s.id).filter((id) => id === 'closing' || Boolean(product[id]))
}

export function defaultConfig(product: Product): Config {
  return {
    version: 1,
    theme: 'dark',
    hero: {
      layout: 'centered',
      background: { kind: 'signal', tone: 'accent', speed: 'calm' },
      product: product.Demo ? 'demo' : product.shot ? 'shot' : 'none',
    },
    dividers: 'hairline',
    sections: availableSections(product),
    closingEcho: true,
  }
}

/** Keeps a saved config usable after the catalog or the product changes: each unknown value falls back on its own. */
export function sanitize(saved: unknown, product: Product): Config {
  const base = defaultConfig(product)
  if (!saved || typeof saved !== 'object' || (saved as { version?: unknown }).version !== 1) return base
  const s = saved as Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
  const hero = s.hero && typeof s.hero === 'object' ? s.hero : {}
  const bg = hero.background && typeof hero.background === 'object' ? hero.background : {}
  const one = <T extends string>(allowed: readonly T[], value: unknown, fallback: T): T =>
    typeof value === 'string' && (allowed as readonly string[]).includes(value) ? (value as T) : fallback
  const available = availableSections(product)
  const productKind = one(PRODUCT_KIND, hero.product, base.hero.product)
  const productOk = (productKind !== 'demo' || product.Demo) && (productKind !== 'shot' || product.shot)

  return {
    version: 1,
    theme: one(THEME, s.theme, base.theme),
    hero: {
      layout: one(LAYOUT, hero.layout, base.hero.layout),
      background: {
        kind: one(BACKGROUND, bg.kind, base.hero.background.kind),
        tone: one(TONE, bg.tone, base.hero.background.tone),
        speed: one(SPEED, bg.speed, base.hero.background.speed),
      },
      product: productOk ? productKind : base.hero.product,
    },
    dividers: one(DIVIDER, s.dividers, base.dividers),
    sections: Array.isArray(s.sections)
      ? [...new Set(s.sections)].filter((id): id is SectionId => typeof id === 'string' && (available as string[]).includes(id))
      : base.sections,
    closingEcho: typeof s.closingEcho === 'boolean' ? s.closingEcho : base.closingEcho,
  }
}
