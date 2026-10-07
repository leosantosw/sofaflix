import { useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  onPress: () => void
  focusKey?: string
  autoFocus?: boolean
  variant?: 'primary' | 'secondary'
  className?: string
}

const VARIANTS = {
  primary: { idle: 'bg-zinc-800 text-zinc-100', focused: 'bg-brand text-zinc-950' },
  secondary: { idle: 'bg-transparent text-zinc-300 ring-2 ring-inset ring-zinc-700', focused: 'bg-zinc-100 text-zinc-950' },
}

export function FocusButton({ children, onPress, focusKey, autoFocus = false, variant = 'primary', className = '' }: Props) {
  const { ref, focused, focusSelf } = useFocusable({ focusKey, onEnterPress: onPress })
  const style = VARIANTS[variant]

  useEffect(() => {
    if (autoFocus) focusSelf()
  }, [autoFocus, focusSelf])

  return (
    <button
      ref={ref}
      type="button"
      onClick={onPress}
      onMouseEnter={() => focusSelf()}
      className={`rounded-xl px-8 py-4 text-xl font-semibold transition-transform duration-150 ${
        focused ? `${style.focused} scale-105` : style.idle
      } ${className}`}
    >
      {children}
    </button>
  )
}
