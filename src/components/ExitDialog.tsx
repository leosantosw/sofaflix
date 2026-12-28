import { Dialog } from './Dialog'
import { FocusButton } from './FocusButton'

interface Props {
  onExit: () => void
  onCancel: () => void
}

export function ExitDialog({ onExit, onCancel }: Props) {
  return (
    <Dialog focusKey="exit-dialog" title="Sair do app?" onClose={onCancel}>
      <FocusButton autoFocus variant="secondary" onPress={onCancel}>
        Cancelar
      </FocusButton>
      <FocusButton onPress={onExit}>Sair</FocusButton>
    </Dialog>
  )
}
