import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../api/client'
import { searchWorks } from '../api/search'
import type { SearchResult } from '../api/types'

const EVERYTHING = { text: '', genre: null }

export type OnDemandStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface OnDemand {
  results: SearchResult[]
  total: number
  status: OnDemandStatus
  error: string | null
  loadMore: () => void
  retry: () => void
}

export function useOnDemand(active: boolean): OnDemand {
  const [results, setResults] = useState<SearchResult[]>([])
  const [paging, setPaging] = useState({ page: 0, pages: 0, total: 0 })
  const [status, setStatus] = useState<OnDemandStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const loaded = useRef(false)
  const loadingMore = useRef(false)

  useEffect(() => {
    if (!active || loaded.current) return
    let current = true
    setStatus('loading')
    searchWorks(EVERYTHING, 1, false).then(
      (page) => {
        if (!current) return
        loaded.current = true
        setResults(page.items)
        setPaging({ page: page.page, pages: page.pages, total: page.total })
        setStatus('ready')
      },
      (err) => {
        if (!current) return
        setError(errorMessage(err, 'Não foi possível carregar os títulos sob demanda.'))
        setStatus('error')
      },
    )
    return () => {
      current = false
    }
  }, [active, attempt])

  const loadMore = useCallback(() => {
    if (loadingMore.current || paging.page >= paging.pages) return
    loadingMore.current = true
    searchWorks(EVERYTHING, paging.page + 1, false)
      .then((page) => {
        setResults((current) => {
          const known = new Set(current.map((work) => work.id))
          return [...current, ...page.items.filter((work) => !known.has(work.id))]
        })
        setPaging({ page: page.page, pages: page.pages, total: page.total })
      })
      .catch(() => undefined)
      .finally(() => {
        loadingMore.current = false
      })
  }, [paging])

  const retry = useCallback(() => {
    setError(null)
    setAttempt((value) => value + 1)
  }, [])

  return { results, total: paging.total, status, error, loadMore, retry }
}
