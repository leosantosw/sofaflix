import type { ReactNode } from 'react'

interface Props {
  icon: ReactNode
  title: string
  summary: string
  dimmed?: boolean
  onClose?: () => void
  children: ReactNode
}

export function SidePanel({ icon, title, summary, dimmed = true, onClose, children }: Props) {
  return (
    <div className={`absolute inset-0 ${onClose ? '' : 'pointer-events-none'}`}>
      <div className={`absolute inset-0 animate-appear ${dimmed ? 'bg-black/60' : ''}`} onClick={onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-[34rem] animate-slide-in flex-col justify-center bg-zinc-950/95 px-12 py-16 shadow-[-2rem_0_4rem_rgba(0,0,0,0.6)] ring-1 ring-white/10">
        <div className="flex shrink-0 items-center gap-4 text-zinc-400">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/15 text-brand">{icon}</span>
          <div>
            <p className="text-3xl font-bold text-zinc-100">{title}</p>
            <p className="text-xl">{summary}</p>
          </div>
        </div>
        {children}
      </aside>
    </div>
  )
}
