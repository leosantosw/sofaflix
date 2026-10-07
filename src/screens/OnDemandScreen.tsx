import { useState } from 'react'
import type { SearchResult } from '../api/types'
import { GridPage } from '../components/GridPage'
import { DownloadIcon } from '../components/Icons'
import type { OnDemand } from '../hooks/useOnDemand'

let lastFocusedId: number | null = null

const rememberFocus = (work: SearchResult) => {
  lastFocusedId = work.id
}

function EmptyState() {
  return (
    <div className="flex h-full animate-appear flex-col items-center justify-center pb-24 text-center">
      <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white/[0.06] text-zinc-500">
        <DownloadIcon className="h-12 w-12" />
      </span>
      <p className="mt-8 text-3xl font-semibold">Tudo toca na hora</p>
      <p className="mt-3 max-w-2xl text-xl text-zinc-400">Nenhum título do catálogo precisa baixar antes de tocar.</p>
    </div>
  )
}

interface Props {
  onDemand: OnDemand
  onOpen: (work: SearchResult) => void
}

export function OnDemandScreen({ onDemand, onOpen }: Props) {
  const { results, total, status, error, loadMore, retry } = onDemand
  const [initialIndex] = useState(() => Math.max(0, results.findIndex((work) => work.id === lastFocusedId)))

  return (
    <GridPage
      section="demand"
      eyebrow="Baixa antes de tocar"
      title="Sob demanda"
      note="Estes títulos não estão em cache: o vídeo começa depois de alguns minutos de download."
      results={results}
      total={total}
      loading={status === 'loading' || status === 'idle'}
      error={status === 'error' ? { message: error ?? 'Erro desconhecido.', retry } : null}
      initialIndex={initialIndex}
      empty={<EmptyState />}
      onOpen={onOpen}
      onNearEnd={loadMore}
      onFocusItem={rememberFocus}
    />
  )
}
