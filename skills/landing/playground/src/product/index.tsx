import type { Product } from './types'

// Placeholder product so the template runs on its own. The agent replaces
// this file with the real product: its copy, tokens, assets and demo.

export const PRODUCT: Product = {
  name: 'Example',
  nav: { label: 'Get started', href: '#cta' },
  headline: <>The one idea <br />your product owns.</>,
  sub: 'One line on what it does, for whom.',
  actions: { primary: 'Get started', secondary: 'See how it works' },
  tokens: {
    accent: '#3B82F6',
    font: 'ui-sans-serif, system-ui, sans-serif',
    dark: { bg: '#111111', text: '#EDEDED', muted: '#A1A1A1', line: '#EDEDED1F', raised: '#1A1A1A' },
    light: { bg: '#FAFAFA', text: '#171717', muted: '#666666', line: '#1717171A', raised: '#FFFFFF' },
  },
  steps: { items: ['Connect.', 'Configure.', 'Ship.'], note: 'Three verbs, the whole story.' },
  statement: { title: <>One claim <br />worth a section.</>, sub: 'And one line to back it up.' },
  closing: { title: 'Start in a minute.', sub: 'One line on the first step.' },
  footnote: 'Platforms or legal line',
}
