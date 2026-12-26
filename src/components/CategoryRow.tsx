import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { memo, useCallback, useLayoutEffect, useRef, useState } from 'react'
import type { Kind, WorkCard } from '../api/types'
import { PREFETCH_DISTANCE } from '../config'
import type { Row } from '../hooks/useCatalog'
import { usePointerMode } from '../hooks/useInputMode'
import { isNearEnd, remToPx, ROW_HEIGHT_REM, rowShift } from '../lib/layout'
import { posterKey } from '../navigation/focusKeys'
import { PosterCard } from './PosterCard'
import { ScrollArrows } from './ScrollArrows'

interface Props {
  kind: Kind
  row: Row
  rowIndex: number
  mounted: boolean
  initialIndex: number
  onSelect: (work: WorkCard) => void
  onFocusItem: (rowIndex: number, categoryId: string, index: number, work: WorkCard) => void
  onNearEnd: (categoryId: string) => void
}

export const CategoryRow = memo(function CategoryRow({ kind, row, rowIndex, mounted, initialIndex, onSelect, onFocusItem, onNearEnd }: Props) {
  const [focusedIndex, setFocusedIndex] = useState(initialIndex)
  const focusedRef = useRef(initialIndex)
  const track = useRef<HTMLDivElement>(null)
  const pointer = usePointerMode()
  const focusedWork = row.items[focusedIndex]
  const { ref, focusKey } = useFocusable({
    focusKey: `row-${kind}-${row.id}`,
    saveLastFocusedChild: true,
    preferredChildFocusKey: focusedWork && posterKey(kind, row.id, focusedWork.id),
  })
  const count = row.items.length

  const onFocused = useCallback(
    (index: number, work: WorkCard) => {
      focusedRef.current = index
      setFocusedIndex(index)
      onFocusItem(rowIndex, row.id, index, work)
      if (index >= count - PREFETCH_DISTANCE) onNearEnd(row.id)
    },
    [rowIndex, row.id, count, onFocusItem, onNearEnd],
  )

  useLayoutEffect(() => {
    if (track.current) track.current.scrollLeft = pointer ? remToPx(rowShift(focusedRef.current)) : 0
  }, [pointer])

  const onScroll = () => {
    if (track.current && isNearEnd(track.current, 'x')) onNearEnd(row.id)
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <section ref={ref} className="pt-2" style={{ height: `${ROW_HEIGHT_REM}rem` }}>
        <h2 className="mb-2 px-12 text-2xl font-semibold text-zinc-300">{row.title}</h2>
        {mounted && (
          <div className="group relative ml-10">
            <div ref={track} onScroll={pointer ? onScroll : undefined} className={`px-2 py-3 ${pointer ? 'no-scrollbar overflow-x-auto' : 'overflow-hidden'}`}>
              <div
                className="flex gap-6 transition-transform duration-300 ease-out"
                style={pointer ? undefined : { transform: `translate3d(-${rowShift(focusedIndex)}rem, 0, 0)` }}
              >
                {row.items.map((work, index) => (
                  <PosterCard
                    key={work.id}
                    work={work}
                    index={index}
                    focusKey={posterKey(kind, row.id, work.id)}
                    progress={row.extras?.[work.id]?.progress}
                    badge={row.extras?.[work.id]?.badge}
                    onSelect={onSelect}
                    onFocused={onFocused}
                  />
                ))}
              </div>
            </div>
            {pointer && <ScrollArrows track={track} />}
          </div>
        )}
      </section>
    </FocusContext.Provider>
  )
})
