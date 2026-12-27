import { FocusContext, setFocus, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import type { SearchQuery } from '../api/search'
import type { SearchGenre, SearchResult } from '../api/types'
import { Backdrop } from '../components/Backdrop'
import { SearchIcon } from '../components/Icons'
import { GenreChips } from '../components/search/GenreChips'
import { Keyboard } from '../components/search/Keyboard'
import { ResultsGrid } from '../components/search/ResultsGrid'
import { SearchField } from '../components/search/SearchField'
import { GridSkeleton } from '../components/Skeletons'
import { HERO_DELAY_MS } from '../config'
import type { Search } from '../hooks/useSearch'
import { useTypingKeys } from '../hooks/useTypingKeys'
import { KEYBOARD_EDGE, keyboardKey, resultKey } from '../navigation/focusKeys'
import { recallResult, rememberResult } from '../navigation/homeMemory'

const GLOW = { background: 'radial-gradient(circle at 0% 0%, rgba(18, 183, 106, 0.16), transparent 42%)' }

function headline(query: SearchQuery, genres: SearchGenre[]) {
  const text = query.text.trim()
  const genre = genres.find((item) => item.id === query.genre)?.title
  if (text) return { eyebrow: genre ? `Em ${genre}` : 'Resultados para', title: `“${text}”` }
  if (genre) return { eyebrow: 'Gênero', title: genre }
  return { eyebrow: 'Descubra', title: 'Mais populares' }
}

const middleOf = (element: Element) => {
  const { top, bottom } = element.getBoundingClientRect()
  return (top + bottom) / 2
}

function keyBeside(element: HTMLElement) {
  const middle = middleOf(element)
  let nearest = KEYBOARD_EDGE[0]
  let distance = Infinity
  for (const name of KEYBOARD_EDGE) {
    const key = document.querySelector(`[data-key="${name}"]`)
    const gap = key ? Math.abs(middleOf(key) - middle) : Infinity
    if (gap < distance) {
      nearest = name
      distance = gap
    }
  }
  return keyboardKey(nearest)
}

const focusKeyBeside = (element: HTMLElement) => setFocus(keyBeside(element))

const countLabel = (total: number) => (total === 1 ? '1 título' : `${total} títulos`)

function EmptyState({ query }: { query: SearchQuery }) {
  return (
    <div className="flex h-full animate-appear flex-col items-center justify-center pb-24 text-center">
      <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white/[0.06] text-zinc-500">
        <SearchIcon className="h-12 w-12" />
      </span>
      <p className="mt-8 text-3xl font-semibold">Nada encontrado{query.text.trim() ? ` para “${query.text.trim()}”` : ''}</p>
      <p className="mt-3 max-w-2xl text-xl text-zinc-400">Confira a grafia, tente outro nome ou explore um gênero.</p>
    </div>
  )
}

interface Props {
  search: Search
  onOpen: (work: SearchResult) => void
}

export function SearchScreen({ search, onOpen }: Props) {
  const { text, query, genres, results, total, version, status, error } = search
  const [entry] = useState(() => {
    const id = recallResult()
    const restorable = id !== null && results.some((work) => work.id === id)
    return { id, focusKey: restorable ? resultKey(id) : keyboardKey('a') }
  })
  const [hero, setHero] = useState<SearchResult | null>(null)
  const heroTimer = useRef<number | undefined>(undefined)
  const { ref, focusKey } = useFocusable({ focusKey: 'search' })

  useTypingKeys(search.type, search.erase)

  useEffect(() => {
    setFocus(entry.focusKey)
  }, [entry])
  useEffect(() => () => window.clearTimeout(heroTimer.current), [])

  const onFocusItem = useCallback((work: SearchResult) => {
    rememberResult(work.id)
    window.clearTimeout(heroTimer.current)
    heroTimer.current = window.setTimeout(() => setHero(work), HERO_DELAY_MS)
  }, [])

  const shownHero = hero && results.some((work) => work.id === hero.id) ? hero : null
  const { eyebrow, title } = headline(query, genres)
  const loading = status === 'loading' || status === 'idle'

  let body
  if (status === 'error') {
    body = <p className="pt-24 text-center text-2xl text-zinc-400">{error}</p>
  } else if (results.length) {
    body = (
      <div className={`h-full transition-opacity duration-200 ${loading ? 'opacity-50' : 'opacity-100'}`}>
        <ResultsGrid
          key={version}
          results={results}
          initialIndex={Math.max(0, results.findIndex((work) => work.id === entry.id))}
          onSelect={onOpen}
          onFocusItem={onFocusItem}
          onNearEnd={search.loadMore}
          onExitLeft={focusKeyBeside}
        />
      </div>
    )
  } else if (loading) {
    body = <GridSkeleton />
  } else {
    body = <EmptyState query={query} />
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="absolute inset-y-0 left-[6.5rem] right-0">
        <Backdrop src={shownHero?.backdrop ?? null} />
        <div className="pointer-events-none absolute inset-0" style={GLOW} />
        <div className="relative flex h-full">
          <aside className="flex w-[36rem] shrink-0 flex-col px-12 pt-14">
            <SearchField text={text} />
            <div className="mt-8">
              <Keyboard onType={search.type} onErase={search.erase} onClear={search.clear} />
            </div>
            {genres.length > 0 && (
              <div className="mt-10">
                <GenreChips genres={genres} activeId={query.genre} onToggle={search.toggleGenre} />
              </div>
            )}
          </aside>

          <section className="flex min-w-0 flex-1 flex-col pr-10 pt-14">
            <header className="mb-6 flex items-end justify-between gap-8 px-2">
              <div className="min-w-0">
                <p className="text-xl font-semibold uppercase tracking-[0.2em] text-brand">{eyebrow}</p>
                <h1 className="mt-1 truncate text-5xl font-bold">{title}</h1>
              </div>
              <p className="flex shrink-0 items-center gap-3 pb-1 text-xl text-zinc-400">
                {loading && <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-brand" />}
                {status === 'ready' && total > 0 && countLabel(total)}
              </p>
            </header>
            <div className="relative min-h-0 flex-1">{body}</div>
          </section>
        </div>
      </div>
    </FocusContext.Provider>
  )
}
