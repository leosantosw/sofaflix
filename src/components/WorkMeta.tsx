import type { WorkCard } from '../api/types'
import { StarIcon } from './Icons'

interface Props {
  work: WorkCard & { votes?: number | null }
}

export function WorkMeta({ work }: Props) {
  const parts = [work.year, (work.genres ?? []).slice(0, 3).join(', ')].filter(Boolean)

  return (
    <p className="mt-5 flex min-h-8 flex-wrap items-center gap-4 text-2xl text-zinc-300">
      {parts.map((part) => (
        <span key={String(part)}>{part}</span>
      ))}
      {work.rating !== null && (
        <span className="flex items-center gap-2.5 font-semibold text-zinc-100">
          <StarIcon className="h-[1.375rem] w-[1.375rem] text-amber-400" />
          {work.rating.toFixed(1)}
          {typeof work.votes === 'number' && <span className="ml-2 text-xl font-normal text-zinc-500">({work.votes.toLocaleString('pt-BR')} votos)</span>}
        </span>
      )}
    </p>
  )
}
