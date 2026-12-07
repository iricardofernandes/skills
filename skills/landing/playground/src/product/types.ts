import type { ComponentType, ReactNode } from 'react'

/** One theme's surfaces and inks, taken from the product's own tokens. */
export type Tokens = {
  bg: string
  text: string
  muted: string
  line: string
  /** A step lighter (dark) or darker (light) than bg, for a shifted section. */
  raised: string
}

export type CollectionItem = {
  name: string
  role: string
  /** An image the product owns (avatar, icon, photo). Without one, the initial is shown. */
  image?: string
  /** The item's own colour, used as a soft tint behind the image. */
  color: string
}

/**
 * Everything the page shows about the product. The agent fills this file
 * from the project (DESIGN.md, tokens, assets, copy); the person never edits it.
 * A section whose content is missing is not offered in the builder.
 */
export type Product = {
  name: string
  logo?: ReactNode
  nav?: { label: string; href: string }
  headline: ReactNode
  sub: string
  actions: { primary: string; secondary?: string }
  tokens: { accent: string; font: string; dark: Tokens; light: Tokens }
  /** An animated product demo (a demo-kit Stage). Enables the "Animated" product option. */
  Demo?: ComponentType
  /** A product screenshot URL. Enables the "Screenshot" product option. */
  shot?: string
  collection?: { title: string; sub: string; items: CollectionItem[] }
  steps?: { items: string[]; note?: string }
  statement?: { title: ReactNode; sub: string }
  closing: { title: string; sub: string }
  footnote?: string
}
