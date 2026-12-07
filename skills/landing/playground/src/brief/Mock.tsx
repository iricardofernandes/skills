import type { CSSProperties, ReactNode } from 'react'
import './mock.css'

// Schematic thumbnails for each choice: grey bars for words, a simplified
// window for the product. They show the intent at a glance, not a design.

type Box = { x: number; y: number; w: number; h?: number }
const at = ({ x, y, w, h }: Box): CSSProperties => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: h === undefined ? undefined : `${h}%` })

function Win({ box, rows = 4, sidebar = true, dark = false }: { box: Box; rows?: number; sidebar?: boolean; dark?: boolean }) {
  return (
    <div className="mk-win" data-dark={dark || undefined} style={at(box)}>
      <div className="mk-win__bar"><i /><i /><i /></div>
      <div className="mk-win__body">
        {sidebar && <div className="mk-win__side" />}
        <div className="mk-win__rows">
          {Array.from({ length: rows }, (_, i) => <span key={i} data-on={i === 1 || undefined} style={{ width: `${[70, 82, 58, 66, 74][i % 5]}%` }} />)}
        </div>
      </div>
    </div>
  )
}

const H = ({ box, center }: { box: Box; center?: boolean }) => <b className="mk-h" data-center={center || undefined} style={at(box)} />
const P = ({ box }: { box: Box }) => <i className="mk-p" style={at(box)} />
const Btn = ({ box }: { box: Box }) => <em className="mk-btn" style={at(box)} />

function Frame({ children, tone = 'dark', label }: { children: ReactNode; tone?: 'light' | 'dark' | 'gradient' | 'art' | 'texture' | 'image'; label: string }) {
  // Decorative: the choice's text names it, so the mock stays out of the accessible name
  return <div className="mk" data-tone={tone} aria-hidden="true" data-label={label}>{children}</div>
}

/** The header strip: logo, links where they sit, actions at the right. */
function Nav({ logo, links, actions, floating, pointer }: { logo?: boolean; links?: 'center' | 'left'; actions: number; floating?: boolean; pointer?: boolean }) {
  return (
    <div className="mk-nav" data-floating={floating || undefined}>
      {logo && <span className="mk-nav__logo" />}
      {links && (
        <span className="mk-nav__links" data-at={links}>
          {[12, 15, 11, 14].map((w, i) => <i key={i} data-hover={(pointer && i === 1) || undefined} style={{ width: `${w}px` }} />)}
        </span>
      )}
      <span className="mk-nav__actions">
        {actions > 1 && <i />}
        <em />
      </span>
    </div>
  )
}

/** A faint page under the header, so the header reads as the subject. */
const Ghost = () => (
  <>
    <H box={{ x: 30, y: 46, w: 40, h: 7 }} />
    <P box={{ x: 37, y: 58, w: 26 }} />
  </>
)

/** A page twice the card's height that scrolls in the header's loop, with a scrollbar, so the cause of the header's change is visible. */
function ScrollingPage({ kind, withNav }: { kind: 'condense' | 'hide'; withNav?: boolean }) {
  return (
    <>
      <div className={`mk-page mk-page--${kind}`}>
        {withNav && <Nav logo links="center" actions={1} />}
        <H box={{ x: 30, y: 14, w: 40, h: 4 }} />
        <P box={{ x: 37, y: 21, w: 26 }} />
        <Win box={{ x: 18, y: 28, w: 64, h: 30 }} dark />
        <H box={{ x: 12, y: 66, w: 30, h: 3 }} />
        <P box={{ x: 12, y: 72, w: 40 }} />
        <P box={{ x: 12, y: 76, w: 34 }} />
        <Win box={{ x: 56, y: 64, w: 34, h: 22 }} sidebar={false} rows={3} dark />
      </div>
      <div className="mk-scrollbar"><i className={`mk-scrollbar__thumb mk-scrollbar__thumb--${kind}`} /></div>
    </>
  )
}

