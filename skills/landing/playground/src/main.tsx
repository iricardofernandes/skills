import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Landing, { tweaks } from './landing'
import { validateTweaks, type TweakValues } from './schema'
import { Studio } from './studio/Studio'

// One app, two views: the studio at "/", and the landing alone at
// "/?preview", which the studio loads in an iframe so media queries see the
// real width.

const defaults = (): TweakValues => Object.fromEntries(tweaks.map((t) => [t.id, t.default]))

function Preview() {
  const [values, setValues] = useState<TweakValues>(defaults)

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== 'landing-tweaks') return
      try {
        setValues({ ...defaults(), ...validateTweaks(e.data.values) })
      } catch (error) {
        console.error(error)
      }
    }
    window.addEventListener('message', onMessage)
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'landing-ready' }, location.origin)
    } else {
      // Opened on its own: show the saved values
      fetch('/__tweaks')
        .then((res) => (res.ok ? res.json() : null))
        .then((saved: unknown) => setValues({ ...defaults(), ...(saved ? validateTweaks(saved) : {}) }))
        .catch((error) => console.error(error))
    }
    return () => window.removeEventListener('message', onMessage)
  }, [])

  return <Landing values={values} />
}

const preview = new URLSearchParams(location.search).has('preview')
createRoot(document.getElementById('root')!).render(
  <StrictMode>{preview ? <Preview /> : <Studio />}</StrictMode>,
)
