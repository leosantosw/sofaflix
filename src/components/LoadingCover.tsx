import type { ReactNode } from 'react'
import { WorkTitle } from './WorkTitle'

export interface CoverWork {
  title: string
  logo?: string | null
  backdrop?: string | null
}

interface Props {
  work: CoverWork
  message: string
  leaving?: boolean
  onGone?: () => void
  children?: ReactNode
}

export function LoadingCover({ work, message, leaving = false, onGone, children }: Props) {
  return (
    <div
      onTransitionEnd={onGone}
      className={`absolute inset-0 z-40 flex flex-col items-center justify-center bg-zinc-950 transition-opacity duration-300 ${leaving ? 'opacity-0' : 'opacity-100'}`}
    >
      {work.backdrop && <img src={work.backdrop} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
      <div className="relative flex flex-col items-center text-center">
        <WorkTitle
          title={work.title}
          logo={work.logo}
          logoClassName="max-h-[13rem] max-w-[40rem]"
          textClassName="line-clamp-2 max-w-5xl font-title text-[5rem] leading-[1.1]"
        />
        <div className="mt-12 h-1 w-80 overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-1/3 animate-slide-across rounded-full bg-brand" />
        </div>
        <p className="mt-6 text-2xl text-zinc-300">{message}</p>
        {children}
      </div>
    </div>
  )
}
