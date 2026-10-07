import type { Kind } from '../api/types'
import type { EpisodeRef } from './episodes'
import { episodeLabel } from './format'

const STORAGE_KEY = 'tracker-indexer:continue'
const MAX_ENTRIES = 30
const MIN_POSITION_S = 60
const END_MARGIN_S: Record<Kind, number> = { movie: 15 * 60, series: 5 * 60 }
const END_MARGIN_MAX_SHARE = 0.2

export interface ResumeTarget {
  kind: Kind
  workId: number
  title: string
  poster: string | null
  backdrop: string | null
  logo?: string | null
  hash: string
  season: number | null
  episode: number | null
  label: string | null
  next?: EpisodeRef | null
}

export interface ResumeEntry extends ResumeTarget {
  position: number
  duration: number
  at: number
  upNext?: boolean
}

type Entries = Record<string, ResumeEntry>

const keyOf = (kind: Kind, workId: number) => `${kind}-${workId}`

const isFinished = (kind: Kind, position: number, duration: number) =>
  duration - position < Math.min(END_MARGIN_S[kind], duration * END_MARGIN_MAX_SHARE)

function read(): Entries {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    return stored && typeof stored === 'object' ? stored : {}
  } catch {
    return {}
  }
}

function write(entries: Entries) {
  const kept = Object.values(entries)
    .sort((a, b) => b.at - a.at)
    .slice(0, MAX_ENTRIES)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Object.fromEntries(kept.map((entry) => [keyOf(entry.kind, entry.workId), entry]))))
  } catch {
    return
  }
}

const unfinished = (entry: ResumeEntry | undefined) =>
  entry && (entry.upNext || !isFinished(entry.kind, entry.position, entry.duration)) ? entry : null

const upNextEntry = (target: ResumeTarget, next: EpisodeRef): ResumeEntry => ({
  ...target,
  ...next,
  label: episodeLabel(next.season, next.episode) || null,
  next: null,
  position: 0,
  duration: 0,
  at: Date.now(),
  upNext: true,
})

export const resumeOf = (kind: Kind, workId: number): ResumeEntry | null => unfinished(read()[keyOf(kind, workId)])

export const continueList = (kind: Kind) =>
  Object.values(read())
    .filter((entry) => entry.kind === kind && unfinished(entry))
    .sort((a, b) => b.at - a.at)

export function saveProgress(target: ResumeTarget, position: number, duration: number) {
  if (!Number.isFinite(duration) || duration <= 0) return
  const entries = read()
  const key = keyOf(target.kind, target.workId)

  if (isFinished(target.kind, position, duration)) {
    if (target.next) entries[key] = upNextEntry(target, target.next)
    else delete entries[key]
  } else if (position >= MIN_POSITION_S) entries[key] = { ...target, position, duration, at: Date.now() }
  else return

  write(entries)
}

export function forgetProgress(kind: Kind, workId: number) {
  const entries = read()
  delete entries[keyOf(kind, workId)]
  write(entries)
}

export const progressOf = (entry: ResumeEntry) => (entry.duration > 0 ? Math.min(1, entry.position / entry.duration) : 0)
