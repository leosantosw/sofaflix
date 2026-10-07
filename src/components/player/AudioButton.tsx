import { SpeakerIcon } from '../Icons'

interface Props {
  label: string
  focused: boolean
}

export function AudioButton({ label, focused }: Props) {
  return (
    <span
      className={`flex items-center gap-3 rounded-full px-6 py-3 text-xl font-semibold transition duration-200 ${
        focused ? 'scale-105 bg-white text-zinc-950 shadow-lg shadow-black/40' : 'bg-white/10 text-zinc-100 ring-1 ring-inset ring-white/20'
      }`}
    >
      <SpeakerIcon className="h-6 w-6" />
      {label}
    </span>
  )
}
