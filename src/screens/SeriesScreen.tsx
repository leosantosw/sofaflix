import { FocusContext, setFocus, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import type { Torrent, WorkCard } from '../api/types'
import { Backdrop } from '../components/Backdrop'
import { DetailInfo } from '../components/DetailInfo'
import { EpisodeRow } from '../components/EpisodeRow'
import { Message } from '../components/Message'
import { ForgetResumeButton, RESTART_KEY, ResumeActions } from '../components/ResumeActions'
import { RESUME_KEY } from '../components/ResumeButton'
import { SeasonTabs } from '../components/SeasonTabs'
import { EpisodesSkeleton } from '../components/Skeletons'
import { StreamOverlay } from '../components/StreamOverlay'
import { TorrentRow } from '../components/TorrentRow'
import { SAVE_KEY, SaveButton } from '../components/SaveButton'
import { TrailerButton } from '../components/TrailerButton'
import { useResumeEntry } from '../hooks/useResumeEntry'
import { useStream } from '../hooks/useStream'
import { useWork } from '../hooks/useWork'
import type { ResumeEntry } from '../lib/continueWatching'
import { byAvailability, groupSeasons, nextEpisode, type EpisodeRef, type Season } from '../lib/episodes'
import { episodeLabel } from '../lib/format'
import { useBackHandler } from '../navigation/back'
import { copyKey, torrentKey } from '../navigation/focusKeys'
import type { NowPlaying } from './PlayerScreen'

interface Props {
  card: WorkCard
  next?: EpisodeRef
  onPlay: (url: string, info: NowPlaying) => void
  onInterrupted: () => void
}

interface Playing {
  focusKey: string
  hash: string
  season?: number
  episode?: number
  startAt: number
  skipIntro?: boolean
}

const present = (value: number | null | undefined) => (value === null || value === undefined ? undefined : value)

function packLabel(torrent: Torrent) {
  const end = torrent.seasonEnd
  return end && end !== torrent.season ? `Temporadas ${torrent.season}–${end}` : 'Temporada completa'
}

function firstCopyKey(season: Season | undefined) {
  if (!season) return null
  const [pack] = season.packs
  if (pack) return copyKey(season.season, 'pack', pack.id)
  const [first] = season.episodes
  return first ? copyKey(season.season, first.episode, first.torrents[0].id) : null
}

export function SeriesScreen({ card, next: autoplay, onPlay, onInterrupted }: Props) {
  const { id } = card
  const { work, error, retry } = useWork('series', id)
  const seasons = useMemo(() => (work ? groupSeasons(work.torrents) : []), [work])
  const { resume, forget } = useResumeEntry('series', id)
  const placed = useRef(false)
  const [selected, setSelected] = useState<number | null>(null)
  const playing = useRef<Playing | null>(null)
  const { ref, focusKey } = useFocusable({ focusKey: 'series' })

  const current = seasons.find((season) => season.season === (selected ?? resume?.season)) ?? seasons[0]

  const stream = useStream(({ url, file, files, subtitles }) => {
    const current = playing.current
    if (!work || !current) return
    const season = present(file?.season) ?? current.season
    const episode = present(file?.episode) ?? current.episode
    const copy = work.torrents.find((torrent) => torrent.infohash?.toLowerCase() === current.hash.toLowerCase())
    const next =
      season !== undefined && episode !== undefined ? nextEpisode(seasons, { hash: current.hash, season, episode }, files, copy) : null
    const parts = [season !== undefined ? `Temporada ${season}` : null, episode !== undefined ? `Episódio ${episode}` : null]
    onPlay(url, {
      title: work.title,
      subtitle: parts.filter(Boolean).join(' · ') || null,
      startAt: current.startAt,
      skipIntro: current.skipIntro,
      subtitles,
      resume: {
        kind: 'series',
        workId: id,
        title: work.title,
        poster: work.poster,
        backdrop: work.backdrop,
        logo: work.logo,
        hash: current.hash,
        season: season ?? null,
        episode: episode ?? null,
        label: episodeLabel(season, episode) || null,
        next,
      },
    })
  })
  const overlayOpen = stream.state.phase !== 'idle'

  const startNext = useEffectEvent((episode: EpisodeRef) => {
    playing.current = { focusKey: RESUME_KEY, ...episode, startAt: 0, skipIntro: true }
    stream.start(episode.hash, { season: episode.season, episode: episode.episode })
  })

  useEffect(() => {
    if (!work || placed.current) return
    placed.current = true
    if (autoplay) {
      startNext(autoplay)
      return
    }
    if (resume) {
      setFocus(RESUME_KEY)
      return
    }
    const target = seasons.length ? firstCopyKey(seasons[0]) : work.torrents[0] ? torrentKey(work.torrents[0].id) : null
    if (target) setFocus(target)
  }, [work, seasons, resume, autoplay])

  function play(torrent: Torrent, key: string, season?: number, episode?: number) {
    if (!torrent.infohash) return
    playing.current = { focusKey: key, hash: torrent.infohash, season, episode, startAt: 0 }
    const pack = episode === undefined
    stream.start(torrent.infohash, pack ? { season } : { season, episode }, pack)
  }

  function continueFrom(entry: ResumeEntry, fromStart = false) {
    const season = present(entry.season)
    const episode = present(entry.episode)
    playing.current = { focusKey: fromStart ? RESTART_KEY : RESUME_KEY, hash: entry.hash, season, episode, startAt: fromStart ? 0 : entry.position }
    stream.start(entry.hash, { season, episode })
  }

  function forgetResume() {
    forget()
    setFocus(SAVE_KEY)
  }

  function closeOverlay(action: () => void) {
    action()
    onInterrupted()
    if (playing.current) setFocus(playing.current.focusKey)
  }

  const interrupted = Boolean(error) || (overlayOpen && stream.state.phase !== 'loading')
  useEffect(() => {
    if (interrupted) onInterrupted()
  }, [interrupted, onInterrupted])

  useBackHandler(() => closeOverlay(stream.close), overlayOpen)

  if (error) return <Message fullScreen title="Não foi possível abrir a série" detail={error} action={{ label: 'Tentar de novo', onPress: retry }} />

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="relative h-screen overflow-hidden">
        <Backdrop src={(work ?? card).backdrop} />

        <div className="relative flex h-full gap-16 px-20 pb-16 pt-24">
          <DetailInfo
            work={work ?? card}
            actions={
              work && (
              <>
                {resume && <ResumeActions entry={resume} autoFocus={false} onResume={() => continueFrom(resume)} onRestart={() => continueFrom(resume, true)} />}
                <SaveButton kind="series" work={work} />
                {work.trailer && <TrailerButton url={work.trailer} title={work.title} />}
                {resume && <ForgetResumeButton onPress={forgetResume} />}
              </>
              )
            }
          />

          <div className="flex min-w-0 flex-1 flex-col">
            {!work ? (
              <EpisodesSkeleton />
            ) : current ? (
              <>
                <div>
                  <SeasonTabs seasons={seasons.map((season) => season.season)} selected={current.season} onPick={setSelected} />
                </div>
                <div className="no-scrollbar mt-6 flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-6">
                  {current.packs.length > 0 && (
                    <EpisodeRow
                      key={`${current.season}-pack`}
                      season={current.season}
                      episode="pack"
                      label={packLabel(current.packs[0])}
                      detail="Escolha o episódio ao abrir"
                      torrents={current.packs}
                      onSelect={(torrent, key) => play(torrent, key, current.season)}
                    />
                  )}
                  {current.episodes.map(({ episode, torrents }) => (
                    <EpisodeRow
                      key={`${current.season}-${episode}`}
                      season={current.season}
                      episode={episode}
                      label={`Episódio ${episode}`}
                      torrents={torrents}
                      onSelect={(torrent, key) => play(torrent, key, current.season, episode)}
                    />
                  ))}
                </div>
              </>
            ) : (
              <div className="no-scrollbar mt-8 flex min-h-0 flex-col gap-3 overflow-y-auto pb-6">
                {[...work.torrents].sort(byAvailability).map((torrent) => (
                  <TorrentRow
                    key={torrent.id}
                    torrent={torrent}
                    title={work.title}
                    autoFocus={false}
                    onSelect={(chosen) => play(chosen, torrentKey(chosen.id), chosen.season ?? undefined, chosen.episode ?? undefined)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {stream.state.phase !== 'idle' && (
          <StreamOverlay
            work={work ?? card}
            state={stream.state}
            onClose={() => closeOverlay(stream.close)}
            onCancelDownload={() => closeOverlay(stream.cancelDownload)}
            onChoose={stream.choose}
          />
        )}
      </div>
    </FocusContext.Provider>
  )
}
