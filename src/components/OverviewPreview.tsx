import { useEffect, useRef, useState } from 'react'
import { observeOverflow, overviewStyle } from '../lib/layout'

export function OverviewPreview({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  const [overflowing, setOverflowing] = useState(false)

  useEffect(() => {
    if (ref.current) return observeOverflow(ref.current, setOverflowing)
  }, [])

  return (
    <p ref={ref} style={overviewStyle(overflowing)} className="mt-6 max-w-5xl overflow-hidden text-[1.7rem] leading-relaxed text-zinc-300">
      {text}
    </p>
  )
}
