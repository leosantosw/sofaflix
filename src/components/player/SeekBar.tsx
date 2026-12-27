import { useState, type PointerEvent } from 'react'
import { clock } from '../../lib/format'

interface Props {
  current: number
  duration: number
  buffered: number
  active: boolean
  onSeek?: (seconds: number) => void
}

const ratio = (value: number, total: number) => (total > 0 ? Math.min(1, Math.max(0, value / total)) : 0)

const pointerRatio = (event: PointerEvent<HTMLElement>) => {
  const { left, width } = event.currentTarget.getBoundingClientRect()
  return width > 0 ? Math.min(1, Math.max(0, (event.clientX - left) / width)) : 0
}

export function SeekBar({ current, duration, buffered, active, onSeek }: Props) {
  const [hover, setHover] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)
  const played = dragging && hover !== null ? hover : ratio(current, duration)
  const raised = active || hover !== null

  const pointer = onSeek
    ? {
        onPointerDown: (event: PointerEvent<HTMLElement>) => {
          event.currentTarget.setPointerCapture(event.pointerId)
          setDragging(true)
          setHover(pointerRatio(event))
        },
        onPointerMove: (event: PointerEvent<HTMLElement>) => setHover(pointerRatio(event)),
        onPointerUp: (event: PointerEvent<HTMLElement>) => {
          setDragging(false)
          onSeek(pointerRatio(event) * duration)
        },
        onPointerLeave: () => setHover(null),
      }
    : {}

  return (
    <div {...pointer} className={`relative flex h-7 items-center ${onSeek ? 'cursor-pointer touch-none' : ''}`}>
      <div className={`relative w-full overflow-hidden rounded-full bg-white/15 transition-[height] duration-200 ${raised ? 'h-2' : 'h-1'}`}>
        <div
          className="absolute inset-0 origin-left bg-white/25 transition-transform duration-200 ease-linear"
          style={{ transform: `scaleX(${ratio(buffered, duration)})` }}
        />
        <div
          className={`absolute inset-0 origin-left bg-gradient-to-r from-emerald-600 to-emerald-400 ${dragging ? '' : 'transition-transform duration-200 ease-linear'}`}
          style={{ transform: `scaleX(${played})` }}
        />
      </div>
      <div
        className={`absolute top-1/2 h-5 w-5 rounded-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.5),0_0_0_5px_rgba(52,211,153,0.25)] ${
          dragging ? '' : 'transition-[transform,left] duration-200 ease-linear'
        } ${raised ? '-translate-x-1/2 -translate-y-1/2 scale-100' : '-translate-x-1/2 -translate-y-1/2 scale-0'}`}
        style={{ left: `${played * 100}%` }}
      />
      {hover !== null && duration > 0 && (
        <span
          className="pointer-events-none absolute bottom-full mb-3 -translate-x-1/2 rounded-md bg-zinc-950/90 px-3 py-1 text-xl font-semibold tabular-nums text-zinc-100"
          style={{ left: `${hover * 100}%` }}
        >
          {clock(hover * duration)}
        </span>
      )}
    </div>
  )
}
