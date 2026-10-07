import { BoltIcon } from './Icons'

interface Props {
  focused: boolean
  className?: string
}

export function InstantIcon({ focused, className = 'h-5 w-5' }: Props) {
  return (
    <span role="img" aria-label="Instantâneo" className="flex shrink-0">
      <BoltIcon className={`${className} ${focused ? 'text-amber-600' : 'text-yellow-400'}`} />
    </span>
  )
}
