import { useEffect, useRef, useState } from 'react'

export type SaveState = 'loading' | 'load-error' | 'saved' | 'saving' | 'error'

/**
 * A value kept in one of the dev server's stores (/__brief, /__tweaks).
 * Saving starts only once the stored value is in, so a failed read never
 * overwrites the file with defaults.
 */
export function useStored<T>(path: string, initial: T, read: (saved: unknown) => T) {
  const [value, setValue] = useState<T>(initial)
  const [state, setState] = useState<SaveState>('loading')
  const canSave = useRef(false)
  const skipSave = useRef(true)

  useEffect(() => {
    fetch(path)
      .then((res) => {
        if (!res.ok) throw new Error(`GET ${path} ${res.status}`)
        return res.json()
      })
      .then((saved: unknown) => {
        skipSave.current = true
        canSave.current = true
        setValue(read(saved))
        setState('saved')
      })
      .catch((error: Error) => {
        console.error(error)
        setState('load-error')
      })
  }, [path]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!canSave.current) return
    if (skipSave.current) {
      skipSave.current = false
      return
    }
    setState('saving')
    const id = setTimeout(() => {
      fetch(path, { method: 'PUT', body: JSON.stringify(value) })
        .then(async (res) => {
          if (!res.ok) console.error(await res.text())
          setState(res.ok ? 'saved' : 'error')
        })
        .catch((error) => {
          console.error(error)
          setState('error')
        })
    }, 400)
    return () => clearTimeout(id)
  }, [value, path])

  return [value, setValue, state] as const
}

export const SAVE_LABEL: Record<SaveState, string> = {
  loading: 'Loading…',
  'load-error': 'Couldn’t read the saved file; fix or delete it, then reload',
  saved: 'Saved',
  saving: 'Saving…',
  error: 'Not saved, see the console',
}
