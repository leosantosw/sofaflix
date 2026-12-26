import { useEffect, useState } from 'react'
import { getWork } from '../api/catalog'
import type { Kind, WorkCard, WorkDetail } from '../api/types'

export function useHeroWork(kind: Kind, card: WorkCard | null): WorkCard | null {
  const [detail, setDetail] = useState<WorkDetail | null>(null)
  const incompleteId = card && card.overview === undefined ? card.id : null

  useEffect(() => {
    if (incompleteId === null) return
    let current = true
    getWork(kind, incompleteId).then(
      (work) => current && setDetail(work),
      () => undefined,
    )
    return () => {
      current = false
    }
  }, [kind, incompleteId])

  if (!card || !detail || detail.id !== incompleteId) return card
  const { year, rating, genres, overview } = detail
  return { ...card, year, rating, genres, overview }
}
