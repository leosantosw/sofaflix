import type { TorrentLanguage } from '../api/types'

const pad = (value: number) => String(value).padStart(2, '0')

export function clock(seconds: number) {
  if (!Number.isFinite(seconds)) return '--:--'
  const total = Math.floor(seconds)
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  return hours ? `${hours}:${pad(minutes)}:${pad(total % 60)}` : `${minutes}:${pad(total % 60)}`
}

const LONGEST_ETA_S = 24 * 3600

export function eta(seconds: number | null) {
  if (!seconds || seconds > LONGEST_ETA_S) return null
  const minutes = Math.ceil(seconds / 60)
  return minutes < 60 ? `cerca de ${minutes} min` : `cerca de ${Math.floor(minutes / 60)}h${pad(minutes % 60)}`
}

export const episodeLabel = (season: number | null | undefined, episode: number | null | undefined) =>
  [season !== null && season !== undefined ? `T${season}` : null, episode !== null && episode !== undefined ? `E${pad(episode)}` : null]
    .filter(Boolean)
    .join(' ')

export const formatBytes = (bytes: number | null) => {
  if (!bytes) return null
  const gb = bytes / 1024 ** 3
  return gb >= 1 ? `${gb.toFixed(2)} GB` : `${(bytes / 1024 ** 2).toFixed(0)} MB`
}

const LANGUAGE_LABELS: Record<TorrentLanguage, string> = {
  dual: 'Dual Áudio',
  dubbed: 'Dublado',
  subtitled: 'Legendado',
}

export const languageLabel = (language: TorrentLanguage | null) => (language ? LANGUAGE_LABELS[language] : null)

const SOURCE_NAMES: Record<string, string> = {
  'torrents-csv': 'Torrents-CSV',
  'amigos-share-club': 'ASC',
}

export const sourceName = (source: string) =>
  SOURCE_NAMES[source] ??
  source
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')
