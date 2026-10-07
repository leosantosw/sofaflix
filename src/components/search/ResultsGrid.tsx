import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useCallback, useState } from 'react'
import type { SearchResult } from '../../api/types'
import { PREFETCH_DISTANCE } from '../../config'
import { RESULT_COLUMNS, resultShift } from '../../lib/layout'
import { resultKey } from '../../navigation/focusKeys'
import { PosterCard } from '../PosterCard'

interface Props {
  results: SearchResult[]
  initialIndex: number
  onSelect: (work: SearchResult) => void
  onFocusItem: (work: SearchResult) => void
  onNearEnd: () => void
  onExitLeft: (element: HTMLElement) => void
}

export function ResultsGrid({ results, initialIndex, onSelect, onFocusItem, onNearEnd, onExitLeft }: Props) {
  const [focusedIndex, setFocusedIndex] = useState(initialIndex)
  const { ref, focusKey } = useFocusable({ focusKey: 'results', saveLastFocusedChild: true })
  const count = results.length

  const onFocused = useCallback(
    (index: number, work: SearchResult) => {
      setFocusedIndex(index)
      onFocusItem(work)
      if (index >= count - RESULT_COLUMNS * 2 - PREFETCH_DISTANCE) onNearEnd()
    },
    [count, onFocusItem, onNearEnd],
  )

  const leaveLeft = useCallback(
    (direction: string, element: HTMLElement) => {
      if (direction !== 'left') return true
      onExitLeft(element)
      return false
    },
    [onExitLeft],
  )

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="h-full overflow-hidden px-2 pt-3">
        <div
          className="grid grid-cols-[repeat(4,17rem)] gap-8 transition-transform duration-300 ease-out"
          style={{ transform: `translate3d(0, -${resultShift(focusedIndex)}rem, 0)` }}
        >
          {results.map((work, index) => (
            <div key={work.id} className="animate-rise" style={{ animationDelay: `${Math.min(index, 11) * 25}ms` }}>
              <PosterCard
                work={work}
                index={index}
                size="large"
                badge={work.type === 'series' ? 'Série' : undefined}
                focusKey={resultKey(work.id)}
                onSelect={onSelect}
                onFocused={onFocused}
                onArrow={index % RESULT_COLUMNS === 0 ? leaveLeft : undefined}
              />
            </div>
          ))}
        </div>
      </div>
    </FocusContext.Provider>
  )
}
