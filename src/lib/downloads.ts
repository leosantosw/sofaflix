import type { Kind, Want } from '../api/types'
import { DOWNLOAD_KEEP_MS } from '../config'

const STORAGE_KEY = 'tracker-indexer:downloads'

export interface Download {
  kind: Kind
  workId: number
  hash: string
  want: Want
  pick: boolean
  at: number
}

export type Owner = Pick<Download, 'kind' | 'workId'>

const listeners = new Set<() => void>()

export const storedDownloads = () => localStorage.getItem(STORAGE_KEY)

export function onDownloadsChange(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function parse(stored: string | null): Download[] {
  try {
    const list = JSON.parse(stored ?? '[]')
    return Array.isArray(list) ? list.filter(({ at }: Download) => Date.now() - at < DOWNLOAD_KEEP_MS) : []
  } catch {
    return []
  }
}

function write(downloads: Download[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(downloads))
  } catch {
    return
  }
  for (const listener of listeners) listener()
}

const isSame = (a: Pick<Download, 'hash' | 'want'>, b: Pick<Download, 'hash' | 'want'>) =>
  a.hash.toLowerCase() === b.hash.toLowerCase() && a.want.season === b.want.season && a.want.episode === b.want.episode

export const latestDownload = ({ kind, workId }: Owner, stored = storedDownloads()) =>
  parse(stored).find((download) => download.kind === kind && download.workId === workId) ?? null

export function rememberDownload(download: Omit<Download, 'at'>) {
  const known = parse(storedDownloads())
  if (known[0] && isSame(known[0], download)) return
  write([{ ...download, at: Date.now() }, ...known.filter((item) => !isSame(item, download))])
}

export function forgetDownload(hash: string, want: Want) {
  const known = parse(storedDownloads())
  const kept = known.filter((item) => !isSame(item, { hash, want }))
  if (kept.length < known.length) write(kept)
}
