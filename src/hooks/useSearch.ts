import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../api/client'
import { listSearchGenres, searchWorks, type SearchQuery } from '../api/search'
import type { SearchGenre, SearchResult } from '../api/types'
import { SEARCH_DEBOUNCE_MS } from '../config'

const MAX_LENGTH = 40

export type SearchStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface Search {
  text: string
  query: SearchQuery
  genres: SearchGenre[]
  results: SearchResult[]
  total: number
  version: number
  status: SearchStatus
  error: string | null
  type: (char: string) => void
  erase: () => void
  clear: () => void
  toggleGenre: (id: string) => void
  loadMore: () => void
}

const sameQuery = (a: SearchQuery, b: SearchQuery) => a.text.trim() === b.text.trim() && a.genre === b.genre

function appendChar(text: string, char: string) {
  if (char === ' ' && (!text || text.endsWith(' '))) return text
  return (text + char).slice(0, MAX_LENGTH)
}

export function useSearch(active: boolean): Search {
  const [text, setText] = useState('')
  const [query, setQuery] = useState<SearchQuery>({ text: '', genre: null })
  const [genres, setGenres] = useState<SearchGenre[]>([])
  const [results, setResults] = useState<SearchResult[]>([])
  const [paging, setPaging] = useState({ page: 0, pages: 0, total: 0 })
  const [status, setStatus] = useState<SearchStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  const generation = useRef(0)
  const loaded = useRef<SearchQuery | null>(null)
  const loadingMore = useRef(false)
  const genresLoaded = useRef(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setQuery((current) => (current.text === text ? current : { ...current, text })), SEARCH_DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [text])

  useEffect(() => {
    if (!active || genresLoaded.current) return
    genresLoaded.current = true
    listSearchGenres().then(setGenres, () => {
      genresLoaded.current = false
    })
  }, [active])

  useEffect(() => {
    if (!active || (loaded.current && sameQuery(loaded.current, query))) return
    const id = ++generation.current
    setStatus('loading')
    searchWorks(query, 1).then(
      (page) => {
        if (id !== generation.current) return
        loaded.current = query
        setResults(page.items)
        setPaging({ page: page.page, pages: page.pages, total: page.total })
        setError(null)
        setVersion(id)
        setStatus('ready')
      },
      (err) => {
        if (id !== generation.current) return
        setError(errorMessage(err, 'Não foi possível buscar.'))
        setStatus('error')
      },
    )
  }, [query, active])

  const loadMore = useCallback(() => {
    if (loadingMore.current || paging.page >= paging.pages) return
    loadingMore.current = true
    const id = generation.current
    searchWorks(query, paging.page + 1)
      .then((page) => {
        if (id !== generation.current) return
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
  }, [query, paging])

  const type = useCallback((char: string) => setText((current) => appendChar(current, char)), [])
  const erase = useCallback(() => setText((current) => current.slice(0, -1)), [])
  const clear = useCallback(() => setText(''), [])

  const toggleGenre = useCallback(
    (id: string) => setQuery((current) => ({ text, genre: current.genre === id ? null : id })),
    [text],
  )

  return { text, query, genres, results, total: paging.total, version, status, error, type, erase, clear, toggleGenre, loadMore }
}
