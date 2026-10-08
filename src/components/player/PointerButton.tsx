import type { ReactNode } from 'react'

interface Props {
  label: string
  onPress: () => void
  children: ReactNode
}

export function PointerButton({ label, onPress, children }: Props) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={label}
      title={label}
      onClick={onPress}
      className="flex h-14 w-14 items-center justify-center rounded-full text-zinc-100 transition-colors hover:bg-white hover:text-zinc-950"
    >
      {children}
    </button>
  )
}
