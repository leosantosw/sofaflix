import { FocusContext, getCurrentFocusKey, setFocus, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect, useState } from 'react'
import { useBackHandler } from '../navigation/back'
import { FocusButton } from './FocusButton'

interface Props {
  onExit: () => void
  onCancel: () => void
}

export function ExitDialog({ onExit, onCancel }: Props) {
  const [previous] = useState(() => getCurrentFocusKey())
  const { ref, focusKey } = useFocusable({ focusKey: 'exit-dialog', isFocusBoundary: true })

  useEffect(() => () => {
    if (previous) setFocus(previous)
  }, [previous])

  useBackHandler(onCancel)

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85">
        <div className="w-[40rem] rounded-3xl bg-zinc-900 p-12 text-center shadow-2xl ring-1 ring-zinc-800">
          <p className="text-3xl font-semibold">Sair do app?</p>
          <div className="mt-10 flex justify-center gap-4">
            <FocusButton autoFocus variant="secondary" onPress={onCancel}>
              Cancelar
            </FocusButton>
            <FocusButton onPress={onExit}>Sair</FocusButton>
          </div>
        </div>
      </div>
    </FocusContext.Provider>
  )
}
