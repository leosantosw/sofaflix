import { useCallback, useRef, useState } from 'react'
import { freshStreamUrl } from '../api/debrid'
import { FocusButton } from '../components/FocusButton'
import { SpeakerIcon } from '../components/Icons'
import { AudioButton } from '../components/player/AudioButton'
import { AudioMenu } from '../components/player/AudioMenu'
import { PlayerControls } from '../components/player/PlayerControls'
import { PlayerToast } from '../components/player/PlayerToast'
import { useAudioTracks } from '../hooks/player/useAudioTracks'
import { usePlayerHud } from '../hooks/player/usePlayerHud'
import { usePlayerKeys, type PlayerKey } from '../hooks/player/usePlayerKeys'
import { useResumeTracker } from '../hooks/player/useResumeTracker'
import { useVideo } from '../hooks/player/useVideo'
import type { ResumeTarget } from '../lib/continueWatching'
import type { PlaybackFailure } from '../lib/playback'
import { isWebOS } from '../lib/webos'
import { useBackHandler } from '../navigation/back'

const SEEK_S = 10
const JUMP_S = 30

function failureText(failure: PlaybackFailure) {
  if (failure === 'network') {
    return {
      title: 'A conexão caiu',
      detail: 'Tentamos retomar algumas vezes, mas o vídeo não voltou a carregar. Confira a internet e abra de novo para continuar de onde parou.',
    }
  }
  return {
    title: 'Não deu para tocar este arquivo',
    detail: isWebOS()
      ? 'Sua TV não suporta o formato desta cópia (por exemplo, 4K ou Dolby Vision numa TV Full HD). Tente outra cópia, de preferência 1080p.'
      : 'No computador, o navegador não toca MKV/HEVC nem áudio AC3. Teste na TV ou tente outra cópia.',
  }
}

const refresherFor = (resume?: ResumeTarget) =>
  resume ? () => freshStreamUrl(resume.hash, { season: resume.season ?? undefined, episode: resume.episode ?? undefined }) : undefined

type Zone = 'seek' | 'audio' | 'menu'

export interface NowPlaying {
  title: string
  subtitle?: string | null
  resume?: ResumeTarget
  startAt?: number
}

interface Props extends NowPlaying {
  url: string
  onExit: () => void
}

export function PlayerScreen({ url, title, subtitle, resume, startAt, onExit }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const saveProgress = useResumeTracker(ref, resume)
  const exit = useCallback(() => {
    saveProgress()
    onExit()
  }, [saveProgress, onExit])
  const { state, toggle, jump } = useVideo(ref, { url, startAt, onEnded: exit, refreshUrl: refresherFor(resume) })
  const audio = useAudioTracks(ref, url)
  const hud = usePlayerHud(state.playing)
  const [zone, setZone] = useState<Zone>('seek')
  const [highlight, setHighlight] = useState(0)
  const hasAudioChoice = audio.tracks.length > 1

  useBackHandler(exit)
  useBackHandler(() => setZone('audio'), zone === 'menu')

  function openMenu() {
    setHighlight(Math.max(0, audio.tracks.findIndex((track) => track.enabled)))
    setZone('menu')
  }

  function onMenuKey(key: PlayerKey) {
    if (key === 'up') setHighlight((current) => Math.max(0, current - 1))
    else if (key === 'down') setHighlight((current) => Math.min(audio.tracks.length - 1, current + 1))
    else if (key === 'ok') {
      audio.select(audio.tracks[highlight].index)
      setZone('audio')
    }
  }

  function onSeekKey(key: PlayerKey) {
    if (key === 'ok') toggle()
    else if (key === 'left') jump(-SEEK_S)
    else if (key === 'right') jump(SEEK_S)
    else if (key === 'down' && hasAudioChoice) setZone('audio')
  }

  usePlayerKeys((key) => {
    hud.show()
    if (key === 'forward') return jump(JUMP_S)
    if (key === 'rewind') return jump(-JUMP_S)
    if (zone === 'menu') return onMenuKey(key)
    if (zone === 'audio') {
      if (key === 'up') setZone('seek')
      else if (key === 'ok') openMenu()
      return
    }
    onSeekKey(key)
  }, !state.failure)

  return (
    <div className="relative h-screen overflow-hidden bg-black">
      <video ref={ref} className="h-full w-full object-contain" playsInline />

      {state.failure ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black px-20 text-center">
          <p className="text-lg font-semibold uppercase tracking-[0.3em] text-brand">{title}</p>
          <p className="mt-4 text-4xl font-semibold">{failureText(state.failure).title}</p>
          <p className="mt-4 max-w-3xl text-xl leading-relaxed text-zinc-400">{failureText(state.failure).detail}</p>
          <FocusButton autoFocus onPress={exit} className="mt-10">
            Voltar
          </FocusButton>
        </div>
      ) : (
        <>
          <PlayerControls
            title={title}
            subtitle={subtitle}
            state={state}
            visible={hud.visible || zone !== 'seek'}
            seekActive={zone === 'seek'}
            actions={hasAudioChoice && <AudioButton label={audio.active?.name ?? 'Áudio'} focused={zone === 'audio'} />}
          />
          {zone === 'menu' && <AudioMenu tracks={audio.tracks} highlight={highlight} />}
          {audio.autoPicked && (
            <PlayerToast key={audio.autoPicked.index} icon={<SpeakerIcon className="h-6 w-6" />} message={`Áudio em ${audio.autoPicked.name}`} />
          )}
        </>
      )}
    </div>
  )
}
