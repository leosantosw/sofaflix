import { useEffect, useState } from 'react'
import { serverSplitsByCache } from '../api/health'
import { keepInstantOnly, keptInstantOnly } from '../lib/homeCache'

export function useServerCache(): boolean | null {
  const [splits, setSplits] = useState<boolean | null>(keptInstantOnly)

  useEffect(() => {
    let current = true
    serverSplitsByCache().then(
      (value) => {
        keepInstantOnly(value)
        if (current) setSplits(value)
      },
      () => current && setSplits((known) => known ?? false),
    )
    return () => {
      current = false
    }
  }, [])

  return splits
}
