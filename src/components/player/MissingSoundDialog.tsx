import { isWebOS } from '../../lib/webos'
import { Dialog } from '../Dialog'
import { FocusButton } from '../FocusButton'

interface Props {
  onSwitch?: () => void
  onOpenVlc?: () => void
  onContinue: () => void
  onExit: () => void
}

export function MissingSoundDialog({ onSwitch, onOpenVlc, onContinue, onExit }: Props) {
  return (
    <Dialog
      focusKey="missing-sound"
      title={`Esta cópia não tem som compatível com ${isWebOS() ? 'a TV' : 'o navegador'}`}
      onClose={onExit}
      className="max-w-[64rem]"
    >
      {onSwitch && (
        <FocusButton autoFocus onPress={onSwitch}>
          Trocar versão
        </FocusButton>
      )}
      {onOpenVlc && (
        <FocusButton autoFocus={!onSwitch} onPress={onOpenVlc}>
          Abrir no VLC
        </FocusButton>
      )}
      <FocusButton autoFocus={!onSwitch && !onOpenVlc} variant="secondary" onPress={onContinue}>
        Assistir sem som
      </FocusButton>
    </Dialog>
  )
}
