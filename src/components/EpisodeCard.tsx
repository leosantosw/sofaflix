import { useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { memo } from 'react'
import type { EpisodeItem } from '../lib/episodes'

interface Props {
  item: EpisodeItem
  index: number
  focusKey: string
  fallback: string | null
  progress?: number
  onSelect: (item: EpisodeItem) => void
  onFocused: (index: number) => void
}

export const EpisodeCard = memo(function EpisodeCard({ item, index, focusKey, fallback, progress, onSelect, onFocused }: Props) {
  const { ref, focused, focusSelf } = useFocusable({
    focusKey,
    onEnterPress: () => onSelect(item),
    onFocus: () => onFocused(index),
  })
  const { episode, info } = item
  const still = info?.still ?? null
  const name = episode === null ? 'Temporada completa' : (info?.title ?? `Episódio ${episode}`)
  const picture = still ?? fallback

  return (
    <button ref={ref} type="button" onClick={() => onSelect(item)} onMouseEnter={() => focusSelf()} className="w-[24rem] shrink-0 text-left">
      <span
        className={`relative block h-[13.5rem] overflow-hidden rounded-2xl bg-zinc-800 transition-transform duration-200 ease-out ${focused ? 'scale-[1.03]' : ''}`}
      >
        {picture && <img src={picture} alt="" loading="lazy" decoding="async" className={`h-full w-full object-cover ${still ? '' : 'opacity-40'}`} />}
        {!still && episode !== null && (
          <span className="absolute inset-0 flex items-center justify-center font-title text-[7rem] leading-none text-white/90">{episode}</span>
        )}
        {progress !== undefined && (
          <span className="absolute inset-x-4 bottom-4 h-1.5 overflow-hidden rounded-full bg-zinc-950/70">
            <span className="block h-full rounded-full bg-brand" style={{ width: `${Math.max(4, progress * 100)}%` }} />
          </span>
        )}
        {!focused && <span className="pointer-events-none absolute inset-0 bg-zinc-950/25" />}
        {focused && <span className="pointer-events-none absolute inset-0 rounded-2xl ring-4 ring-inset ring-brand" />}
      </span>
      <span className={`mt-4 flex items-baseline gap-3 px-1 text-2xl font-semibold ${focused ? 'text-white' : 'text-zinc-300'}`}>
        {info?.title && <span className={`shrink-0 tabular-nums ${focused ? 'text-brand' : 'text-zinc-500'}`}>{episode}</span>}
        <span className="min-w-0 flex-1 truncate">{name}</span>
        {info?.minutes && <span className="shrink-0 text-xl font-normal text-zinc-500">{info.minutes} min</span>}
      </span>
    </button>
  )
})
