import type { PlayerMenuState } from '../../hooks/player/usePlayerMenu'
import type { useSubtitles } from '../../hooks/player/useSubtitles'
import { ActionIcon } from './ActionIcon'
import { SubtitleStylePanel } from './SubtitleStylePanel'
import { TrackMenu } from './TrackMenu'

const TEXTS = {
  audio: { title: 'Áudio', one: 'faixa', many: 'faixas' },
  subtitles: { title: 'Legendas', one: 'legenda', many: 'legendas' },
}

interface Props {
  menu: PlayerMenuState
  subtitles: ReturnType<typeof useSubtitles>
  audioCount: number
  pointer: boolean
}

export function PlayerMenu({ menu, subtitles, audioCount, pointer }: Props) {
  const { opened, highlight } = menu
  if (!opened) return null
  if (opened === 'style') {
    return <SubtitleStylePanel options={subtitles.style} highlight={highlight} onChange={subtitles.changeStyle} onClose={pointer ? menu.close : undefined} />
  }

  const { title, one, many } = TEXTS[opened]
  const count = opened === 'audio' ? audioCount : subtitles.tracks.length
  return (
    <TrackMenu
      icon={<ActionIcon action={opened} />}
      title={title}
      summary={`${count} ${count === 1 ? one : many} neste vídeo`}
      options={menu.options[opened]}
      highlight={highlight}
      pointer={pointer ? { onHighlight: menu.setHighlight, onPick: menu.pick, onClose: menu.close } : undefined}
    />
  )
}
