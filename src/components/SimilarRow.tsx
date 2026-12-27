import { useMemo } from 'react'
import type { Kind, WorkCard } from '../api/types'
import type { Row } from '../hooks/useCatalog'
import { CategoryRow } from './CategoryRow'

const ignore = () => undefined

interface Props {
  kind: Kind
  works: WorkCard[]
  onSelect: (work: WorkCard) => void
}

export function SimilarRow({ kind, works, onSelect }: Props) {
  const row = useMemo<Row>(() => ({ id: 'parecidos', title: 'Mais como este', items: works, total: works.length, page: 1 }), [works])

  return <CategoryRow kind={kind} row={row} rowIndex={0} mounted initialIndex={0} onSelect={onSelect} onFocusItem={ignore} onNearEnd={ignore} />
}