/** Two sections after the hero, scrolling past, each moving as the choice says. */
function Sections({ kind }: { kind: 'still' | 'reveal' | 'alive' | 'scroll' }) {
  return (
    <>
      <div className="mk-page mk-page--sections">
        <div className={`mk-sec mk-sec--${kind}`} style={at({ x: 8, y: 6, w: 84, h: 40 })}>
          <H box={{ x: 0, y: 4, w: 40, h: 8 }} />
          <P box={{ x: 0, y: 18, w: 30 }} />
          <div className="mk-sec__art" style={at({ x: 48, y: 0, w: 52, h: 100 })}>
            <Win box={{ x: 0, y: 0, w: 100, h: 100 }} sidebar={false} rows={3} />
          </div>
        </div>
        <div className={`mk-sec mk-sec--${kind} mk-sec--late`} style={at({ x: 8, y: 54, w: 84, h: 40 })}>
          <div className="mk-sec__art" style={at({ x: 0, y: 0, w: 46, h: 100 })}>
            <div className="mk-figure" style={at({ x: 0, y: 0, w: 100, h: 100 })}>
              <svg viewBox="0 0 40 34" aria-hidden="true"><path d="M20 4 36 13 20 22 4 13Z M4 13v8l16 9 16-9v-8 M20 22v8" /></svg>
            </div>
          </div>
          <H box={{ x: 56, y: 30, w: 34, h: 8 }} />
          <P box={{ x: 56, y: 44, w: 28 }} />
        </div>
      </div>
    </>
  )
}

const HERO = (
  <>
    <H box={{ x: 30, y: 14, w: 40, h: 7 }} />
    <P box={{ x: 36, y: 25, w: 28 }} />
    <Btn box={{ x: 43, y: 32, w: 14 }} />
  </>
)

