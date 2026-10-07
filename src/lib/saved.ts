import type { Kind, WorkCard } from '../api/types'

const STORAGE_KEY = 'tracker-indexer:saved'

export interface SavedWork extends WorkCard {
  kind: Kind
  at: number
}

type Entries = Record<string, SavedWork>

const keyOf = (kind: Kind, workId: number) => `${kind}-${workId}`

function read(): Entries {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    return stored && typeof stored === 'object' ? stored : {}
  } catch {
    return {}
  }
}

function write(entries: Entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    return
  }
}

export const isSaved = (kind: Kind, workId: number) => keyOf(kind, workId) in read()

export function setSaved(kind: Kind, work: WorkCard, saved: boolean) {
  const entries = read()
  const key = keyOf(kind, work.id)
  if (saved) {
    const { id, title, year, poster, backdrop, logo, rating } = work
    entries[key] = { id, title, year, poster, backdrop, logo, rating, kind, at: Date.now() }
  } else {
    delete entries[key]
  }
  write(entries)
}

export const savedList = () =>
  Object.values(read())
    .map((entry) => ({ ...entry, logo: entry.logo ?? null }))
    .sort((a, b) => b.at - a.at)
