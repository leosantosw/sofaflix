import { FocusContext, setFocus, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useRef } from 'react'
import type { Torrent } from '../api/types'
import { Backdrop } from '../components/Backdrop'
import { BackButton } from '../components/BackButton'
import { DetailInfo } from '../components/DetailInfo'
import { Message } from '../components/Message'
import { ForgetResumeButton, RESTART_KEY, ResumeActions } from '../components/ResumeActions'
import { RESUME_KEY } from '../components/ResumeButton'
import { FullScreenSpinner } from '../components/Spinner'
import { StreamOverlay } from '../components/StreamOverlay'
import { TorrentRow } from '../components/TorrentRow'
import { SAVE_KEY, SaveButton } from '../components/SaveButton'
import { TrailerButton } from '../components/TrailerButton'
import { useResumeEntry } from '../hooks/useResumeEntry'
import { useStream } from '../hooks/useStream'
import { useWork } from '../hooks/useWork'
import type { ResumeEntry } from '../lib/continueWatching'
import { byAvailability } from '../lib/episodes'
import { useBackHandler } from '../navigation/back'
import { torrentKey } from '../navigation/focusKeys'
import type { NowPlaying } from './PlayerScreen'

interface Props {
  id: number
  onPlay: (url: string, info: NowPlaying) => void
}

export function MovieScreen({ id, onPlay }: Props) {
  const { work, error, retry } = useWork('movie', id)
  const { resume, forget } = useResumeEntry('movie', id)
  const chosen = useRef<{ hash: string; resolution: string | null; startAt: number } | null>(null)
  const stream = useStream((url) => {
    const pick = chosen.current
    if (!work || !pick) return
    const subtitle = [work.year, pick.resolution].filter(Boolean).join(' · ') || null
    onPlay(url, {
      title: work.title,
      subtitle,
      startAt: pick.startAt,
      resume: { kind: 'movie', workId: id, title: work.title, poster: work.poster, backdrop: work.backdrop, logo: work.logo, hash: pick.hash, season: null, episode: null, label: subtitle },
    })
  })
  const returnFocus = useRef<string | null>(null)
  const { ref, focusKey } = useFocusable({ focusKey: 'movie' })
  const overlayOpen = stream.state.phase !== 'idle'

  function play(torrent: Torrent) {
    if (!torrent.infohash) return
    chosen.current = { hash: torrent.infohash, resolution: torrent.resolution, startAt: 0 }
    returnFocus.current = torrentKey(torrent.id)
    stream.start(torrent.infohash)
  }

  function continueFrom(entry: ResumeEntry, fromStart = false) {
    const torrent = work?.torrents.find((item) => item.infohash?.toLowerCase() === entry.hash.toLowerCase())
    chosen.current = { hash: entry.hash, resolution: torrent?.resolution ?? null, startAt: fromStart ? 0 : entry.position }
    returnFocus.current = fromStart ? RESTART_KEY : RESUME_KEY
    stream.start(entry.hash)
  }

  function forgetResume() {
    forget()
    setFocus(SAVE_KEY)
  }

  function closeOverlay(action: () => void) {
    action()
    if (returnFocus.current) setFocus(returnFocus.current)
  }

  useBackHandler(() => closeOverlay(stream.close), overlayOpen)

  if (error) return <Message fullScreen title="Não foi possível abrir o filme" detail={error} action={{ label: 'Tentar de novo', onPress: retry }} />
  if (!work) return <FullScreenSpinner label="Carregando…" />

  const copies = [...work.torrents].sort(byAvailability)

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="relative h-screen overflow-hidden">
        <Backdrop src={work.backdrop} />
        <BackButton />

        <div className="relative flex h-full gap-16 px-20 pb-16 pt-24">
          <DetailInfo
            work={work}
            actions={
              <>
                {resume && <ResumeActions entry={resume} autoFocus onResume={() => continueFrom(resume)} onRestart={() => continueFrom(resume, true)} />}
                <SaveButton kind="movie" work={work} />
                {work.trailer && <TrailerButton url={work.trailer} title={work.title} />}
                {resume && <ForgetResumeButton onPress={forgetResume} />}
              </>
            }
          />

          <div className="flex min-w-0 flex-1 flex-col">
            <h2 className="mb-4 text-lg font-semibold uppercase tracking-widest text-zinc-500">Assistir</h2>
            {copies.length > 0 ? (
              <div className="no-scrollbar flex min-h-0 flex-col gap-3 overflow-y-auto pb-4">
                {copies.map((torrent, index) => (
                  <TorrentRow key={torrent.id} torrent={torrent} title={work.title} autoFocus={!resume && index === 0} onSelect={play} />
                ))}
              </div>
            ) : (
              <p className="text-xl text-zinc-400">Nenhuma cópia disponível no momento.</p>
            )}
          </div>
        </div>

        {stream.state.phase !== 'idle' && (
          <StreamOverlay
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