export function Mock({ id, label }: { id: string; label: string }) {
  switch (id) {
    case 'header:minimal':
      return <Frame label={label} tone="dark"><Nav logo actions={1} /><Ghost /></Frame>
    case 'header:center-links':
      return <Frame label={label} tone="dark"><Nav logo links="center" actions={2} /><Ghost /></Frame>
    case 'header:left-links':
      return <Frame label={label} tone="dark"><Nav logo links="left" actions={2} /><Ghost /></Frame>
    case 'header:floating':
      return <Frame label={label} tone="dark"><Nav logo links="center" actions={1} floating /><Ghost /></Frame>
    case 'theme:dark':
      return <Frame label={label}>{HERO}<Win box={{ x: 18, y: 44, w: 64, h: 70 }} /></Frame>
    case 'theme:light':
      return <Frame label={label} tone="light">{HERO}<Win box={{ x: 18, y: 44, w: 64, h: 70 }} /></Frame>
    case 'theme:both':
      return (
        <Frame label={label}>
          {HERO}<Win box={{ x: 18, y: 44, w: 64, h: 70 }} />
          <div className="mk-half" data-tone="light">{HERO}<Win box={{ x: 18, y: 44, w: 64, h: 70 }} /></div>
          <span className="mk-divider" />
        </Frame>
      )
    case 'heroIntro:instant':
      return <Frame label={label}>{HERO}<Win box={{ x: 18, y: 44, w: 64, h: 70 }} /></Frame>
    case 'heroIntro:rise':
      return (
        <Frame label={label}>
          <div className="mk-in mk-in--rise" style={{ '--d': 0 } as CSSProperties}><H box={{ x: 30, y: 14, w: 40, h: 7 }} /></div>
          <div className="mk-in mk-in--rise" style={{ '--d': 1 } as CSSProperties}><P box={{ x: 36, y: 25, w: 28 }} /></div>
          <div className="mk-in mk-in--rise" style={{ '--d': 2 } as CSSProperties}><Btn box={{ x: 43, y: 32, w: 14 }} /></div>
          <div className="mk-in mk-in--rise" style={{ '--d': 3 } as CSSProperties}><Win box={{ x: 18, y: 44, w: 64, h: 70 }} /></div>
        </Frame>
      )
    case 'heroIntro:build':
      return (
        <Frame label={label}>
          {HERO}
          <div className="mk-in mk-in--build" style={{ '--d': 0 } as CSSProperties}><div className="mk-shell" style={at({ x: 18, y: 44, w: 64, h: 70 })} /></div>
          <div className="mk-in mk-in--build" style={{ '--d': 1 } as CSSProperties}><div className="mk-shell mk-shell--side" style={at({ x: 18, y: 44, w: 17, h: 70 })} /></div>
          {[0, 1, 2, 3].map((r) => (
            <div key={r} className="mk-in mk-in--build" style={{ '--d': 2 + r * 0.5 } as CSSProperties}>
              <i className="mk-row" data-on={r === 1 || undefined} style={at({ x: 39, y: 52 + r * 9, w: [34, 38, 28, 32][r]! })} />
            </div>
          ))}
        </Frame>
      )
    case 'heroIntro:words':
      return (
        <Frame label={label}>
          <div className="mk-in mk-in--wipe" style={{ '--d': 0 } as CSSProperties}><H box={{ x: 22, y: 12, w: 56, h: 7 }} /></div>
          <div className="mk-in mk-in--wipe" style={{ '--d': 1 } as CSSProperties}><H box={{ x: 30, y: 21, w: 40, h: 7 }} /></div>
          <div className="mk-in mk-in--rise" style={{ '--d': 2.5 } as CSSProperties}><Btn box={{ x: 43, y: 33, w: 14 }} /></div>
          <div className="mk-in mk-in--rise" style={{ '--d': 3 } as CSSProperties}><Win box={{ x: 18, y: 44, w: 64, h: 70 }} /></div>
        </Frame>
      )
    case 'sectionMotion:still':
      return <Frame label={label}><Sections kind="still" /></Frame>
    case 'sectionMotion:reveal':
      return <Frame label={label}><Sections kind="reveal" /></Frame>
    case 'sectionMotion:alive':
      return <Frame label={label}><Sections kind="alive" /></Frame>
    case 'sectionMotion:scroll':
      return <Frame label={label}><Sections kind="scroll" /></Frame>
    case 'headerMenu:links':
      return <Frame label={label} tone="dark"><Nav logo links="center" actions={1} pointer /><Ghost /></Frame>
    case 'headerMenu:dropdown':
      return (
        <Frame label={label} tone="dark">
          <Nav logo links="center" actions={1} pointer />
          <Ghost />
          <div className="mk-menu mk-menu--drop"><span className="mk-menu__a"><i /><i /><i /></span></div>
        </Frame>
      )
    case 'headerMenu:morph':
      return (
        <Frame label={label} tone="dark">
          <Nav logo links="center" actions={1} />
          <Ghost />
          <div className="mk-menu"><span className="mk-menu__a"><i /><i /><i /></span><span className="mk-menu__b"><i /><i /></span></div>
        </Frame>
      )
    case 'headerScroll:static':
      return <Frame label={label} tone="dark"><ScrollingPage kind="condense" withNav /></Frame>
    case 'headerScroll:sticky':
      return <Frame label={label} tone="dark"><ScrollingPage kind="condense" /><div className="mk-move mk-move--sticky"><Nav logo links="center" actions={1} /></div></Frame>
    case 'headerScroll:condense':
      return <Frame label={label} tone="dark"><ScrollingPage kind="condense" /><div className="mk-move mk-move--condense"><Nav logo links="center" actions={1} /></div></Frame>
    case 'headerScroll:hide':
      return <Frame label={label} tone="dark"><ScrollingPage kind="hide" /><div className="mk-move mk-move--hide"><Nav logo links="center" actions={1} /></div></Frame>
    case 'title:centered':
      return <Frame label={label}>{HERO}<Win box={{ x: 18, y: 44, w: 64, h: 70 }} /></Frame>
    case 'title:split':
      return (
        <Frame label={label}>
          <H box={{ x: 7, y: 30, w: 34, h: 7 }} />
          <H box={{ x: 7, y: 39, w: 26, h: 7 }} />
          <P box={{ x: 7, y: 51, w: 30 }} />
          <Btn box={{ x: 7, y: 59, w: 14 }} />
          <Win box={{ x: 50, y: 18, w: 60, h: 70 }} />
        </Frame>
      )
    case 'title:aside':
      return (
        <Frame label={label}>
          <H box={{ x: 7, y: 12, w: 46, h: 8 }} />
          <H box={{ x: 7, y: 22, w: 36, h: 8 }} />
          <Btn box={{ x: 7, y: 35, w: 11 }} />
          <em className="mk-btn mk-btn--ghost" style={at({ x: 20, y: 35, w: 11 })} />
          <P box={{ x: 62, y: 13, w: 30 }} />
          <P box={{ x: 62, y: 18, w: 26 }} />
          <Win box={{ x: 7, y: 50, w: 86, h: 60 }} />
        </Frame>
      )
    case 'title:giant':
      return (
        <Frame label={label}>
          <H box={{ x: 8, y: 12, w: 84, h: 15 }} />
          <H box={{ x: 8, y: 30, w: 60, h: 15 }} />
          <Win box={{ x: 30, y: 58, w: 62, h: 60 }} />
        </Frame>
      )
    case 'title:overlay':
      return (
        <Frame label={label}>
          <Win box={{ x: 6, y: 8, w: 88, h: 100 }} />
          <div className="mk-scrim" />
          <H box={{ x: 25, y: 36, w: 50, h: 8 }} center />
          <P box={{ x: 33, y: 48, w: 34 }} />
        </Frame>
      )
    case 'showcase:story':
      return (
        <Frame label={label}>
          <Win box={{ x: 12, y: 14, w: 76, h: 86 }} />
          <div className="mk-cursor" style={{ left: '58%', top: '46%' }} />
          <div className="mk-trail" style={{ left: '40%', top: '62%', width: '20%' }} />
        </Frame>
      )
    case 'showcase:screenshot':
      return <Frame label={label}><Win box={{ x: 12, y: 14, w: 76, h: 86 }} rows={5} /></Frame>
    case 'showcase:interactive':
      return (
        <Frame label={label}>
          <Win box={{ x: 12, y: 14, w: 76, h: 86 }} />
          <div className="mk-hand" style={{ left: '52%', top: '40%' }} />
          <div className="mk-ripple" style={{ left: '49%', top: '37%' }} />
        </Frame>
      )
    case 'showcase:composition':
      return (
        <Frame label={label}>
          <Win box={{ x: 30, y: 12, w: 66, h: 90 }} />
          <div className="mk-card" style={at({ x: 10, y: 40, w: 34, h: 46 })}>
            <b /><i /><i /><span />
          </div>
        </Frame>
      )
    case 'showcase:none':
      return <Frame label={label}><H box={{ x: 20, y: 34, w: 60, h: 10 }} /><P box={{ x: 32, y: 50, w: 36 }} /><Btn box={{ x: 43, y: 58, w: 14 }} /></Frame>
    case 'ground:solid':
      return <Frame label={label} tone="dark">{HERO}<Win box={{ x: 22, y: 48, w: 56, h: 60 }} dark /></Frame>
    case 'ground:gradient':
      return <Frame label={label} tone="gradient">{HERO}<Win box={{ x: 22, y: 48, w: 56, h: 60 }} dark /></Frame>
    case 'ground:art':
      return <Frame label={label} tone="art">{HERO}<Win box={{ x: 22, y: 48, w: 56, h: 60 }} dark /></Frame>
    case 'ground:texture':
      return <Frame label={label} tone="texture">{HERO}<Win box={{ x: 22, y: 48, w: 56, h: 60 }} dark /></Frame>
    case 'ground:image':
      return <Frame label={label} tone="image">{HERO}<Win box={{ x: 22, y: 48, w: 56, h: 60 }} dark /></Frame>
    case 'after:features':
      return (
        <Frame label={label} tone="dark">
          <H box={{ x: 7, y: 9, w: 30, h: 7 }} />
          <H box={{ x: 7, y: 18, w: 22, h: 7 }} />
          <P box={{ x: 56, y: 10, w: 36 }} />
          <P box={{ x: 56, y: 17, w: 30 }} />
          <Win box={{ x: 30, y: 38, w: 66, h: 70 }} sidebar={false} dark />
          <div className="mk-card" data-dark style={at({ x: 8, y: 34, w: 34, h: 58 })}><b /><i /><i /><i /><span /></div>
        </Frame>
      )
    case 'after:pricing':
      return (
        <Frame label={label}>
          <H box={{ x: 36, y: 10, w: 28, h: 6 }} />
          {[11, 38, 65].map((x, i) => (
            <div key={x} className="mk-plan" data-on={i === 1 || undefined} style={at({ x, y: 26, w: 24, h: 62 })}>
              <i /><b /><i /><i /><span />
            </div>
          ))}
        </Frame>
      )
    case 'after:figures':
      return (
        <Frame label={label}>
          {[8, 38, 68].map((x) => (
            <div key={x} className="mk-figure" style={at({ x, y: 16, w: 24, h: 50 })}>
              <svg viewBox="0 0 40 34" aria-hidden="true"><path d="M20 4 36 13 20 22 4 13Z M4 13v8l16 9 16-9v-8 M20 22v8" /></svg>
            </div>
          ))}
          {[8, 38, 68].map((x) => <P key={`p${x}`} box={{ x, y: 74, w: 20 }} />)}
        </Frame>
      )
    case 'after:bento':
      return (
        <Frame label={label}>
          <div className="mk-tile" style={at({ x: 6, y: 8, w: 56, h: 48 })}><Win box={{ x: 12, y: 18, w: 96, h: 100 }} sidebar={false} rows={3} /></div>
          <div className="mk-tile mk-tile--stat" style={at({ x: 66, y: 8, w: 28, h: 48 })}><b>48</b></div>
          <div className="mk-tile" style={at({ x: 6, y: 60, w: 28, h: 32 })} />
          <div className="mk-tile mk-tile--dots" style={at({ x: 38, y: 60, w: 56, h: 32 })} />
        </Frame>
      )
    case 'after:steps':
      return (
        <Frame label={label}>
          {[12, 40, 68].map((x, i) => (
            <div key={x} className="mk-step" style={at({ x, y: 38, w: 22 })}><small>0{i + 1}</small><b /></div>
          ))}
          <P box={{ x: 38, y: 62, w: 24 }} />
        </Frame>
      )
    case 'after:collection':
      return (
        <Frame label={label}>
          {[4, 27, 50, 73].map((x, i) => (
            <div key={x} className="mk-badge" style={{ ...at({ x, y: 22, w: 21, h: 58 }), transform: `rotate(${[-3, 2, -1.5, 2.5][i]}deg)` }}>
              <span style={{ background: ['#FDE3DA', '#FCE1EE', '#DCEBFB', '#E4F2D9'][i] }} /><b /><i />
            </div>
          ))}
        </Frame>
      )
    case 'after:logos':
      return (
        <Frame label={label}>
          <P box={{ x: 36, y: 26, w: 28 }} />
          {[10, 28, 46, 64, 82].map((x) => <span key={x} className="mk-logo" style={at({ x: x - 4, y: 48, w: 16, h: 9 })} />)}
        </Frame>
      )
    case 'after:statement':
      return <Frame label={label}><H box={{ x: 16, y: 30, w: 68, h: 12 }} /><H box={{ x: 26, y: 46, w: 48, h: 12 }} /><P box={{ x: 36, y: 66, w: 28 }} /></Frame>
    case 'after:closing':
      return (
        <Frame label={label} tone="art">
          <H box={{ x: 28, y: 36, w: 44, h: 9 }} />
          <P box={{ x: 36, y: 50, w: 28 }} />
          <Btn box={{ x: 42, y: 58, w: 16 }} />
        </Frame>
      )
    case 'energy:calm':
      return (
        <Frame label={label} tone="dark">
          <div className="mk-type mk-type--calm"><b>Quiet power.</b><i /><i /></div>
        </Frame>
      )
    case 'energy:expressive':
      return (
        <Frame label={label}>
          <div className="mk-type mk-type--loud"><b>MAKE IT LOUD</b><span /></div>
        </Frame>
      )
    case 'energy:editorial':
      return (
        <Frame label={label}>
          <div className="mk-type mk-type--serif"><hr /><b>A considered tool.</b><hr /><i /><i /></div>
        </Frame>
      )
    default:
      return <Frame label={label}><P box={{ x: 30, y: 46, w: 40 }} /></Frame>
  }
}
