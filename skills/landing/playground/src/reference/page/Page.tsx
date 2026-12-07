import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import type { Config, SectionId } from '../config'
import { PRODUCT } from '../../product'
import { Background } from './Background'
import './page.css'

// The landing page, drawn entirely from PRODUCT (the product's content) and
// Config (the person's choices). Every visual decision lives in the config.

export function Page({ config }: { config: Config }) {
  const t = config.theme === 'light' ? PRODUCT.tokens.light : PRODUCT.tokens.dark
  const style = {
    '--bg': t.bg,
    '--text': t.text,
    '--muted': t.muted,
    '--line': t.line,
    '--raised': t.raised,
    '--accent': PRODUCT.tokens.accent,
    '--font': PRODUCT.tokens.font,
  } as CSSProperties

  return (
    <main className="lp" data-theme={config.theme} data-dividers={config.dividers} style={style}>
      <Hero config={config} />
      {config.sections.map((id) => <Section key={id} id={id} config={config} />)}
      <footer className="lp-foot lp-wrap">
        <span>{PRODUCT.name}</span>
        {PRODUCT.footnote && <span>{PRODUCT.footnote}</span>}
      </footer>
    </main>
  )
}

function useArt(config: Config) {
  const t = config.theme === 'light' ? PRODUCT.tokens.light : PRODUCT.tokens.dark
  const { kind, tone, speed } = config.hero.background
  return { kind, speed, ground: t.bg, ink: tone === 'accent' ? PRODUCT.tokens.accent : t.text }
}

function Actions({ quiet }: { quiet?: boolean }) {
  return (
    <div className="lp-actions">
      <a className="lp-button" href="#cta">{PRODUCT.actions.primary}</a>
      {!quiet && PRODUCT.actions.secondary && <a className="lp-link" href="#cta">{PRODUCT.actions.secondary}</a>}
    </div>
  )
}

function Hero({ config }: { config: Config }) {
  const { layout, product } = config.hero
  const art = useArt(config)
  const Demo = PRODUCT.Demo
  const showProduct = Boolean((product === 'demo' && Demo) || (product === 'shot' && PRODUCT.shot))
  const origin = useProductOrigin(layout, showProduct)

  return (
    <section ref={origin.ref} className="lp-hero" data-layout={layout} data-product={showProduct ? product : 'none'}>
      <Background {...art} origin={origin.value} />
      <header className="lp-nav lp-wrap">
        <span className="lp-logo">{PRODUCT.logo}{PRODUCT.name}</span>
        {PRODUCT.nav && <a className="lp-link" href={PRODUCT.nav.href}>{PRODUCT.nav.label}</a>}
      </header>
      <div className="lp-hero__body">
        <div className="lp-hero__copy">
          <h1>{PRODUCT.headline}</h1>
          {layout !== 'giant' && <p>{PRODUCT.sub}</p>}
          <Actions />
        </div>
        {showProduct && (
          <div className="lp-hero__product" data-ss-fill={product === 'demo' && layout !== 'split' ? '' : undefined}>
            {product === 'demo' && Demo ? <Demo /> : <img src={PRODUCT.shot} alt={`${PRODUCT.name} app`} />}
          </div>
        )}
      </div>
    </section>
  )
}

/**
 * Where the background art radiates from, as fractions of the hero: just below
 * the product's top edge, so the art frames the copy instead of crossing it.
 */
function useProductOrigin(layout: Config['hero']['layout'], hasProduct: boolean) {
  const ref = useRef<HTMLElement>(null)
  const fallback: [number, number] = layout === 'split' ? [0.74, 0.5] : [0.5, 0.62]
  const [value, setValue] = useState<[number, number]>(fallback)

  useLayoutEffect(() => {
    const hero = ref.current
    const product = hero?.querySelector<HTMLElement>('.lp-hero__product')
    if (!hero || !product || !hasProduct || layout === 'split') {
      setValue(fallback)
      return
    }
    const measure = () => {
      const y = (product.offsetTop + 48) / hero.offsetHeight
      setValue([0.5, Math.round(Math.min(0.9, y) * 100) / 100])
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(hero)
    return () => ro.disconnect()
  }, [layout, hasProduct]) // eslint-disable-line react-hooks/exhaustive-deps

  return { ref, value }
}

function Section({ id, config }: { id: SectionId; config: Config }) {
  if (id === 'collection' && PRODUCT.collection) {
    const c = PRODUCT.collection
    return (
      <section className="lp-section lp-collection" aria-labelledby="lp-collection">
        <div className="lp-head lp-wrap">
          <h2 id="lp-collection">{c.title}</h2>
          <p>{c.sub}</p>
        </div>
        <ul className="lp-cards">
          {c.items.map((item, i) => (
            <li key={item.name} className="lp-card" style={{ '--item': item.color, '--tilt': `${(i % 2 ? 1.5 : -1.5) * (i % 3 ? 1 : 0.6)}deg` } as CSSProperties}>
              <span className="lp-card__slot" />
              <span className="lp-card__photo">
                {item.image ? <img src={item.image} alt="" width={88} height={88} /> : <span className="lp-card__initial">{item.name[0]}</span>}
              </span>
              <span className="lp-card__name">{item.name}</span>
              <span className="lp-card__role">{item.role}</span>
            </li>
          ))}
        </ul>
      </section>
    )
  }

  if (id === 'steps' && PRODUCT.steps) {
    const s = PRODUCT.steps
    return (
      <section className="lp-section lp-steps lp-wrap" aria-label="How it works">
        <ol>
          {s.items.map((item, i) => (
            <li key={item}><span className="lp-steps__n">{String(i + 1).padStart(2, '0')}</span>{item}</li>
          ))}
        </ol>
        {s.note && <p>{s.note}</p>}
      </section>
    )
  }

  if (id === 'statement' && PRODUCT.statement) {
    return (
      <section className="lp-section lp-statement lp-wrap">
        <h2>{PRODUCT.statement.title}</h2>
        <p>{PRODUCT.statement.sub}</p>
      </section>
    )
  }

  if (id === 'closing') return <Closing config={config} />
  return null
}

function Closing({ config }: { config: Config }) {
  const art = useArt(config)
  return (
    <section className="lp-section lp-closing" id="cta">
      {config.closingEcho && <Background {...art} origin={[0.5, 0.5]} calmTop={false} />}
      <h2>{PRODUCT.closing.title}</h2>
      <p>{PRODUCT.closing.sub}</p>
      <Actions quiet />
    </section>
  )
}
