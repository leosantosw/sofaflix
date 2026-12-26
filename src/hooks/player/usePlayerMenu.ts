import { useState } from 'react'
import { useBackHandler } from '../../navigation/back'
import type { useAudioTracks } from './useAudioTracks'
import type { PlayerKey } from './usePlayerKeys'
import type { useSubtitles } from './useSubtitles'

type Zone = 'seek' | 'actions' | 'menu'
export type TrackAction = 'subtitles' | 'audio'
export type PlayerAction = TrackAction | 'style'

export interface TrackOption {
  id: string
  name: string
  detail: string | null
  enabled: boolean
}

interface Sources {
  audio: ReturnType<typeof useAudioTracks>
  subtitles: ReturnType<typeof useSubtitles>
}

const SUBTITLES_OFF = 'off'

function availableActions({ audio, subtitles }: Sources) {
  const hasSubtitles = subtitles.tracks.length > 0
  const actions: PlayerAction[] = []
  if (hasSubtitles) actions.push('subtitles')
  if (audio.tracks.length > 1) actions.push('audio')
  if (hasSubtitles) actions.push('style')
  return actions
}

export function usePlayerMenu({ audio, subtitles }: Sources) {
  const [zone, setZone] = useState<Zone>('seek')
  const [focusedAction, setFocusedAction] = useState<PlayerAction>('subtitles')
  const [highlight, setHighlight] = useState(0)
  const actions = availableActions({ audio, subtitles })
  const action = actions.includes(focusedAction) ? focusedAction : actions[0]
  const options: Record<TrackAction, TrackOption[]> = {
    subtitles: [{ id: SUBTITLES_OFF, name: 'Desligada', detail: null, enabled: !subtitles.active }, ...subtitles.tracks],
    audio: audio.tracks.map((track) => ({ ...track, id: String(track.index) })),
  }
  const close = () => setZone('seek')

  useBackHandler(close, zone === 'menu')

  function open(target: PlayerAction) {
    setFocusedAction(target)
    setHighlight(target === 'style' ? 0 : Math.max(0, options[target].findIndex((option) => option.enabled)))
    setZone('menu')
  }

  function select(position: number) {
    if (action === 'style') return
    const option = options[action][position]
    if (!option) return
    if (action === 'audio') audio.select(Number(option.id))
    else subtitles.select(option.id === SUBTITLES_OFF ? null : option.id)
  }

  function pick(position: number) {
    select(position)
    close()
  }

  function onMenuKey(key: PlayerKey) {
    const count = action === 'style' ? subtitles.style.length : options[action].length
    if (key === 'up') setHighlight((current) => Math.max(0, current - 1))
    else if (key === 'down') setHighlight((current) => Math.min(count - 1, current + 1))
    else if (action === 'style') subtitles.changeStyle(subtitles.style[highlight].id, key === 'left' ? -1 : 1)
    else if (key === 'ok') pick(highlight)
  }

  function onActionsKey(key: PlayerKey) {
    const position = actions.indexOf(action)
    if (key === 'up') close()
    else if (key === 'left') setFocusedAction(actions[Math.max(0, position - 1)])
    else if (key === 'right') setFocusedAction(actions[Math.min(actions.length - 1, position + 1)])
    else if (key === 'ok') open(action)
  }

  function handleKey(key: PlayerKey) {
    if (!actions.length) return false
    if (zone === 'menu') onMenuKey(key)
    else if (zone === 'actions') onActionsKey(key)
    else if (key === 'down') setZone('actions')
    else return false
    return true
  }

  return {
    actions,
    focused: zone === 'actions' ? action : null,
    opened: zone === 'menu' ? (action ?? null) : null,
    seeking: zone === 'seek',
    options,
    highlight,
    setHighlight,
    open,
    close,
    pick,
    handleKey,
  }
}

export type PlayerMenuState = ReturnType<typeof usePlayerMenu>
