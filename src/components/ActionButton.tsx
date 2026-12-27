import { useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect, type ReactNode } from 'react'

interface Props {
  focusKey: string
  icon: ReactNode
  label: string
  detail?: string
  progress?: number
  primary?: boolean
  autoFocus?: boolean
  onPress: () => void
}

function tone(primary: boolean, focused: boolean) {
  if (focused) return primary ? 'bg-brand text-zinc-950' : 'bg-zinc-100 text-zinc-950'
  return primary ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-300 ring-2 ring-inset ring-zinc-700'
}

export function ActionButton({ focusKey, icon, label, detail, progress, primary = false, autoFocus = false, onPress }: Props) {
  const { ref, focused, focusSelf } = useFocusable({ focusKey, onEnterPress: onPress })

  useEffect(() => {
    if (autoFocus) focusSelf()
  }, [autoFocus, focusSelf])

  return (
    <button
      ref={ref}
      type="button"
      onClick={onPress}
      onMouseEnter={() => focusSelf()}
      className={`relative flex h-[4.5rem] w-full shrink-0 items-center gap-4 overflow-hidden rounded-xl px-6 text-left ${tone(primary, focused)}`}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center">{icon}</span>
      <span className="min-w-0 leading-tight">
        <span className="block truncate text-2xl font-semibold">{label}</span>
        {detail && <span className={`block truncate text-xl ${focused ? 'text-zinc-800' : 'text-zinc-400'}`}>{detail}</span>}
      </span>
      {progress !== undefined && (
        <span className={`absolute inset-x-0 bottom-0 h-1 ${focused ? 'bg-zinc-950/20' : 'bg-white/10'}`}>
          <span className={`block h-full ${focused ? 'bg-zinc-950' : 'bg-brand'}`} style={{ width: `${progress * 100}%` }} />
        </span>
      )}
    </button>
  )
}
