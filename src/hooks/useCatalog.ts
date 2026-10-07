import { useCallback, useEffect, useRef, useState } from 'react'
import { listCategories, listWorks } from '../api/catalog'
import { errorMessage } from '../api/client'
import type { Category, Kind } from '../api/types'

export interface CardExtra {
  progress?: number
  badge?: string
}

export interface Row extends Category {
  page: number
  extras?: Record<number, CardExtra>
}

export type CatalogStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface Catalog {
  kind: Kind
  rows: Row[]
  status: CatalogStatus
  error: string | null
  loadMore: (categoryId: string) => void
  retry: () => void
}

export function useCatalog(kind: Kind, active: boolean, instantOnly: boolean): Catalog {
  const [rows, setRows] = useState<Row[]>([])
  const [status, setStatus] = useState<CatalogStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const rowsRef = useRef<Row[]>([])
  const loaded = useRef(false)
  const pending = useRef(new Set<string>())

  useEffect(() => {
    rowsRef.current = rows
  }, [rows])

  useEffect(() => {
    if (!active || loaded.current) return
    let current = true
    setStatus('loading')
    listCategories(kind, instantOnly || undefined).then(
      (categories) => {
        if (!current) return
        loaded.current = true
        setRows(categories.map((category) => ({ ...category, page: 1 })))
        setStatus('ready')
      },
      (err) => {
        if (!current) return
        setError(errorMessage(err, 'Não foi possível carregar o catálogo.'))
        setStatus('error')
      },
    )
    return () => {
      current = false
    }
  }, [kind, active, attempt, instantOnly])

  const loadMore = useCallback(
    (categoryId: string) => {
      const row = rowsRef.current.find((item) => item.id === categoryId)
      if (!row || pending.current.has(categoryId) || row.items.length >= row.total) return

      pending.current.add(categoryId)
      listWorks(kind, categoryId, row.page + 1, instantOnly || undefined)
        .then((result) => {
          setRows((current) =>
            current.map((item) => {
              if (item.id !== categoryId) return item
              const known = new Set(item.items.map((work) => work.id))
              return { ...item, items: [...item.items, ...result.items.filter((work) => !known.has(work.id))], page: result.page }
            }),
          )
        })
        .catch(() => undefined)
        .finally(() => pending.current.delete(categoryId))
    },
    [kind, instantOnly],
  )

  const retry = useCallback(() => {
    setError(null)
    setAttempt((value) => value + 1)
  }, [])

  return { kind, rows, status, error, loadMore, retry }
}
