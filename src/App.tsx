import { useCallback, useEffect, useState } from 'react'
import type { Kind, WorkCard } from './api/types'
import { LoadingCover, type CoverWork } from './components/LoadingCover'
import { ExitDialog } from './components/ExitDialog'
import { useCatalog } from './hooks/useCatalog'
import { useOnDemand } from './hooks/useOnDemand'
import { useSearch } from './hooks/useSearch'
import { useServerCache } from './hooks/useServerCache'
import type { EpisodeRef } from './lib/episodes'
import { hideSplash } from './lib/splash'
import type { Section } from './navigation/focusKeys'
import { useBackHandler } from './navigation/back'
import { HomeScreen } from './screens/HomeScreen'
import { MovieScreen } from './screens/MovieScreen'
import { PlayerScreen, type NowPlaying } from './screens/PlayerScreen'
import { SeriesScreen } from './screens/SeriesScreen'

type Route =
  | { screen: 'home' }
  | { screen: 'detail'; kind: Kind; card: WorkCard; next?: EpisodeRef }
  | ({ screen: 'player'; url: string } & NowPlaying)

const played = (route: Route): Route => (route.screen === 'detail' ? { ...route, next: undefined } : route)

export default function App() {
  const [section, setSection] = useState<Section>('movie')
  const splitsByCache = useServerCache()
  const instantOnly = splitsByCache === true
  const movies = useCatalog('movie', section === 'movie', splitsByCache)
  const series = useCatalog('series', section === 'series', splitsByCache)
  const onDemand = useOnDemand(instantOnly && section === 'demand')
  const search = useSearch(section === 'search')
  const sections: Section[] = instantOnly ? ['movie', 'series', 'demand', 'search'] : ['movie', 'series', 'search']
  const [stack, setStack] = useState<Route[]>([{ screen: 'home' }])
  const [exiting, setExiting] = useState(false)
  const [cover, setCover] = useState<{ work: CoverWork; leaving: boolean } | null>(null)
  const route = stack[stack.length - 1]

  const push = useCallback((next: Route) => setStack((current) => [...current, next]), [])
  const uncover = useCallback(() => setCover((current) => current && { ...current, leaving: true }), [])
  const back = useCallback(() => {
    setStack((current) => current.slice(0, -1))
    setCover(null)
  }, [])
  const play = useCallback((url: string, info: NowPlaying) => setStack((current) => [...current.map(played), { screen: 'player', url, ...info }]), [])
  const playNext = (next: EpisodeRef) => {
    if (route.screen === 'player') setCover({ work: { title: route.title, logo: route.resume?.logo, backdrop: route.resume?.backdrop }, leaving: false })
    setStack((current) => current.slice(0, -1).map((item, index, all) => (item.screen === 'detail' && index === all.length - 1 ? { ...item, next } : item)))
  }
  const open = useCallback((kind: Kind, card: WorkCard) => push({ screen: 'detail', kind, card }), [push])

  const settled = movies.status === 'ready' || movies.status === 'error'
  useEffect(() => {
    if (settled) hideSplash()
  }, [settled])

  useBackHandler(() => (stack.length > 1 ? back() : setExiting(true)))
  const cancelExit = useCallback(() => setExiting(false), [])

  function renderScreen() {
    if (route.screen === 'player') {
      const { url, title, subtitle, subtitles, resume, startAt, size, skipIntro } = route
      return (
        <PlayerScreen
          url={url}
          title={title}
          subtitle={subtitle}
          subtitles={subtitles}
          resume={resume}
          startAt={startAt}
          size={size}
          skipIntro={skipIntro}
          onReady={uncover}
          onExit={back}
          onNext={playNext}
        />
      )
    }

    if (route.screen === 'detail') {
      return route.kind === 'series' ? (
        <SeriesScreen key={route.card.id} card={route.card} next={route.next} onPlay={play} onInterrupted={uncover} />
      ) : (
        <MovieScreen key={route.card.id} card={route.card} onPlay={play} onOpen={open} />
      )
    }

    return (
      <>
        <HomeScreen
          section={section}
          catalog={section === 'series' ? series : movies}
          search={search}
          onDemand={onDemand}
          sections={sections}
          onSectionChange={setSection}
          onOpen={open}
        />
        {exiting && <ExitDialog onExit={() => window.close()} onCancel={cancelExit} />}
      </>
    )
  }

  return (
    <>
      {renderScreen()}
      {cover && (
        <div className="fixed inset-0 z-50">
          <LoadingCover work={cover.work} message="Carregando…" leaving={cover.leaving} onGone={() => setCover(null)} />
        </div>
      )}
    </>
  )
}
