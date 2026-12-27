import { FocusContext, setFocus, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { Kind, SearchResult, WorkCard } from '../api/types'
import { Backdrop } from '../components/Backdrop'
import { OverviewPreview } from '../components/OverviewPreview'
import { WorkMeta } from '../components/WorkMeta'
import { WorkTitle } from '../components/WorkTitle'
import { CategoryRow } from '../components/CategoryRow'
import { Message } from '../components/Message'
import { SideMenu } from '../components/SideMenu'
import { HeroSkeleton, RowsSkeleton } from '../components/Skeletons'
import { HOME_HERO_DELAY_MS, ROW_SETTLE_MS } from '../config'
import type { Catalog, Row } from '../hooks/useCatalog'
import { useHeroWork } from '../hooks/useHeroWork'
import { usePointerMode } from '../hooks/useInputMode'
import { continueList, progressOf, type ResumeEntry } from '../lib/continueWatching'
import { preloadImage } from '../lib/preloadImage'
import { HERO_OVERVIEW_REM, isRowMounted, listShift, NEXT_ROW_PEEK_REM, remToPx, ROW_HEIGHT_REM } from '../lib/layout'
import { contentKey, menuKey, posterKey, type Section } from '../navigation/focusKeys'
import { recall, remember, rememberResult, type FocusMemory } from '../navigation/homeMemory'
import type { OnDemand } from '../hooks/useOnDemand'
import type { Search } from '../hooks/useSearch'
import { OnDemandScreen } from './OnDemandScreen'
import { SavedScreen } from './SavedScreen'
import { SearchScreen } from './SearchScreen'

const EMPTY_CATALOG: Record<Kind, string> = {
  movie: 'Nenhum filme no catálogo ainda.',
  series: 'Nenhuma série no catálogo ainda.',
}

const CONTINUE_ROW = 'continuar'

function continueBadge(entry: ResumeEntry) {
  if (entry.kind !== 'series' || !entry.label) return undefined
  return entry.upNext ? `Próximo ${entry.label}` : entry.label
}

function continueRow(kind: Kind): Row | null {
  const entries = continueList(kind)
  if (!entries.length) return null
  return {
    id: CONTINUE_ROW,
    title: 'Continuar assistindo',
    total: entries.length,
    page: 1,
    items: entries.map((entry) => ({ id: entry.workId, title: entry.title, year: null, poster: entry.poster, backdrop: entry.backdrop, logo: entry.logo ?? null, rating: null })),
    extras: Object.fromEntries(
      entries.map((entry) => [entry.workId, { progress: entry.upNext ? undefined : progressOf(entry), badge: continueBadge(entry) }]),
    ),
  }
}

function restoreTarget(kind: Kind, rows: Row[], saved?: FocusMemory) {
  const savedRow = saved ? rows[saved.rowIndex] : undefined
  if (saved && savedRow?.id === saved.categoryId && savedRow.items.some((work) => work.id === saved.workId)) {
    return posterKey(kind, saved.categoryId, saved.workId)
  }
  const first = rows.find((row) => row.items.length > 0)
  return first ? posterKey(kind, first.id, first.items[0].id) : null
}

interface ContentProps {
  kind: Kind
  catalog: Catalog
  onOpen: (work: WorkCard) => void
}

function HomeContent({ kind, catalog, onOpen }: ContentProps) {
  const { status, error, loadMore, retry, settle } = catalog
  const [continuing] = useState(() => continueRow(kind))
  const rows = useMemo(() => (continuing ? [continuing, ...catalog.rows] : catalog.rows), [continuing, catalog.rows])
  const [saved] = useState(() => recall(kind))
  const [activeRow, setActiveRow] = useState(saved?.rowIndex ?? 0)
  const activeRowRef = useRef(activeRow)
  const [settledRow, setSettledRow] = useState(activeRow)
  const list = useRef<HTMLElement>(null)
  const pointer = usePointerMode()
  const restored = useRef(false)
  const [heroCard, setHeroCard] = useState<WorkCard | null>(null)
  const hero = useHeroWork(kind, heroCard)
  const heroTimer = useRef<number | undefined>(undefined)
  const nextHero = useRef<WorkCard | null>(null)
  const { ref, focusKey } = useFocusable({ focusKey: 'home-content', saveLastFocusedChild: true })

  const onFocusItem = useCallback(
    (rowIndex: number, categoryId: string, itemIndex: number, work: WorkCard) => {
      activeRowRef.current = rowIndex
      setActiveRow(rowIndex)
      remember(kind, { rowIndex, categoryId, itemIndex, workId: work.id })
      window.clearTimeout(heroTimer.current)
      nextHero.current = work
      heroTimer.current = window.setTimeout(async () => {
        await preloadImage(work.logo)
        if (nextHero.current === work) setHeroCard(work)
      }, HOME_HERO_DELAY_MS)
    },
    [kind],
  )

  useEffect(() => () => window.clearTimeout(heroTimer.current), [])

  useEffect(() => settle, [settle])

  useEffect(() => {
    const timer = window.setTimeout(() => setSettledRow(activeRow), ROW_SETTLE_MS)
    return () => window.clearTimeout(timer)
  }, [activeRow])

  useLayoutEffect(() => {
    if (list.current) list.current.scrollTop = pointer ? remToPx(listShift(activeRowRef.current)) : 0
  }, [pointer, status])

  useEffect(() => {
    if (restored.current || status !== 'ready') return
    restored.current = true
    setFocus(restoreTarget(kind, rows, saved) ?? menuKey(kind))
  }, [status, kind, rows, saved])

  const loading = status === 'loading'
  const showsRows = loading || (status === 'ready' && rows.length > 0)

  let body
  if (status === 'error') {
    body = <Message title="Não foi possível carregar o catálogo" detail={error ?? undefined} action={{ label: 'Tentar de novo', onPress: retry }} />
  } else if (loading) {
    body = <RowsSkeleton />
  } else if (!rows.length) {
    body = <Message title={EMPTY_CATALOG[kind]} detail="Ligue o conteúdo no painel do tracker-indexer e atualize o catálogo." />
  } else {
    body = (
      <div className="transition-transform duration-300 ease-out will-change-transform" style={pointer ? { paddingBottom: `${NEXT_ROW_PEEK_REM}rem` } : { transform: `translate3d(0, -${listShift(activeRow)}rem, 0)` }}>
        {rows.map((row, index) => (
          <CategoryRow
            key={row.id}
            kind={kind}
            row={row}
            rowIndex={index}
            mounted={pointer || isRowMounted(index, activeRow, settledRow)}
            initialIndex={saved?.rowIndex === index ? saved.itemIndex : 0}
            onSelect={onOpen}
            onFocusItem={onFocusItem}
            onNearEnd={loadMore}
          />
        ))}
      </div>
    )
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="absolute inset-y-0 left-[6.5rem] right-0">
        <Backdrop src={hero?.backdrop ?? null} />
        {error && showsRows && <p className="absolute right-12 top-10 z-10 rounded-full bg-zinc-900/90 px-6 py-3 text-xl text-zinc-300">Sem conexão: esta é a última lista carregada</p>}
        <div className="relative flex h-full flex-col">
          <header className="flex min-h-0 flex-1 flex-col justify-end px-12 pb-8">
            {!hero && showsRows && <HeroSkeleton />}
            {hero && (
              <div key={hero.id} className="animate-hero">
                <div className="flex h-[9rem] items-end">
                  <WorkTitle
                    title={hero.title}
                    logo={hero.logo}
                    logoClassName="max-h-[9rem] max-w-[38rem]"
                    textClassName="line-clamp-2 max-w-5xl font-title text-[4rem] leading-[1.1]"
                  />
                </div>
                <WorkMeta work={hero} />
                <div className="mt-6" style={{ height: `${HERO_OVERVIEW_REM}rem` }}>
                  {hero.overview && <OverviewPreview text={hero.overview} />}
                </div>
              </div>
            )}
          </header>
          <main ref={list} style={showsRows ? { height: `${ROW_HEIGHT_REM + NEXT_ROW_PEEK_REM}rem` } : undefined} className={`relative min-h-0 ${showsRows ? 'shrink-0' : 'flex-1'} ${pointer ? 'no-scrollbar overflow-y-auto' : 'overflow-hidden'}`}>
            {body}
          </main>
        </div>
      </div>
    </FocusContext.Provider>
  )
}

interface Props {
  section: Section
  sections: Section[]
  catalog: Catalog
  search: Search
  onDemand: OnDemand
  onSectionChange: (section: Section) => void
  onOpen: (kind: Kind, work: WorkCard) => void
}

export function HomeScreen({ section, sections, catalog, search, onDemand, onSectionChange, onOpen }: Props) {
  const { ref, focusKey } = useFocusable({ focusKey: 'home' })
  const openWork = useCallback((work: WorkCard) => onOpen(catalog.kind, work), [onOpen, catalog.kind])
  const openResult = useCallback((work: SearchResult) => onOpen(work.type, work), [onOpen])

  const target = contentKey(section)
  const exitRight = target ? () => setFocus(target) : undefined

  const select = (next: Section) => {
    if (next === section) return
    rememberResult(null)
    onSectionChange(next)
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="relative h-screen overflow-hidden">
        {section === 'search' ? (
          <SearchScreen search={search} onOpen={openResult} />
        ) : section === 'saved' ? (
          <SavedScreen onOpen={openResult} />
        ) : section === 'demand' ? (
          <OnDemandScreen onDemand={onDemand} onOpen={openResult} />
        ) : (
          <HomeContent key={section} kind={section} catalog={catalog} onOpen={openWork} />
        )}
        <SideMenu section={section} sections={sections} onSelect={select} onExitRight={exitRight} />
      </div>
    </FocusContext.Provider>
  )
}
