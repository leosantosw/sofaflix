import { useEffect, useLayoutEffect, useRef } from 'react'
import { KEY, isKey } from './keys'

const handlers: Array<() => void> = []

export function useBackHandler(handler: () => void, enabled = true) {
  const latest = useRef(handler)
  useLayoutEffect(() => {
    latest.current = handler
  })

  useEffect(() => {
    if (!enabled) return
    const run = () => latest.current()
    handlers.push(run)
    return () => {
      handlers.splice(handlers.indexOf(run), 1)
    }
  }, [enabled])
}

export const goBack = () => handlers[handlers.length - 1]?.()

export function listenForBack() {
  window.addEventListener('keydown', (event) => {
    if (!isKey(event, KEY.back)) return
    event.preventDefault()
    goBack()
  })
}
