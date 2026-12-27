import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect, useMemo } from 'react'
import type { Kind, WorkCard } from '../api/types'
import type { Row } from '../hooks/useCatalog'
import type { Reveal } from '../hooks/useLift'
import { CategoryRow } from './CategoryRow'

const ignore = () => undefined

interface Props {
  kind: Kind
  works: WorkCard[]
  onSelect: (work: WorkCard) => void
  onReveal: Reveal
}

export function SimilarRow({ kind, works, onSelect, onReveal }: Props) {
  const row = useMemo<Row>(() => ({ id: 'parecidos', title: 'Mais como este', items: works, total: works.length, page: 1 }), [works])
  const { ref, focusKey, hasFocusedChild } = useFocusable<object, HTMLDivElement>({ focusKey: 'similar', trackChildren: true })

  useEffect(() => {
    if (ref.current) onReveal(ref.current, hasFocusedChild)
  }, [ref, hasFocusedChild, onReveal])

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref}>
        <CategoryRow kind={kind} row={row} rowIndex={0} mounted initialIndex={0} onSelect={onSelect} onFocusItem={ignore} onNearEnd={ignore} />
      </div>
    </FocusContext.Provider>
  )
}
