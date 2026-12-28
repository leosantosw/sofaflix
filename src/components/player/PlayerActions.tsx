import type { PlayerAction, PlayerMenuState } from '../../hooks/player/usePlayerMenu'
import { EnterFullscreenIcon, ExitFullscreenIcon, OpenExternalIcon } from '../Icons'
import { ActionIcon } from './ActionIcon'
import { PointerButton } from './PointerButton'
import { TrackButton } from './TrackButton'

interface Props {
  menu: PlayerMenuState
  labels: Record<PlayerAction, string>
  fullscreen?: { active: boolean; toggle: () => void }
  onOpenVlc?: () => void
}

export function PlayerActions({ menu, labels, fullscreen, onOpenVlc }: Props) {
  return (
    <div className="flex items-center gap-4">
      {menu.actions.map((action) => {
        const button = <TrackButton key={action} icon={<ActionIcon action={action} />} label={labels[action]} focused={menu.focused === action} />
        if (!fullscreen) return button
        return (
          <button key={action} type="button" tabIndex={-1} onClick={() => menu.open(action)}>
            {button}
          </button>
        )
      })}
      {onOpenVlc && (
        <PointerButton label="Abrir no VLC" onPress={onOpenVlc}>
          <OpenExternalIcon className="h-8 w-8" />
        </PointerButton>
      )}
      {fullscreen && (
        <PointerButton label={fullscreen.active ? 'Sair da tela cheia' : 'Tela cheia'} onPress={fullscreen.toggle}>
          {fullscreen.active ? <ExitFullscreenIcon className="h-8 w-8" /> : <EnterFullscreenIcon className="h-8 w-8" />}
        </PointerButton>
      )}
    </div>
  )
}
