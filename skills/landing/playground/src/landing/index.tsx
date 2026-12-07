import type { LandingProps, Tweak } from './types'

// The landing the agent builds from the brief. Placeholder until then.
// The agent replaces this file: the page made for this product, plus the
// controls (`tweaks`) for what it created, which the studio shows beside it.

export const tweaks: Tweak[] = []

export default function Landing(_props: LandingProps) {
  return (
    <main style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', margin: 0, background: '#F6F5F2', color: '#67645E', font: '15px/1.5 ui-sans-serif, system-ui, sans-serif', textAlign: 'center', padding: 24 }}>
      <p>The landing appears here once the agent builds it from your brief.</p>
    </main>
  )
}
