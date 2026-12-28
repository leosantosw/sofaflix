import { useCallback, useEffect, useRef, useState } from 'react'
import { freshStreamUrl } from '../api/debrid'
import type { SubtitleFile, Torrent } from '../api/types'
import { BackButton } from '../components/BackButton'
import { LoadingCover } from '../components/LoadingCover'
import { OpenExternalIcon, PauseIcon, PlayIcon, SpeakerIcon } from '../components/Icons'
import { MissingSoundDialog } from '../components/player/MissingSoundDialog'
import { PlaybackFailureNotice } from '../components/player/PlaybackFailureNotice'
import { PlayerActions } from '../components/player/PlayerActions'
import { PlayerControls } from '../components/player/PlayerControls'
import { PlayerMenu } from '../components/player/PlayerMenu'
import { PlayerToast } from '../components/player/PlayerToast'
import { PointerButton } from '../components/player/PointerButton'
import { SkipButton } from '../components/player/SkipButton'
import { useAudioTracks } from '../hooks/player/useAudioTracks'
import { useFullscreen } from '../hooks/player/useFullscreen'
import { useMissingSound } from '../hooks/player/useMissingSound'
import { usePlayerHud } from '../hooks/player/usePlayerHud'
import { usePlayerKeys } from '../hooks/player/usePlayerKeys'
import { usePlayerMenu } from '../hooks/player/usePlayerMenu'
import { useSkipOffer } from '../hooks/player/useSkipOffer'
import { useResumeTracker } from '../hooks/player/useResumeTracker'
import { useSubtitles } from '../hooks/player/useSubtitles'
import { useVideo } from '../hooks/player/useVideo'
import type { EpisodeRef } from '../lib/episodes'
import type { ResumeTarget } from '../lib/continueWatching'
import { prepareStream } from '../lib/preparedStream'
import { downloadPlaylist } from '../lib/vlc'
import { isWebOS } from '../lib/webos'
import { useBackHandler } from '../navigation/back'

const SEEK_S = 10
const JUMP_S = 30

const refresherFor = (resume?: ResumeTarget) =>
  resume ? () => freshStreamUrl(resume.hash, { season: resume.season ?? undefined, episode: resume.episode ?? undefined }) : undefined

export interface NowPlaying {
  title: string
  subtitle?: string | null
  subtitles?: SubtitleFile[]
  resume?: ResumeTarget
  startAt?: number
  size?: number | null
  skipIntro?: boolean
  otherCopies?: Torrent[]
}

interface Props extends NowPlaying {
  url: string
  onReady: () => void
  onExit: () => void
  onNext: (next: EpisodeRef) => void
  onSwitchCopy: (startAt: number) => void
}

