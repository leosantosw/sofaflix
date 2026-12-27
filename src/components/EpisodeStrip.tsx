import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { usePointerMode } from '../hooks/useInputMode'
import type { EpisodeItem } from '../lib/episodes'
import { episodeShift, remToPx } from '../lib/layout'
import { episodeKey } from '../navigation/focusKeys'
import { EpisodeCard } from './EpisodeCard'
import { ScrollArrows } from './ScrollArrows'

const MOUNTED_AROUND = 8

interface Props {
  season: number
  items: EpisodeItem[]
  initialIndex: number
  fallback: string | null
  watching: { episode: number; progress: number } | null
  onSelect: (item: EpisodeItem) => void
  onFocusItem: (item: EpisodeItem) => void
}

export function EpisodeStrip({ season, items, initialIndex, fallback, watching, onSelect, onFocusItem }: Props) {
  const [focusedIndex, setFocusedIndex] = useState(initialIndex)
  const focusedRef = useRef(initialIndex)
  const selectRef = useRef(onSelect)
  const track = useRef<HTMLDivElement>(null)
  const pointer = usePointerMode()
  const { ref, focusKey } = useFocusable({
    focusKey: 'episodes',
    saveLastFocusedChild: true,
    preferredChildFocusKey: episodeKey(season, items[focusedIndex]?.episode ?? null),
  })

  useLayoutEffect(() => {
    selectRef.current = onSelect
  })

  const select = useCallback((item: EpisodeItem) => selectRef.current(item), [])

  const onFocused = useCallback(
    (index: number) => {
      focusedRef.current = index
      setFocusedIndex(index)
      onFocusItem(items[index])
    },
    [items, onFocusItem],
  )

  useLayoutEffect(() => {
    if (track.current) track.current.scrollLeft = pointer ? remToPx(episodeShift(focusedRef.current)) : 0
  }, [pointer])

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="group relative">
        <div ref={track} className={`px-20 py-3 ${pointer ? 'no-scrollbar overflow-x-auto' : 'overflow-hidden'}`}>
          <div
            className="flex gap-6 transition-transform duration-300 ease-out"
            style={pointer ? undefined : { transform: `translate3d(-${episodeShift(focusedIndex)}rem, 0, 0)` }}
          >
            {items.map((item, index) =>
              pointer || Math.abs(index - focusedIndex) <= MOUNTED_AROUND ? (
                <EpisodeCard
                  key={item.episode ?? 'pack'}
                  item={item}
                  index={index}
                  focusKey={episodeKey(season, item.episode)}
                  fallback={fallback}
                  progress={watching && watching.episode === item.episode ? watching.progress : undefined}
                  onSelect={select}
                  onFocused={onFocused}
                />
              ) : (
                <span key={item.episode ?? 'pack'} className="w-[24rem] shrink-0" />
              ),
            )}
          </div>
        </div>
        {pointer && <ScrollArrows track={track} />}
      </div>
    </FocusContext.Provider>
  )
}
