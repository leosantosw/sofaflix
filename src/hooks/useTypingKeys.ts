import { useEffect, useLayoutEffect, useRef } from 'react'

const TYPABLE = /^[\p{L}\p{N} ]$/u

export function useTypingKeys(onChar: (char: string) => void, onErase: () => void) {
  const latest = useRef({ onChar, onErase })
  useLayoutEffect(() => {
    latest.current = { onChar, onErase }
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return
      if (event.key === 'Delete') {
        event.preventDefault()
        latest.current.onErase()
      } else if (TYPABLE.test(event.key)) {
        event.preventDefault()
        latest.current.onChar(event.key.toLowerCase())
      }
    }
    window.addEventListener('keydown', listener)
    return () => window.removeEventListener('keydown', listener)
  }, [])
}
