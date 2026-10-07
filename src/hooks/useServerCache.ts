import { useEffect, useState } from 'react'
import { serverSplitsByCache } from '../api/health'

export function useServerCache(): boolean | null {
  const [splits, setSplits] = useState<boolean | null>(null)

  useEffect(() => {
    let current = true
    serverSplitsByCache().then((value) => current && setSplits(value))
    return () => {
      current = false
    }
  }, [])

  return splits
}
