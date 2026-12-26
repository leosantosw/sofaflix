import { useCallback, useRef, useState, type ReactNode } from 'react'
import { freshStreamUrl } from '../api/debrid'
import type { SubtitleFile } from '../api/types'
import { BackButton } from '../components/BackButton'
import { FocusButton } from '../components/FocusButton'
import { EnterFullscreenIcon, ExitFullscreenIcon, PauseIcon, PlayIcon, SpeakerIcon, SubtitlesIcon, TextSizeIcon } from '../components/Icons'
import { PlayerControls } from '../components/player/PlayerControls'
import { PlayerToast } from '../components/player/PlayerToast'
import { PointerButton } from '../components/player/PointerButton'
import { SubtitleStylePanel } from '../components/player/SubtitleStylePanel'
import { TrackButton } from '../components/player/TrackButton'
import { TrackMenu, type TrackOption } from '../components/player/TrackMenu'
import { useAudioTracks } from '../hooks/player/useAudioTracks'
import { useFullscreen } from '../hooks/player/useFullscreen'
import { usePlayerHud } from '../hooks/player/usePlayerHud'
import { usePlayerKeys, type PlayerKey } from '../hooks/player/usePlayerKeys'
import { useResumeTracker } from '../hooks/player/useResumeTracker'
import { useSubtitles } from '../hooks/player/useSubtitles'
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

type Zone = 'seek' | 'actions' | 'menu'
type Action = 'subtitles' | 'audio' | 'style'

const SUBTITLES_OFF = 'off'

const ACTION_ICONS: Record<Action, ReactNode> = {
  subtitles: <SubtitlesIcon />,
  audio: <SpeakerIcon />,
  style: <TextSizeIcon />,
}

