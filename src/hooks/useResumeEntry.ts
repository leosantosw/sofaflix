import { useCallback, useState } from 'react'
import type { Kind } from '../api/types'
import { forgetProgress, resumeOf } from '../lib/continueWatching'

export function useResumeEntry(kind: Kind, workId: number) {
  const [entry, setEntry] = useState(() => resumeOf(kind, workId))

  const forget = useCallback(() => {
    forgetProgress(kind, workId)
    setEntry(null)
  }, [kind, workId])

  return { resume: entry, forget }
}
