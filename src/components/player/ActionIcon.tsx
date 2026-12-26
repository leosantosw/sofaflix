import type { PlayerAction } from '../../hooks/player/usePlayerMenu'
import { SpeakerIcon, SubtitlesIcon, TextSizeIcon } from '../Icons'

const ICONS = { subtitles: SubtitlesIcon, audio: SpeakerIcon, style: TextSizeIcon }

export function ActionIcon({ action }: { action: PlayerAction }) {
  const Icon = ICONS[action]
  return <Icon />
}
