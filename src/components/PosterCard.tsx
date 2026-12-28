import { useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { memo } from 'react'
import type { WorkCard } from '../api/types'
import { DownloadIcon } from './Icons'

interface Props<T extends WorkCard> {
  work: T
  index: number
  focusKey: string
  size?: 'row' | 'large'
  badge?: string
  progress?: number
  needsDownload?: boolean
  onSelect: (work: T) => void
  onFocused: (index: number, work: T) => void
  onArrow?: (direction: string, element: HTMLElement) => boolean
}

function PosterCardBase<T extends WorkCard>({ work, index, focusKey, size = 'row', badge, progress, needsDownload = false, onSelect, onFocused, onArrow }: Props<T>) {
  const { ref, focused, focusSelf } = useFocusable({
    focusKey,
    onEnterPress: () => onSelect(work),
    onFocus: () => onFocused(index, work),
    onArrowPress: (direction: string): boolean => (onArrow && ref.current ? onArrow(direction, ref.current) : true),
  })

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onSelect(work)}
      onMouseEnter={() => focusSelf()}
      className={`relative shrink-0 overflow-hidden rounded-2xl bg-zinc-800 transition-transform duration-200 ease-out ${
        size === 'large' ? 'h-[25.5rem] w-[17rem]' : 'h-[23.75rem] w-[16.25rem]'
      } ${focused ? 'z-10 scale-105' : ''}`}
    >
      {work.poster ? (
        <img src={work.poster} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full items-center justify-center p-4 text-center text-xl font-semibold">{work.title}</span>
      )}
      {badge && (
        <span className="absolute left-2 top-2 rounded-md bg-zinc-950/80 px-2 py-0.5 text-lg font-bold uppercase tracking-wider text-zinc-100">
          {badge}
        </span>
      )}
      {needsDownload && (
        <span
          role="img"
          aria-label="Precisa baixar"
          className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-zinc-950/80 text-zinc-100"
        >
          <DownloadIcon className="h-5 w-5" />
        </span>
      )}
      {progress !== undefined && (
        <span className="absolute inset-x-3 bottom-3 h-1.5 overflow-hidden rounded-full bg-zinc-950/70">
          <span className="block h-full rounded-full bg-brand" style={{ width: `${Math.max(4, progress * 100)}%` }} />
        </span>
      )}
      {!focused && <span className="pointer-events-none absolute inset-0 bg-zinc-950/25" />}
      {focused && <span className="pointer-events-none absolute inset-0 rounded-2xl ring-4 ring-inset ring-brand" />}
    </button>
  )
}

export const PosterCard = memo(PosterCardBase) as typeof PosterCardBase
