import { BoltIcon } from './Icons'

interface Props {
  focused: boolean
}

export function InstantIcon({ focused }: Props) {
  return (
    <span
      role="img"
      aria-label="Instantâneo"
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-2 ring-inset ${
        focused ? 'text-amber-600 ring-amber-600' : 'text-yellow-400 ring-yellow-400/70'
      }`}
    >
      <BoltIcon className="h-5 w-5" />
    </span>
  )
}
