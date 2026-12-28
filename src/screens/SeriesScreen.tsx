import { FocusContext, setFocus, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import type { Torrent, WorkCard } from '../api/types'
import { ActionButton } from '../components/ActionButton'
import { Backdrop } from '../components/Backdrop'
import { CastRow } from '../components/CastRow'
import { CopiesPanel } from '../components/CopiesPanel'
import { DetailInfo } from '../components/DetailInfo'
import { EpisodeStrip } from '../components/EpisodeStrip'
import { DownloadIcon, ListIcon, PlayIcon } from '../components/Icons'
import { Message } from '../components/Message'
import { ForgetResumeButton, RESTART_KEY, ResumeActions } from '../components/ResumeActions'
import { RESUME_KEY } from '../components/ResumeButton'
import { SeasonTabs } from '../components/SeasonTabs'
import { ActionsSkeleton, EpisodesSkeleton } from '../components/Skeletons'
import { StreamOverlay } from '../components/StreamOverlay'
import { SAVE_KEY, SaveButton } from '../components/SaveButton'
import { TrailerButton } from '../components/TrailerButton'
import { VERSIONS_KEY, VersionsButton } from '../components/VersionsButton'
import { useDownload } from '../hooks/useDownload'
import { useLift } from '../hooks/useLift'
import { useResumeEntry } from '../hooks/useResumeEntry'
import { useSeason } from '../hooks/useSeason'
import { useStream } from '../hooks/useStream'
import { useWork } from '../hooks/useWork'
import { progressOf, type ResumeEntry } from '../lib/continueWatching'
import { bestFirst, copyLabel, otherCopies, type CopySwitch } from '../lib/copies'
import { latestDownload, type Download } from '../lib/downloads'
import { copiesOfEpisode, episodeItems, firstOfSeason, groupSeasons, nextEpisode, type EpisodeItem, type EpisodeRef } from '../lib/episodes'
import { episodeLabel } from '../lib/format'
import { useBackHandler } from '../navigation/back'
import { DOWNLOAD_KEY, episodeKey, torrentKey } from '../navigation/focusKeys'
import type { NowPlaying } from './PlayerScreen'

interface Props {
  card: WorkCard
  next?: EpisodeRef
  switching?: CopySwitch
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

const WATCH_KEY = 'watch'
const COPIES_KEY = 'more-copies'

interface Choice {
  title: string
  copies: Torrent[]
  target: { season?: number; episode?: number } | null
  startAt?: number
  returnTo: string
}

const switchChoice = ({ copies, season, episode, startAt }: CopySwitch, title: string, returnTo: string): Choice => ({
  title: episode === undefined ? title : `Episódio ${episode}`,
  copies,
  target: season === undefined ? null : { season, episode },
  startAt,
  returnTo,
})

const episodeTitle = ({ episode, info }: EpisodeItem) => (episode === null ? 'Temporada completa' : [`Episódio ${episode}`, info?.title].filter(Boolean).join(' · '))

export function SeriesScreen({ card, next: autoplay, switching, onPlay, onInterrupted }: Props) {
  const { id } = card
  const { work, error, retry } = useWork('series', id)
  const seasons = useMemo(() => (work ? groupSeasons(work.torrents) : []), [work])
  const { resume, forget } = useResumeEntry('series', id)
  const placed = useRef(false)
  const [selected, setSelected] = useState<number | null>(switching?.season ?? null)
  const playing = useRef<Playing | null>(null)
  const { ref, focusKey } = useFocusable({ focusKey: 'series' })

  const [focusedEpisode, setFocusedEpisode] = useState<EpisodeItem | null>(null)
  const [choice, setChoice] = useState<Choice | null>(() => (switching ? switchChoice(switching, card.title, resume ? RESUME_KEY : WATCH_KEY) : null))

  const opening = seasons.find((season) => season.season > 0) ?? seasons[0]
  const current = seasons.find((season) => season.season === (selected ?? resume?.season)) ?? opening
  const info = useSeason(id, current?.season)
  const items = useMemo(() => (current && info ? episodeItems(current, info.episodes) : null), [current, info])
  const { ref: content, style: lift, reveal } = useLift()
  const resumed = resume && resume.season === current?.season ? items?.findIndex((item) => item.episode === resume.episode) : undefined
  const initialIndex = Math.max(0, resumed ?? 0)
  const shown = items && (items.find((item) => item === focusedEpisode) ?? items[initialIndex])
  const loose = useMemo(() => (work && !seasons.length ? bestFirst(work.torrents) : []), [work, seasons])
  const first = useMemo(() => opening && firstOfSeason(opening), [opening])

  const stream = useStream({ kind: 'series', workId: id }, ({ url, file, files, subtitles }) => {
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
      size: file?.size,
      skipIntro: current.skipIntro,
      subtitles,
      otherCopies: otherCopies(seasons.length ? copiesOfEpisode(seasons, season, episode) : loose, current.hash),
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
  const download = useDownload('series', id, overlayOpen)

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
    if (switching) return
    setFocus(resume ? RESUME_KEY : first || loose.length ? WATCH_KEY : SAVE_KEY)
  }, [work, resume, autoplay, switching, first, loose])

  function play(torrent: Torrent, key: string, season?: number, episode?: number, startAt = 0) {
    if (!torrent.infohash) return
    playing.current = { focusKey: key, hash: torrent.infohash, season, episode, startAt }
    const pack = episode === undefined
    stream.start(torrent.infohash, pack ? { season } : { season, episode }, pack)
  }

  function playFirst({ hash, season, episode }: EpisodeRef) {
    playing.current = { focusKey: WATCH_KEY, hash, season, episode, startAt: 0 }
    stream.start(hash, { season, episode })
  }

  function playItem(item: EpisodeItem, torrent: Torrent, key: string) {
    play(torrent, key, current?.season, item.episode ?? undefined)
  }

  function playChoice(torrent: Torrent) {
    const key = torrentKey(torrent.id)
    const target = choice?.target ?? { season: torrent.season ?? undefined, episode: torrent.episode ?? undefined }
    play(torrent, key, target.season, target.episode, choice?.startAt)
  }

  function closeChoice() {
    if (choice) setFocus(choice.returnTo)
    setChoice(null)
  }

  function continueFrom(entry: ResumeEntry, fromStart = false) {
    const season = present(entry.season)
    const episode = present(entry.episode)
    playing.current = { focusKey: fromStart ? RESTART_KEY : RESUME_KEY, hash: entry.hash, season, episode, startAt: fromStart ? 0 : entry.position }
    stream.start(entry.hash, { season, episode })
  }

  function watchDownload(entry: Download) {
    playing.current = { focusKey: DOWNLOAD_KEY, hash: entry.hash, ...entry.want, startAt: 0 }
    stream.watchDownload(entry)
  }

  function forgetResume() {
    forget()
    setFocus(SAVE_KEY)
  }

  function closeOverlay(action: () => void) {
    action()
    onInterrupted()
    const vanished = playing.current?.focusKey === DOWNLOAD_KEY && !latestDownload({ kind: 'series', workId: id })
    if (playing.current) setFocus(vanished ? SAVE_KEY : playing.current.focusKey)
  }

  const interrupted = Boolean(error) || (overlayOpen && stream.state.phase !== 'loading')
  useEffect(() => {
    if (interrupted) onInterrupted()
  }, [interrupted, onInterrupted])

  useBackHandler(() => closeOverlay(stream.close), overlayOpen)

  if (error) return <Message fullScreen title="Não foi possível abrir a série" detail={error} action={{ label: 'Tentar de novo', onPress: retry }} />

  const actions = work ? (
    <>
      {resume && <ResumeActions entry={resume} autoFocus={false} onResume={() => continueFrom(resume)} onRestart={() => continueFrom(resume, true)} />}
      {!resume && first && (
        <ActionButton focusKey={WATCH_KEY} icon={<PlayIcon className="h-7 w-7" />} label="Assistir" detail={episodeLabel(first.season, first.episode)} primary onPress={() => playFirst(first)} />
      )}
      {!resume && !first && loose.length > 0 && (
        <ActionButton
          focusKey={WATCH_KEY}
          icon={<PlayIcon className="h-7 w-7" />}
          label="Assistir"
          detail={copyLabel(loose[0])}
          primary
          onPress={() => play(loose[0], WATCH_KEY, loose[0].season ?? undefined, loose[0].episode ?? undefined)}
        />
      )}
      {download && (
        <ActionButton
          focusKey={DOWNLOAD_KEY}
          icon={<DownloadIcon className="h-7 w-7" />}
          label={download.label}
          detail={[episodeLabel(download.want.season, download.want.episode), download.detail].filter(Boolean).join(' · ')}
          onPress={() => watchDownload(download)}
        />
      )}
      {loose.length > 1 && (
        <ActionButton
          focusKey={COPIES_KEY}
          icon={<ListIcon className="h-7 w-7" />}
          label="Mais opções"
          detail={`${loose.length} cópias`}
          onPress={() => setChoice({ title: work.title, copies: loose, target: null, returnTo: COPIES_KEY })}
        />
      )}
      <SaveButton kind="series" work={work} />
      {work.trailer && <TrailerButton url={work.trailer} title={work.title} />}
      {resume && <ForgetResumeButton onPress={forgetResume} />}
    </>
  ) : (
    <ActionsSkeleton />
  )

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="relative h-screen overflow-hidden">
        <Backdrop src={(work ?? card).backdrop} />

        <div
          className="relative flex h-full flex-col pt-12 transition-transform duration-300 ease-out will-change-transform"
          ref={content}
          style={lift}
        >
          <div className="px-20">
            <DetailInfo work={work ?? card} actions={actions} />
          </div>

          {(!work || current) && (
            <div className="mt-7">
              {current ? <SeasonTabs seasons={seasons.map((season) => season.season)} selected={current.season} onPick={setSelected} /> : <div className="h-12" />}
              <div className="mt-2">
                {current && items ? (
                  <EpisodeStrip
                    key={current.season}
                    season={current.season}
                    items={items}
                    initialIndex={initialIndex}
                    fallback={work?.backdrop ?? null}
                    watching={resume && !resume.upNext && resume.season === current.season && resume.episode !== null ? { episode: resume.episode, progress: progressOf(resume) } : null}
                    onSelect={(item) => playItem(item, item.copies[0], episodeKey(current.season, item.episode))}
                    onFocusItem={setFocusedEpisode}
                  />
                ) : (
                  <EpisodesSkeleton />
                )}
              </div>
              {shown && (
                <div className="mt-3">
                  <VersionsButton copies={shown.copies} onPress={() => setChoice({ title: episodeTitle(shown), copies: shown.copies, target: { season: current?.season, episode: shown.episode ?? undefined }, returnTo: VERSIONS_KEY })} />
                </div>
              )}
              {info && info.cast.length > 0 && (
                <div className="mt-6">
                  <CastRow cast={info.cast} onReveal={reveal} />
                </div>
              )}
            </div>
          )}
        </div>

        {work && choice && <CopiesPanel title={choice.title} copies={choice.copies} onSelect={playChoice} onClose={closeChoice} />}

        {stream.state.phase !== 'idle' && (
          <StreamOverlay
            work={work ?? card}
            state={stream.state}
            torrents={work?.torrents ?? []}
            onClose={() => closeOverlay(stream.close)}
            onCancelDownload={() => closeOverlay(stream.cancelDownload)}
            onChoose={stream.choose}
            onConfirmRatio={stream.confirmRatio}
          />
        )}
      </div>
    </FocusContext.Provider>
  )
}
