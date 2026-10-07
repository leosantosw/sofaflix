import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { memo, useCallback, useState } from 'react'
import type { Kind, WorkCard } from '../api/types'
import { PREFETCH_DISTANCE } from '../config'
import type { Row } from '../hooks/useCatalog'
import { ROW_HEIGHT_REM, rowShift } from '../lib/layout'
import { posterKey } from '../navigation/focusKeys'
import { PosterCard } from './PosterCard'

interface Props {
  kind: Kind
  row: Row
  rowIndex: number
  initialIndex: number
  onSelect: (work: WorkCard) => void
  onFocusItem: (rowIndex: number, categoryId: string, index: number, work: WorkCard) => void
  onNearEnd: (categoryId: string) => void
}

export const CategoryRow = memo(function CategoryRow({ kind, row, rowIndex, initialIndex, onSelect, onFocusItem, onNearEnd }: Props) {
  const [focusedIndex, setFocusedIndex] = useState(initialIndex)
  const { ref, focusKey } = useFocusable({ focusKey: `row-${kind}-${row.id}`, saveLastFocusedChild: true })
  const count = row.items.length

  const onFocused = useCallback(
    (index: number, work: WorkCard) => {
      setFocusedIndex(index)
      onFocusItem(rowIndex, row.id, index, work)
      if (index >= count - PREFETCH_DISTANCE) onNearEnd(row.id)
    },
    [rowIndex, row.id, count, onFocusItem, onNearEnd],
  )

  return (
    <FocusContext.Provider value={focusKey}>
      <section ref={ref} className="pt-2" style={{ height: `${ROW_HEIGHT_REM}rem` }}>
        <h2 className="mb-2 px-12 text-2xl font-semibold text-zinc-300">{row.title}</h2>
        <div className="mx-10 overflow-hidden px-2 py-3">
          <div
            className="flex gap-6 transition-transform duration-300 ease-out"
            style={{ transform: `translate3d(-${rowShift(focusedIndex)}rem, 0, 0)` }}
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
      </section>
    </FocusContext.Provider>
  )
})
