import { useEffect, useState } from 'react'
import { getWork } from '../api/catalog'
import { errorMessage } from '../api/client'
import type { Kind, WorkDetail } from '../api/types'

export function useWork(kind: Kind, id: number) {
  const [work, setWork] = useState<WorkDetail | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    getWork(kind, id).then(
      (result) => current && setWork(result),
      (err) => current && setError(errorMessage(err, 'Não foi possível abrir.')),
    )
    return () => {
      current = false
    }
  }, [kind, id, attempt])

  function retry() {
    setError(null)
    setAttempt((value) => value + 1)
  }

  return { work, error, retry }
}
