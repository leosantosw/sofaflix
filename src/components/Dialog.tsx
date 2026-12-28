import { FocusContext, getCurrentFocusKey, setFocus, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect, useState, type ReactNode } from 'react'
import { useBackHandler } from '../navigation/back'

interface Props {
  focusKey: string
  title: string
  onClose: () => void
  children: ReactNode
  className?: string
}

export function Dialog({ focusKey: ownKey, title, onClose, children, className = 'w-[40rem]' }: Props) {
  const [previous] = useState(() => getCurrentFocusKey())
  const { ref, focusKey } = useFocusable({ focusKey: ownKey, isFocusBoundary: true })

  useEffect(() => () => {
    if (previous) setFocus(previous)
  }, [previous])

  useBackHandler(onClose)

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/85">
        <div className={`rounded-3xl bg-zinc-900 p-12 text-center shadow-2xl ring-1 ring-zinc-800 ${className}`}>
          <p className="text-3xl font-semibold">{title}</p>
          <div className="mt-10 flex justify-center gap-4">{children}</div>
        </div>
      </div>
    </FocusContext.Provider>
  )
}
