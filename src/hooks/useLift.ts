import { useCallback, useRef, useState } from 'react'
import { remToPx } from '../lib/layout'

const BOTTOM_GAP_REM = 1.5

export type Reveal = (section: HTMLElement, shown: boolean) => void

export function useLift() {
  const ref = useRef<HTMLDivElement>(null)
  const section = useRef<HTMLElement | null>(null)
  const [lift, setLift] = useState(0)

  const reveal = useCallback<Reveal>((element, shown) => {
    if (!shown) {
      if (section.current !== element) return
      section.current = null
      return setLift(0)
    }
    section.current = element
    const visible = ref.current?.clientHeight ?? 0
    setLift(Math.max(0, element.offsetTop + element.offsetHeight + remToPx(BOTTOM_GAP_REM) - visible))
  }, [])

  return { ref, reveal, style: { transform: `translate3d(0, ${-lift}px, 0)` } }
}
