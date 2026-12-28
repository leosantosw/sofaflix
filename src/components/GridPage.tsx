import { FocusContext, setFocus, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { SearchResult } from '../api/types'
import { HERO_DELAY_MS } from '../config'
import { menuKey, resultKey, type Section } from '../navigation/focusKeys'
import { Backdrop } from './Backdrop'
import { ResultsGrid } from './search/ResultsGrid'

const GLOW = { background: 'radial-gradient(circle at 0% 0%, rgba(18, 183, 106, 0.16), transparent 42%)' }

const countLabel = (total: number) => (total === 1 ? '1 título' : `${total} títulos`)

const noMore = () => undefined

interface Props {
  section: Section
  eyebrow: string
  title: string
  results: SearchResult[]
  total: number
  initialIndex: number
  empty: ReactNode
  onOpen: (work: SearchResult) => void
  onFocusItem?: (work: SearchResult) => void
}

export function GridPage({ section, eyebrow, title, results, total, initialIndex, empty, onOpen, onFocusItem }: Props) {
  const [hero, setHero] = useState<SearchResult | null>(null)
  const heroTimer = useRef<number | undefined>(undefined)
  const placed = useRef(false)
  const { ref, focusKey } = useFocusable({ focusKey: section })
  const focusMenu = useCallback(() => setFocus(menuKey(section)), [section])

  useEffect(() => {
    if (placed.current) return
    placed.current = true
    if (results.length) setFocus(resultKey(results[Math.min(initialIndex, results.length - 1)].id))
    else focusMenu()
  }, [results, initialIndex, focusMenu])
  useEffect(() => () => window.clearTimeout(heroTimer.current), [])

  const focusItem = useCallback(
    (work: SearchResult) => {
      onFocusItem?.(work)
      window.clearTimeout(heroTimer.current)
      heroTimer.current = window.setTimeout(() => setHero(work), HERO_DELAY_MS)
    },
    [onFocusItem],
  )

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
            </div>
            {total > 0 && <p className="shrink-0 pb-1 text-xl text-zinc-400">{countLabel(total)}</p>}
          </header>
          <div className="relative min-h-0 flex-1">
            {results.length ? (
              <ResultsGrid results={results} initialIndex={initialIndex} onSelect={onOpen} onFocusItem={focusItem} onNearEnd={noMore} onExitLeft={focusMenu} />
            ) : (
              empty
            )}
          </div>
        </section>
      </div>
    </FocusContext.Provider>
  )
}
