import { useEffect, useState } from 'react'
import { listSimilar } from '../api/catalog'
import type { Kind, WorkCard } from '../api/types'
import { keptInstantOnly } from '../lib/homeCache'

const NONE: WorkCard[] = []

export function useSimilar(kind: Kind, id: number) {
  const [similar, setSimilar] = useState(NONE)

  useEffect(() => {
    let current = true
    listSimilar(kind, id, keptInstantOnly() || undefined).then(
      (works) => current && setSimilar(works),
      () => current && setSimilar(NONE),
    )
    return () => {
      current = false
    }
  }, [kind, id])

  return similar
}
