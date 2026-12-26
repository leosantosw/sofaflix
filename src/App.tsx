import { useCallback, useState } from 'react'
import type { Kind } from './api/types'
import { ExitDialog } from './components/ExitDialog'
import { useCatalog } from './hooks/useCatalog'
import { useOnDemand } from './hooks/useOnDemand'
import { useSearch } from './hooks/useSearch'
import { useServerCache } from './hooks/useServerCache'
import type { Section } from './navigation/focusKeys'
import { useBackHandler } from './navigation/back'
import { HomeScreen } from './screens/HomeScreen'
import { MovieScreen } from './screens/MovieScreen'
import { PlayerScreen, type NowPlaying } from './screens/PlayerScreen'
import { SeriesScreen } from './screens/SeriesScreen'

type Route =
  | { screen: 'home' }
  | { screen: 'detail'; kind: Kind; id: number }
  | ({ screen: 'player'; url: string } & NowPlaying)

export default function App() {
  const [section, setSection] = useState<Section>('movie')
  const splitsByCache = useServerCache()
  const ready = splitsByCache !== null
  const instantOnly = splitsByCache === true
  const movies = useCatalog('movie', ready && section === 'movie', instantOnly)
  const series = useCatalog('series', ready && section === 'series', instantOnly)
  const onDemand = useOnDemand(instantOnly && section === 'demand')
  const search = useSearch(section === 'search')
  const sections: Section[] = instantOnly ? ['movie', 'series', 'demand', 'search'] : ['movie', 'series', 'search']
  const [stack, setStack] = useState<Route[]>([{ screen: 'home' }])
  const [exiting, setExiting] = useState(false)
  const route = stack[stack.length - 1]

  const push = useCallback((next: Route) => setStack((current) => [...current, next]), [])
  const back = useCallback(() => setStack((current) => current.slice(0, -1)), [])
  const play = useCallback((url: string, info: NowPlaying) => push({ screen: 'player', url, ...info }), [push])
  const open = useCallback((kind: Kind, id: number) => push({ screen: 'detail', kind, id }), [push])

  useBackHandler(() => (stack.length > 1 ? back() : setExiting(true)))
  const cancelExit = useCallback(() => setExiting(false), [])

  if (route.screen === 'player') {
    const { url, title, subtitle, subtitles, resume, startAt } = route
    return <PlayerScreen url={url} title={title} subtitle={subtitle} subtitles={subtitles} resume={resume} startAt={startAt} onExit={back} />
  }

  if (route.screen === 'detail') {
    return route.kind === 'series' ? (
      <SeriesScreen key={route.id} id={route.id} onPlay={play} />
    ) : (
      <MovieScreen key={route.id} id={route.id} onPlay={play} />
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
