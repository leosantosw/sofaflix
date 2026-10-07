import { useState } from 'react'
import type { SearchResult } from '../api/types'
import { GridPage } from '../components/GridPage'
import { BookmarkIcon } from '../components/Icons'
import { savedList } from '../lib/saved'

let lastFocusedId: number | null = null

const rememberFocus = (work: SearchResult) => {
  lastFocusedId = work.id
}

function EmptyState() {
  return (
    <div className="flex h-full animate-appear flex-col items-center justify-center pb-24 text-center">
      <span className="flex h-24 w-24 items-center justify-center rounded-full bg-white/[0.06] text-zinc-500">
        <BookmarkIcon className="h-12 w-12" />
      </span>
      <p className="mt-8 text-3xl font-semibold">Nada salvo ainda</p>
      <p className="mt-3 max-w-2xl text-xl text-zinc-400">Abra um filme ou uma série e escolha Salvar para guardar aqui o que quer assistir.</p>
    </div>
  )
}

export function SavedScreen({ onOpen }: { onOpen: (work: SearchResult) => void }) {
  const [works] = useState<SearchResult[]>(() => savedList().map(({ kind, at: _at, ...card }) => ({ ...card, type: kind })))
  const [initialIndex] = useState(() => Math.max(0, works.findIndex((work) => work.id === lastFocusedId)))

  return (
    <GridPage
      section="saved"
      eyebrow="Sua lista"
      title="Salvos"
      results={works}
      total={works.length}
      initialIndex={initialIndex}
      empty={<EmptyState />}
      onOpen={onOpen}
      onFocusItem={rememberFocus}
    />
  )
}
