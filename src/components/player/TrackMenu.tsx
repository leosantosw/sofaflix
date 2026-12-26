import { useEffect, useRef, type ReactNode } from 'react'
import { CheckIcon } from '../Icons'
import { SidePanel } from './SidePanel'

export interface TrackOption {
  id: string
  name: string
  detail: string | null
  enabled: boolean
}

interface Pointer {
  onHighlight: (position: number) => void
  onPick: (position: number) => void
  onClose: () => void
}

interface Props {
  icon: ReactNode
  title: string
  summary: string
  options: TrackOption[]
  highlight: number
  pointer?: Pointer
}

export function TrackMenu({ icon, title, summary, options, highlight, pointer }: Props) {
  const highlighted = useRef<HTMLLIElement>(null)

  useEffect(() => {
    highlighted.current?.scrollIntoView({ block: 'nearest' })
  }, [highlight])

  return (
    <SidePanel icon={icon} title={title} summary={summary} onClose={pointer?.onClose}>
      <ul className="no-scrollbar -mx-4 mt-8 min-h-0 space-y-2 overflow-y-auto px-4 py-2">
        {options.map((option, position) => {
          const focused = position === highlight
          return (
            <li
              key={option.id}
              ref={focused ? highlighted : undefined}
              onMouseEnter={pointer && (() => pointer.onHighlight(position))}
              onClick={pointer && (() => pointer.onPick(position))}
              className={`flex items-center gap-5 rounded-2xl px-6 py-4 transition duration-150 ${pointer ? 'cursor-pointer' : ''} ${
                focused ? 'scale-[1.02] bg-white text-zinc-950 shadow-xl shadow-black/40' : 'text-zinc-200'
              }`}
            >
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center ${option.enabled ? '' : 'invisible'}`}>
                <CheckIcon className={`h-7 w-7 ${focused ? 'text-emerald-700' : 'text-brand'}`} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-2xl font-semibold">{option.name}</span>
                {option.detail && <span className={`block truncate text-lg ${focused ? 'text-zinc-600' : 'text-zinc-500'}`}>{option.detail}</span>}
              </span>
            </li>
          )
        })}
      </ul>
    </SidePanel>
  )
}
