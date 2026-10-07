import type { WorkDetail } from '../api/types'
import { StarIcon } from './Icons'

export function WorkMeta({ work }: { work: WorkDetail }) {
  const parts = [work.year, work.genres.slice(0, 3).join(', ')].filter(Boolean)

  return (
    <p className="mt-5 flex flex-wrap items-center gap-4 text-2xl text-zinc-300">
      {parts.map((part) => (
        <span key={String(part)}>{part}</span>
      ))}
      {work.rating !== null && (
        <span className="flex items-center gap-2 font-semibold text-amber-400">
          <StarIcon className="h-6 w-6" />
          {work.rating.toFixed(1)}
          {work.votes !== null && <span className="ml-2 text-lg font-normal text-zinc-500">({work.votes.toLocaleString('pt-BR')} votos)</span>}
        </span>
      )}
    </p>
  )
}
