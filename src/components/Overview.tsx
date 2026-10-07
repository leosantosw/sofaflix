import { useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect, useState } from 'react'

const VISIBLE_LINES = 5
const LINE_HEIGHT_REM = 1.7 * 1.625
const FADE_MASK = 'linear-gradient(to bottom, black calc(100% - 3rem), transparent)'

function scrollOverview(element: HTMLElement, direction: string) {
  const step = element.clientHeight / 2
  const bottom = element.scrollHeight - element.clientHeight
  const atTop = element.scrollTop <= 0
  const atBottom = element.scrollTop >= bottom - 1

  if (direction === 'up' && !atTop) {
    element.scrollTo({ top: Math.max(element.scrollTop - step, 0), behavior: 'smooth' })
    return false
  }
  if (direction === 'down' && !atBottom) {
    element.scrollTo({ top: Math.min(element.scrollTop + step, bottom), behavior: 'smooth' })
    return false
  }
  return direction !== 'up'
}

export function Overview({ text }: { text: string }) {
  const [overflowing, setOverflowing] = useState(false)
  const [atBottom, setAtBottom] = useState(false)
  const { ref, focused } = useFocusable<object, HTMLParagraphElement>({
    focusable: overflowing,
    onArrowPress: (direction: string): boolean => (ref.current ? scrollOverview(ref.current, direction) : true),
  })

  useEffect(() => {
    const element: HTMLParagraphElement | null = ref.current
    if (!element) return
    const observer = new ResizeObserver(() => setOverflowing(element.scrollHeight > element.clientHeight + 1))
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  const updateAtBottom = () => {
    const element = ref.current
    if (element) setAtBottom(element.scrollTop >= element.scrollHeight - element.clientHeight - 1)
  }

  const mask = overflowing && !atBottom ? FADE_MASK : 'none'

  return (
    <p
      ref={ref}
      onScroll={updateAtBottom}
      style={{ maxHeight: `${LINE_HEIGHT_REM * VISIBLE_LINES}rem`, WebkitMaskImage: mask, maskImage: mask }}
      className={`no-scrollbar mt-6 overflow-y-auto text-[1.7rem] leading-relaxed transition-colors duration-150 ${
        focused ? 'text-zinc-100' : 'text-zinc-300'
      }`}
    >
      {text}
    </p>
  )
}
