import { useCallback, useEffect, useRef, useState } from 'react'
import { listCategories, listWorks } from '../api/catalog'
import { errorMessage } from '../api/client'
import type { Category, Kind } from '../api/types'
import { keepHome, keptHome, keptInstantOnly } from '../lib/homeCache'
import { recall } from '../navigation/homeMemory'

export interface CardExtra {
  progress?: number
  badge?: string
}

export interface Row extends Category {
  page: number
  extras?: Record<number, CardExtra>
}

export type CatalogStatus = 'loading' | 'ready' | 'error'

export interface Catalog {
  kind: Kind
  rows: Row[]
  status: CatalogStatus
  error: string | null
  loadMore: (categoryId: string) => void
  retry: () => void
  settle: () => void
}

const toRows = (categories: Category[]): Row[] => categories.map((category) => ({ ...category, page: 1 }))

function storedHome(kind: Kind) {
  const instantOnly = keptInstantOnly()
  const categories = instantOnly === null ? null : keptHome(kind, instantOnly)
  return { instantOnly, categories }
}

function keepsFocusedWork(kind: Kind, shown: Row[], fresh: Row[]) {
  if (shown.some((row) => row.page > 1)) return false
  const focused = recall(kind)
  const position = shown.findIndex((row) => row.id === focused?.categoryId)
  if (!focused || position === -1) return true
  return fresh[position]?.id === focused.categoryId && fresh[position].items[focused.itemIndex]?.id === focused.workId
}

export function useCatalog(kind: Kind, active: boolean, instantOnly: boolean | null): Catalog {
  const [stored] = useState(() => storedHome(kind))
  const [rows, setRows] = useState<Row[]>(() => toRows(stored.categories ?? []))
  const [status, setStatus] = useState<CatalogStatus>(stored.categories ? 'ready' : 'loading')
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const rowsRef = useRef<Row[]>([])
  const loadedFor = useRef<boolean | null>(null)
  const waiting = useRef<Row[] | null>(null)
  const pending = useRef(new Set<string>())

  useEffect(() => {
    rowsRef.current = rows
  }, [rows])

  useEffect(() => {
    if (!active || instantOnly === null || loadedFor.current === instantOnly) return
    let current = true
    const kept = loadedFor.current === null && stored.instantOnly === instantOnly ? stored.categories : null

    listCategories(kind, instantOnly || undefined).then(
      (categories) => {
        keepHome(kind, instantOnly, categories)
        if (!current) return
        loadedFor.current = instantOnly
        setError(null)
        setStatus('ready')
        if (kept && JSON.stringify(kept) === JSON.stringify(categories)) return
        const fresh = toRows(categories)
        if (!kept || keepsFocusedWork(kind, rowsRef.current, fresh)) setRows(fresh)
        else waiting.current = fresh
      },
      (err) => {
        if (!current) return
        setError(errorMessage(err, 'Não foi possível carregar o catálogo.'))
        if (!kept) setStatus('error')
      },
    )
    return () => {
      current = false
    }
  }, [kind, active, attempt, instantOnly, stored])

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
    setStatus('loading')
    setAttempt((value) => value + 1)
  }, [])

  const settle = useCallback(() => {
    if (!waiting.current || !keepsFocusedWork(kind, rowsRef.current, waiting.current)) return
    setRows(waiting.current)
    waiting.current = null
  }, [kind])

  return { kind, rows, status, error, loadMore, retry, settle }
}
