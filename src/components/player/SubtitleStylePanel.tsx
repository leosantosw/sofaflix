import type { StyleOption, StyleOptionId } from '../../lib/subtitles/style'
import { ChevronLeftIcon, ChevronRightIcon, TextSizeIcon } from '../Icons'
import { SidePanel } from './SidePanel'

interface Props {
  options: StyleOption[]
  highlight: number
  onChange: (id: StyleOptionId, delta: number) => void
  onClose?: () => void
}

export function SubtitleStylePanel({ options, highlight, onChange, onClose }: Props) {
  return (
    <SidePanel icon={<TextSizeIcon />} title="Ajustes da legenda" summary="◀ ▶ mudam o valor" dimmed={false} onClose={onClose}>
      <ul className="mt-8 space-y-2">
        {options.map((option, position) => (
          <li
            key={option.id}
            className={`flex items-center justify-between rounded-2xl px-6 py-4 text-2xl font-semibold transition duration-150 ${
              position === highlight ? 'scale-[1.02] bg-white text-zinc-950 shadow-xl shadow-black/40' : 'text-zinc-200'
            }`}
          >
            {option.label}
            <span className="flex items-center gap-2">
              <button type="button" tabIndex={-1} onClick={() => onChange(option.id, -1)} className={option.hasPrevious ? '' : 'invisible'}>
                <ChevronLeftIcon className="h-7 w-7" />
              </button>
              <span className="w-32 text-center">{option.value}</span>
              <button type="button" tabIndex={-1} onClick={() => onChange(option.id, 1)} className={option.hasNext ? '' : 'invisible'}>
                <ChevronRightIcon className="h-7 w-7" />
              </button>
            </span>
          </li>
        ))}
      </ul>
    </SidePanel>
  )
}
