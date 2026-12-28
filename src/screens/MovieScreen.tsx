import { FocusContext, setFocus, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useCallback, useMemo, useRef, useState } from 'react'
import type { Kind, Torrent, WorkCard } from '../api/types'
import { ActionButton } from '../components/ActionButton'
import { Backdrop } from '../components/Backdrop'
import { CastRow } from '../components/CastRow'
import { CopiesPanel } from '../components/CopiesPanel'
import { DetailInfo } from '../components/DetailInfo'
import { DownloadIcon, ListIcon, PlayIcon } from '../components/Icons'
import { Message } from '../components/Message'
import { ForgetResumeButton, RESTART_KEY, ResumeActions } from '../components/ResumeActions'
import { RESUME_KEY } from '../components/ResumeButton'
import { SAVE_KEY, SaveButton } from '../components/SaveButton'
import { SimilarRow } from '../components/SimilarRow'
import { ActionsSkeleton, CastSkeleton } from '../components/Skeletons'
import { StreamOverlay } from '../components/StreamOverlay'
import { TrailerButton } from '../components/TrailerButton'
import { useDownload } from '../hooks/useDownload'
import { useLift } from '../hooks/useLift'
import { useMovieCast } from '../hooks/useMovieCast'
import { useResumeEntry } from '../hooks/useResumeEntry'
import { useSimilar } from '../hooks/useSimilar'
import { useStream } from '../hooks/useStream'
import { useWork } from '../hooks/useWork'
import type { ResumeEntry } from '../lib/continueWatching'
import { bestFirst, copyLabel, otherCopies, type CopySwitch } from '../lib/copies'
import { latestDownload, type Download } from '../lib/downloads'
import { useBackHandler } from '../navigation/back'
import { DOWNLOAD_KEY, torrentKey } from '../navigation/focusKeys'
import type { NowPlaying } from './PlayerScreen'

const WATCH_KEY = 'watch'
const COPIES_KEY = 'more-copies'

interface Props {
  card: WorkCard
  switching?: CopySwitch
  onPlay: (url: string, info: NowPlaying) => void
  onOpen: (kind: Kind, work: WorkCard) => void
}

