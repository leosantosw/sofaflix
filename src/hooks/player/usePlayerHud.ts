import { useCallback, useEffect, useRef, useState } from 'react'

const HIDE_MS = 4000

export function usePlayerHud(playing: boolean) {
  const [shown, setShown] = useState(true)
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback(() => {
    setShown(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setShown(false), HIDE_MS)
  }, [])

  useEffect(() => {
    timer.current = window.setTimeout(() => setShown(false), HIDE_MS)
    return () => window.clearTimeout(timer.current)
  }, [])

  return { visible: shown || !playing, show }
}
