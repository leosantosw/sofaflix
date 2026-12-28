import { eta } from '../lib/format'
import { FocusButton } from './FocusButton'
import type { CoverWork } from './LoadingCover'
import { WorkTitle } from './WorkTitle'

interface Props {
  work: CoverWork
  progress: number
  remaining: number | null
  onClose: () => void
  onCancel: () => void
}

function headline(progress: number) {
  if (progress <= 0) return 'Preparando…'
  return progress >= 100 ? 'Quase pronto…' : 'Baixando'
}

export function DownloadProgress({ work, progress, remaining, onClose, onCancel }: Props) {
  const time = progress < 100 ? eta(remaining) : null

  return (
    <div className="absolute inset-0 flex animate-appear flex-col items-center justify-center bg-zinc-950">
      {work.backdrop && <img src={work.backdrop} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" />}
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
      <div className="relative flex flex-col items-center text-center">
        <WorkTitle
          title={work.title}
          logo={work.logo}
          logoClassName="max-h-[13rem] max-w-[40rem]"
          textClassName="line-clamp-2 max-w-5xl font-title text-[5rem] leading-[1.1]"
        />
        <div className="mt-14 w-[44rem]">
          <div className="flex items-end justify-between">
            <span className="pb-1 text-2xl text-zinc-300">{headline(progress)}</span>
            <span className="text-6xl font-bold tabular-nums">{progress}%</span>
          </div>
          <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full w-full origin-left rounded-full bg-brand transition-transform duration-1000 ease-out"
              style={{ transform: `scaleX(${Math.max(progress, 1) / 100})` }}
            />
          </div>
          <div className="mt-5 flex h-7 justify-between text-xl text-zinc-400">
            <span>Começa sozinho quando terminar</span>
            {time && <span>{time}</span>}
          </div>
        </div>
        <div className="mt-14 flex gap-4">
          <FocusButton autoFocus variant="secondary" onPress={onClose}>
            Continuar em segundo plano
          </FocusButton>
          <FocusButton variant="secondary" onPress={onCancel}>
            Cancelar
          </FocusButton>
        </div>
      </div>
    </div>
  )
}
