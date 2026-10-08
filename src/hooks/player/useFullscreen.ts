import { useCallback, useEffect, useState, type RefObject } from 'react'

const warn = (error: unknown) => console.warn('Não foi possível mudar a tela cheia:', error)

const HOTKEY = 'f'

export function useFullscreen(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  const [active, setActive] = useState(() => document.fullscreenElement !== null)

  const toggle = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(warn)
    else ref.current?.requestFullscreen().catch(warn)
  }, [ref])

  useEffect(() => {
    if (!enabled) return
    const sync = () => setActive(document.fullscreenElement !== null)
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === HOTKEY && !event.ctrlKey && !event.metaKey && !event.altKey) toggle()
    }
    document.addEventListener('fullscreenchange', sync)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('fullscreenchange', sync)
      window.removeEventListener('keydown', onKey)
      if (document.fullscreenElement) document.exitFullscreen().catch(warn)
    }
  }, [enabled, toggle])

  return { active, toggle }
}
