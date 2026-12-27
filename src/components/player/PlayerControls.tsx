import type { ReactNode } from 'react'
import type { PlaybackState } from '../../hooks/player/useVideo'
import { clock } from '../../lib/format'
import { PlayIcon } from '../Icons'
import { SeekBar } from './SeekBar'

interface Pointer {
  top: ReactNode
  leading: ReactNode
  onSeek: (seconds: number) => void
  onHoverChange: (over: boolean) => void
}

interface Props {
  title: string
  subtitle?: string | null
  eyebrow?: string
  state: PlaybackState
  visible: boolean
  seekActive?: boolean
  actions?: ReactNode
  pointer?: Pointer
}

export function PlayerControls({ title, subtitle, eyebrow, state, visible, seekActive = true, actions, pointer }: Props) {
  const { playing, loading, cushion, current, duration, buffered } = state
  const paused = !playing && !loading
  const reachable = pointer && visible ? 'pointer-events-auto' : ''
  const hover = pointer && { onMouseEnter: () => pointer.onHoverChange(true), onMouseLeave: () => pointer.onHoverChange(false) }

  return (
    <div className="pointer-events-none absolute inset-0">
      <div
        className={`absolute left-1/2 top-1/2 flex h-36 w-36 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-zinc-950/60 text-white ring-1 ring-white/15 transition duration-200 ${
          paused ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}
      >
        <PlayIcon className="h-16 w-16" />
      </div>

      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="h-20 w-20 animate-spin rounded-full border-[5px] border-white/15 border-t-brand" />
          {cushion !== null && (
            <p className="mt-6 rounded-full bg-zinc-950/60 px-5 py-2 text-xl font-semibold tabular-nums text-zinc-200">
              Carregando… {Math.round(cushion * 100)}%
            </p>
          )}
        </div>
      )}

      {pointer && (
        <div
          className={`absolute inset-x-0 top-0 bg-gradient-to-b from-black/80 to-transparent px-10 pb-16 pt-8 transition-opacity duration-300 ${
            visible ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div {...hover} className={`inline-flex ${reachable}`}>
            {pointer.top}
          </div>
        </div>
      )}

      <div
        className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-20 pb-12 pt-56 transition-opacity duration-300 ${
          visible ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {eyebrow && <p className="text-xl font-semibold uppercase tracking-[0.3em] text-brand">{eyebrow}</p>}
        <p className="mt-1 truncate text-4xl font-bold">{title}</p>
        {subtitle && <p className="mt-2 text-2xl text-zinc-400">{subtitle}</p>}

        <div {...hover} className={reachable}>
          <div className="mt-6 flex items-center gap-7 text-xl font-semibold tabular-nums">
            <span className="shrink-0">{clock(current)}</span>
            <div className="min-w-0 flex-1">
              <SeekBar current={current} duration={duration} buffered={buffered} active={visible && seekActive} onSeek={pointer?.onSeek} />
            </div>
            <span className="shrink-0 text-zinc-400">{duration > 0 ? `-${clock(Math.max(0, duration - current))}` : clock(NaN)}</span>
          </div>

          <div className="mt-4 flex min-h-16 items-center justify-between">
            <div>{pointer?.leading}</div>
            {actions}
          </div>
        </div>
      </div>
    </div>
  )
}