export function MovieScreen({ card, switching, onPlay, onOpen }: Props) {
  const { id } = card
  const { work, error, retry } = useWork('movie', id)
  const copies = useMemo(() => bestFirst(work?.torrents ?? []), [work])
  const similar = useSimilar('movie', id)
  const cast = useMovieCast(id)
  const { ref: content, style: lift, reveal } = useLift()
  const { resume, forget } = useResumeEntry('movie', id)
  const [choosing, setChoosing] = useState(Boolean(switching))
  const chosen = useRef<{ hash: string; resolution: string | null; startAt: number } | null>(null)
  const stream = useStream({ kind: 'movie', workId: id }, ({ url, file, subtitles }) => {
    const pick = chosen.current
    if (!work || !pick) return
    const subtitle = [work.year, pick.resolution].filter(Boolean).join(' · ') || null
    onPlay(url, {
      title: work.title,
      subtitle,
      startAt: pick.startAt,
      size: file?.size,
      subtitles,
      otherCopies: otherCopies(copies, pick.hash),
      resume: { kind: 'movie', workId: id, title: work.title, poster: work.poster, backdrop: work.backdrop, logo: work.logo, hash: pick.hash, season: null, episode: null, label: subtitle },
    })
  })
  const returnFocus = useRef<string | null>(null)
  const { ref, focusKey } = useFocusable({ focusKey: 'movie' })
  const overlayOpen = stream.state.phase !== 'idle'
  const download = useDownload('movie', id, overlayOpen)
  const openSimilar = useCallback((other: WorkCard) => onOpen('movie', other), [onOpen])

  function play(torrent: Torrent, from: string, startAt = 0) {
    if (!torrent.infohash) return
    chosen.current = { hash: torrent.infohash, resolution: torrent.resolution, startAt }
    returnFocus.current = from
    stream.start(torrent.infohash)
  }

  function continueFrom(entry: ResumeEntry, fromStart = false) {
    const torrent = work?.torrents.find((item) => item.infohash?.toLowerCase() === entry.hash.toLowerCase())
    chosen.current = { hash: entry.hash, resolution: torrent?.resolution ?? null, startAt: fromStart ? 0 : entry.position }
    returnFocus.current = fromStart ? RESTART_KEY : RESUME_KEY
    stream.start(entry.hash)
  }

  function watchDownload(entry: Download) {
    const torrent = work?.torrents.find((item) => item.infohash?.toLowerCase() === entry.hash.toLowerCase())
    chosen.current = { hash: entry.hash, resolution: torrent?.resolution ?? null, startAt: 0 }
    returnFocus.current = DOWNLOAD_KEY
    stream.watchDownload(entry)
  }

  function forgetResume() {
    forget()
    setFocus(SAVE_KEY)
  }

  function closeCopies() {
    setChoosing(false)
    setFocus(COPIES_KEY)
  }

  function closeOverlay(action: () => void) {
    action()
    const vanished = returnFocus.current === DOWNLOAD_KEY && !latestDownload({ kind: 'movie', workId: id })
    if (returnFocus.current) setFocus(vanished ? SAVE_KEY : returnFocus.current)
  }

  useBackHandler(() => closeOverlay(stream.close), overlayOpen)

  if (error) return <Message fullScreen title="Não foi possível abrir o filme" detail={error} action={{ label: 'Tentar de novo', onPress: retry }} />

  const [best] = copies
  const hasCast = cast === null || cast.length > 0

  const actions = work ? (
    <>
      {resume && <ResumeActions entry={resume} autoFocus onResume={() => continueFrom(resume)} onRestart={() => continueFrom(resume, true)} />}
      {!resume && best && (
        <ActionButton focusKey={WATCH_KEY} icon={<PlayIcon className="h-7 w-7" />} label="Assistir" detail={copyLabel(best)} primary autoFocus onPress={() => play(best, WATCH_KEY)} />
      )}
      {download && (
        <ActionButton focusKey={DOWNLOAD_KEY} icon={<DownloadIcon className="h-7 w-7" />} label={download.label} detail={download.detail} onPress={() => watchDownload(download)} />
      )}
      {copies.length > 1 && (
        <ActionButton focusKey={COPIES_KEY} icon={<ListIcon className="h-7 w-7" />} label="Mais opções" detail={`${copies.length} cópias`} onPress={() => setChoosing(true)} />
      )}
      <SaveButton kind="movie" work={work} autoFocus={!resume && !best} />
      {work.trailer && <TrailerButton url={work.trailer} title={work.title} />}
      {resume && <ForgetResumeButton onPress={forgetResume} />}
      {!best && <p className="self-center text-2xl text-zinc-400">Nenhuma cópia disponível no momento.</p>}
    </>
  ) : (
    <ActionsSkeleton />
  )

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="relative h-screen overflow-hidden">
        <Backdrop src={(work ?? card).backdrop} />

        <div
          className={`relative flex h-full flex-col pt-12 transition-transform duration-300 ease-out will-change-transform ${hasCast ? '' : 'justify-between'}`}
          ref={content}
          style={hasCast ? lift : undefined}
        >
          <div className="px-20">
            <DetailInfo work={work ?? card} actions={actions} />
          </div>
          {hasCast && <div className="mt-9 shrink-0">{cast ? <CastRow cast={cast} onReveal={reveal} /> : <CastSkeleton />}</div>}
          <div className={`ml-8 shrink-0 ${hasCast ? 'mt-4' : '-mb-7'}`}>
            {similar.length > 0 && <SimilarRow kind="movie" works={similar} onSelect={openSimilar} onReveal={reveal} />}
          </div>
        </div>

        {work && choosing && (
          <CopiesPanel
            title={work.title}
            copies={switching?.copies ?? copies}
            onSelect={(torrent) => play(torrent, torrentKey(torrent.id), switching?.startAt)}
            onClose={closeCopies}
          />
        )}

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