const countLabel = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many} neste vídeo`

export interface NowPlaying {
  title: string
  subtitle?: string | null
  subtitles?: SubtitleFile[]
  resume?: ResumeTarget
  startAt?: number
}

interface Props extends NowPlaying {
  url: string
  onExit: () => void
}

export function PlayerScreen({ url, title, subtitle, subtitles: files, resume, startAt, onExit }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const desktop = !isWebOS()
  const saveProgress = useResumeTracker(ref, resume)
  const exit = useCallback(() => {
    saveProgress()
    onExit()
  }, [saveProgress, onExit])
  const { state, toggle, jump, seekTo } = useVideo(ref, { url, startAt, onEnded: exit, refreshUrl: refresherFor(resume) })
  const audio = useAudioTracks(ref, url)
  const subtitles = useSubtitles(ref, url, files)
  const hud = usePlayerHud(state.playing)
  const fullscreen = useFullscreen(root, desktop)
  const [zone, setZone] = useState<Zone>('seek')
  const [focusedAction, setFocusedAction] = useState<Action>('subtitles')
  const [highlight, setHighlight] = useState(0)
  const [overControls, setOverControls] = useState(false)
  const hasSubtitles = subtitles.tracks.length > 0
  const actions: Action[] = [...(hasSubtitles ? ['subtitles' as const] : []), ...(audio.tracks.length > 1 ? ['audio' as const] : []), ...(hasSubtitles ? ['style' as const] : [])]
  const action = actions.includes(focusedAction) ? focusedAction : actions[0]
  const adjustingStyle = zone === 'menu' && action === 'style'
  const visible = !adjustingStyle && (hud.visible || zone !== 'seek' || overControls)

  useBackHandler(exit)
  useBackHandler(() => setZone('seek'), zone === 'menu')

  const options: Record<'subtitles' | 'audio', TrackOption[]> = {
    subtitles: [{ id: SUBTITLES_OFF, name: 'Desligada', detail: null, enabled: !subtitles.active }, ...subtitles.tracks],
    audio: audio.tracks.map((track) => ({ ...track, id: String(track.index) })),
  }

  function openMenu(target: Action) {
    setFocusedAction(target)
    setHighlight(target === 'style' ? 0 : Math.max(0, options[target].findIndex((option) => option.enabled)))
    setZone('menu')
  }

  function pick(position: number) {
    if (action === 'style') return
    const option = options[action][position]
    if (!option) return
    if (action === 'audio') audio.select(Number(option.id))
    else subtitles.select(option.id === SUBTITLES_OFF ? null : option.id)
  }

  function pickAndClose(position: number) {
    pick(position)
    setZone('seek')
  }

  function changeStyle(delta: number) {
    subtitles.changeStyle(subtitles.style[highlight].id, delta)
  }

  function onMenuKey(key: PlayerKey) {
    const count = action === 'style' ? subtitles.style.length : options[action].length
    if (key === 'up') setHighlight((current) => Math.max(0, current - 1))
    else if (key === 'down') setHighlight((current) => Math.min(count - 1, current + 1))
    else if (action === 'style') changeStyle(key === 'left' ? -1 : 1)
    else if (key === 'ok') {
      pickAndClose(highlight)
    }
  }

  function onActionsKey(key: PlayerKey) {
    const position = actions.indexOf(action)
    if (key === 'up') setZone('seek')
    else if (key === 'left') setFocusedAction(actions[Math.max(0, position - 1)])
    else if (key === 'right') setFocusedAction(actions[Math.min(actions.length - 1, position + 1)])
    else if (key === 'ok') openMenu(action)
  }

  function onSeekKey(key: PlayerKey) {
    if (key === 'ok') toggle()
    else if (key === 'left') jump(-SEEK_S)
    else if (key === 'right') jump(SEEK_S)
    else if (key === 'down' && actions.length) setZone('actions')
  }

  usePlayerKeys((key) => {
    hud.show()
    if (key === 'forward') return jump(JUMP_S)
    if (key === 'rewind') return jump(-JUMP_S)
    if (!actions.length) return onSeekKey(key)
    if (zone === 'menu') return onMenuKey(key)
    if (zone === 'actions') return onActionsKey(key)
    onSeekKey(key)
  }, !state.failure)

  const actionLabels: Record<Action, string> = {
    subtitles: subtitles.active?.name ?? 'Legenda',
    audio: audio.active?.name ?? 'Áudio',
    style: 'Ajustes',
  }

  const trackButtons = actions.map((item) => {
    const button = <TrackButton key={item} icon={ACTION_ICONS[item]} label={actionLabels[item]} focused={zone === 'actions' && item === action} />
    if (!desktop) return button
    return (
      <button key={item} type="button" tabIndex={-1} onClick={() => openMenu(item)}>
        {button}
      </button>
    )
  })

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

  const actionBar = (
    <div className="flex items-center gap-4">
      {trackButtons}
      {desktop && (
        <PointerButton label={fullscreen.active ? 'Sair da tela cheia' : 'Tela cheia'} onPress={fullscreen.toggle}>
          {fullscreen.active ? <ExitFullscreenIcon className="h-8 w-8" /> : <EnterFullscreenIcon className="h-8 w-8" />}
        </PointerButton>
      )}
    </div>
  )

  const closeMenu = desktop ? () => setZone('seek') : undefined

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
            visible={visible}
            seekActive={zone === 'seek'}
            actions={actionBar}
            pointer={pointer}
          />
          {adjustingStyle && (
            <SubtitleStylePanel options={subtitles.style} highlight={highlight} onChange={subtitles.changeStyle} onClose={closeMenu} />
          )}
          {zone === 'menu' && (action === 'subtitles' || action === 'audio') && (
            <TrackMenu
              icon={ACTION_ICONS[action]}
              title={action === 'audio' ? 'Áudio' : 'Legendas'}
              summary={action === 'audio' ? countLabel(audio.tracks.length, 'faixa', 'faixas') : countLabel(subtitles.tracks.length, 'legenda', 'legendas')}
              options={options[action]}
              highlight={highlight}
              pointer={closeMenu && { onHighlight: setHighlight, onPick: pickAndClose, onClose: closeMenu }}
            />
          )}
          {audio.autoPicked && (
            <PlayerToast key={audio.autoPicked.index} icon={<SpeakerIcon className="h-6 w-6" />} message={`Áudio em ${audio.autoPicked.name}`} />
          )}
        </>
      )}
    </div>
  )
}
