import { useEffect, useState } from 'react'

const RADIUS = 27
const LENGTH = 2 * Math.PI * RADIUS

interface Props {
  durationMs: number
  onDone: () => void
}

export function CountdownRing({ durationMs, onDone }: Props) {
  const [left, setLeft] = useState(Math.round(durationMs / 1000))

  useEffect(() => {
    const timer = window.setInterval(() => setLeft((value) => Math.max(1, value - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <span className="relative flex h-12 w-12 items-center justify-center">
      <svg viewBox="0 0 60 60" fill="none" strokeWidth={5} className="absolute inset-0 -rotate-90">
        <circle cx="30" cy="30" r={RADIUS} className="stroke-white/20" />
        <circle
          cx="30"
          cy="30"
          r={RADIUS}
          strokeLinecap="round"
          strokeDasharray={LENGTH}
          onAnimationEnd={onDone}
          style={{ animationDuration: `${durationMs}ms`, strokeDashoffset: LENGTH }}
          className="animate-ring stroke-brand"
        />
      </svg>
      <span className="text-xl font-bold tabular-nums">{left}</span>
    </span>
  )
}