export function PlayerScreen({ url, title, subtitle, subtitles: files, resume, startAt, size, skipIntro = false, otherCopies = [], onReady, onExit, onNext, onSwitchCopy }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const desktop = !isWebOS()
  const progress = useResumeTracker(ref, resume)
  const exit = useCallback(() => {
    progress.save()
    onExit()
  }, [progress, onExit])
  const next = resume?.next
  const playNext = () => {
    if (!next) return exit()
    progress.finish()
    onNext(next)
  }
  const refreshUrl = refresherFor(resume)
  const { state, toggle, jump, seekTo } = useVideo(ref, { url, startAt, size, onEnded: playNext, refreshUrl })
  const audio = useAudioTracks(ref, url)
  const sound = useMissingSound(ref, url, toggle)
  const subtitles = useSubtitles(ref, url, files)
  const hud = usePlayerHud(state.playing)
  const fullscreen = useFullscreen(root, desktop)
  const [vlcOpened, setVlcOpened] = useState(0)
  const [overControls, setOverControls] = useState(false)
  const [cover, setCover] = useState<'shown' | 'leaving' | 'gone'>('shown')
  if (cover === 'shown' && state.playing && !state.loading) setCover('leaving')

  const ready = cover !== 'shown' || state.failure !== null
  useEffect(() => {
    if (ready) onReady()
  }, [ready, onReady])

  useBackHandler(exit)
  const menu = usePlayerMenu({ audio, subtitles })
  const visible = menu.opened !== 'style' && (hud.visible || !menu.seeking || overControls)

  const skip = useSkipOffer(state, resume, hud.visible)
  const offer = menu.seeking && !sound.missing ? skip.offer : null
  const countingDown = Boolean(offer) && skip.countingDown
  useBackHandler(skip.dismiss, countingDown)

  const ending = skip.offer !== null && skip.offer.kind !== 'intro'
  useEffect(() => {
    if (ending && next) prepareStream(next.hash, { season: next.season, episode: next.episode })
  }, [ending, next])

  const introEnd = skip.offer?.kind === 'intro' && skip.offer.started ? skip.offer.to : null
  const introPending = useRef(skipIntro)
  useEffect(() => {
    if (introEnd === null || !introPending.current) return
    introPending.current = false
    seekTo(introEnd)
  }, [introEnd, seekTo])

  function acceptOffer() {
    if (!offer) return
    if (offer.kind === 'next') playNext()
    else seekTo(offer.to)
  }

  usePlayerKeys((key) => {
    if (key === 'ok' && offer) return acceptOffer()
    hud.show()
    if (key === 'playPause') return toggle()
    if (key === 'forward') return jump(JUMP_S)
    if (key === 'rewind') return jump(-JUMP_S)
    if (menu.handleKey(key)) return
    if (key === 'ok') toggle()
    else if (key === 'left') jump(-SEEK_S)
    else if (key === 'right') jump(SEEK_S)
  }, !state.failure && !sound.missing)

  async function openVlc() {
    const position = ref.current?.currentTime || startAt || 0
    ref.current?.pause()
    const fresh = await refreshUrl?.().catch(() => null)
    downloadPlaylist({ title: [title, subtitle].filter(Boolean).join(' - '), url: fresh ?? url, startAt: position })
    setVlcOpened((count) => count + 1)
  }

  function switchCopy() {
    progress.save()
    onSwitchCopy(ref.current?.currentTime ?? 0)
  }

  function continueWithoutSound() {
    sound.dismiss()
    toggle()
  }

  function openSilentInVlc() {
    sound.dismiss()
    openVlc()
  }

  const labels = {
    subtitles: subtitles.active?.name ?? 'Legenda',
    audio: audio.active?.name ?? 'Áudio',
    style: 'Ajustes',
  }

  const pointer = desktop
    ? {
        top: <BackButton />,
        leading: (
          <PointerButton label={state.playing ? 'Pausar' : 'Tocar'} onPress={toggle}>
            {state.playing ? <PauseIcon className="h-8 w-8" /> : <PlayIcon className="h-8 w-8" />}
          </PointerButton>
        ),
        onSeek: seekTo,
        onHoverChange: setOverControls,
      }
    : undefined

  return (
    <div
      ref={root}
      onMouseMove={desktop ? hud.show : undefined}
      className={`relative h-screen overflow-hidden bg-black ${desktop && !visible ? 'cursor-none' : ''}`}
    >
      <video
        ref={ref}
        className="h-full w-full object-contain"
        playsInline
        onClick={desktop ? toggle : undefined}
        onDoubleClick={desktop ? fullscreen.toggle : undefined}
      />

      {state.failure ? (
        <PlaybackFailureNotice failure={state.failure} videoTitle={title} onExit={exit} onOpenVlc={desktop ? openVlc : undefined} />
      ) : (
        <>
          <PlayerControls
            title={title}
            subtitle={subtitle}
            state={state}
            visible={visible}
            seekActive={menu.seeking}
            actions={<PlayerActions menu={menu} labels={labels} fullscreen={desktop ? fullscreen : undefined} onOpenVlc={desktop ? openVlc : undefined} />}
            pointer={pointer}
          />
          {cover !== 'gone' && (
            <LoadingCover
              work={{ title, logo: resume?.logo, backdrop: resume?.backdrop }}
              message="Carregando…"
              leaving={cover === 'leaving'}
              onGone={() => setCover('gone')}
            />
          )}
          {offer && (
            <div className={`absolute bottom-20 right-20 transition-transform duration-300 ${visible ? '-translate-y-[14rem]' : ''}`}>
              <SkipButton key={offer.kind} kind={offer.kind} countingDown={countingDown} onPress={acceptOffer} />
            </div>
          )}
          <PlayerMenu menu={menu} subtitles={subtitles} audioCount={audio.tracks.length} pointer={desktop} />
          {sound.missing && (
            <MissingSoundDialog
              onSwitch={otherCopies.length ? switchCopy : undefined}
              onOpenVlc={desktop ? openSilentInVlc : undefined}
              onContinue={continueWithoutSound}
              onExit={exit}
            />
          )}
          {audio.autoPicked && (
            <PlayerToast key={audio.autoPicked.index} icon={<SpeakerIcon className="h-6 w-6" />} message={`Áudio em ${audio.autoPicked.name}`} />
          )}
        </>
      )}
      {vlcOpened > 0 && (
        <PlayerToast key={vlcOpened} icon={<OpenExternalIcon className="h-6 w-6" />} message="Abra o arquivo baixado no VLC" />
      )}
    </div>
  )
}
