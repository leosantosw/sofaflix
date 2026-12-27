import { useCallback, useRef, useState } from 'react'
import { remToPx } from '../lib/layout'

const BOTTOM_GAP_REM = 1.5

export function useLift() {
  const ref = useRef<HTMLDivElement>(null)
  const [lift, setLift] = useState(0)

  const showEnd = useCallback((shown: boolean) => {
    const element = ref.current
    const hidden = element ? element.scrollHeight - element.clientHeight : 0
    setLift(shown && hidden > 0 ? hidden + remToPx(BOTTOM_GAP_REM) : 0)
  }, [])

  return { ref, showEnd, style: { transform: `translate3d(0, ${-lift}px, 0)` } }
}
