import { FocusContext, setFocus, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { SearchResult } from '../api/types'
import { HERO_DELAY_MS } from '../config'
import { menuKey, resultKey, type Section } from '../navigation/focusKeys'
import { Backdrop } from './Backdrop'
import { Message } from './Message'
import { ResultsGrid } from './search/ResultsGrid'
import { GridSkeleton } from './Skeletons'

const GLOW = { background: 'radial-gradient(circle at 0% 0%, rgba(18, 183, 106, 0.16), transparent 42%)' }

const countLabel = (total: number) => (total === 1 ? '1 título' : `${total} títulos`)

const noMore = () => undefined

interface Props {
  section: Section
  eyebrow: string
  title: string
  note?: string
  results: SearchResult[]
  total: number
  loading?: boolean
  error?: { message: string; retry: () => void } | null
  initialIndex: number
  empty: ReactNode
  onOpen: (work: SearchResult) => void
  onFocusItem?: (work: SearchResult) => void
  onNearEnd?: () => void
}

export function GridPage({ section, eyebrow, title, note, results, total, loading = false, error = null, initialIndex, empty, onOpen, onFocusItem, onNearEnd = noMore }: Props) {
  const [hero, setHero] = useState<SearchResult | null>(null)
  const heroTimer = useRef<number | undefined>(undefined)
  const placed = useRef(false)
  const { ref, focusKey } = useFocusable({ focusKey: section })
  const focusMenu = useCallback(() => setFocus(menuKey(section)), [section])

  useEffect(() => {
    if (placed.current) return
    if (loading) {
      focusMenu()
      return
    }
    placed.current = true
    if (results.length) setFocus(resultKey(results[Math.min(initialIndex, results.length - 1)].id))
    else focusMenu()
  }, [loading, results, initialIndex, focusMenu])
  useEffect(() => () => window.clearTimeout(heroTimer.current), [])

  const focusItem = useCallback(
    (work: SearchResult) => {
      onFocusItem?.(work)
      window.clearTimeout(heroTimer.current)
      heroTimer.current = window.setTimeout(() => setHero(work), HERO_DELAY_MS)
    },
    [onFocusItem],
  )

  let body
  if (error) {
    body = <Message title="Não foi possível carregar" detail={error.message} action={{ label: 'Tentar de novo', onPress: error.retry }} />
  } else if (loading) {
    body = <GridSkeleton />
  } else if (results.length) {
    body = (
      <ResultsGrid results={results} initialIndex={initialIndex} onSelect={onOpen} onFocusItem={focusItem} onNearEnd={onNearEnd} onExitLeft={focusMenu} />
    )
  } else {
    body = empty
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="absolute inset-y-0 left-[6.5rem] right-0">
        <Backdrop src={hero?.backdrop ?? null} />
        <div className="pointer-events-none absolute inset-0" style={GLOW} />
        <section className="relative flex h-full flex-col px-12 pt-14">
          <header className="mb-6 flex items-end justify-between gap-8 px-2">
            <div className="min-w-0">
              <p className="text-xl font-semibold uppercase tracking-[0.2em] text-brand">{eyebrow}</p>
              <h1 className="mt-1 truncate text-5xl font-bold">{title}</h1>
              {note && <p className="mt-3 max-w-4xl text-xl text-zinc-400">{note}</p>}
            </div>
            {total > 0 && <p className="shrink-0 pb-1 text-xl text-zinc-400">{countLabel(total)}</p>}
          </header>
          <div className="relative min-h-0 flex-1">{body}</div>
        </section>
      </div>
    </FocusContext.Provider>
  )
}
