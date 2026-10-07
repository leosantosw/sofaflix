import { BoltIcon } from './Icons'

interface Props {
  focused: boolean
}

export function InstantIcon({ focused }: Props) {
  return (
    <span role="img" aria-label="Instantâneo" className="flex shrink-0">
      <BoltIcon className={`h-5 w-[15px] ${focused ? 'text-amber-600' : 'text-yellow-500'}`} />
    </span>
  )
}
