import type { Torrent } from '../api/types'
import { ASSUMED_MBPS, COPY_HEADROOM, COPY_MAX_MBPS, EPISODE_MINUTES, MOVIE_MINUTES } from '../config'
import { connectionSpeed, toMbps } from './connection'
import { languageLabel } from './format'

const LANGUAGES = ['dual', 'dubbed', null, 'subtitled']
const RESOLUTIONS = ['1080p', '720p']
const BEYOND_FULL_HD = '2160p'

const positionIn = <T>(order: T[], value: T) => {
  const position = order.indexOf(value)
  return position === -1 ? order.length : position
}

const UNITS: Record<string, number> = { KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 }

function bytesOf(size: string | null) {
  const [, amount, unit] = size?.match(/^([\d.]+)\s*([KMGT]B)$/i) ?? []
  return amount ? Number(amount) * UNITS[unit.toUpperCase()] : null
}

const isMissing = (value: number | null | undefined) => value === null || value === undefined

export const isPack = (torrent: Torrent) => isMissing(torrent.episode) || Boolean(torrent.episodeEnd)

function neededMbps(torrent: Torrent, minutes?: number | null) {
  const series = !isMissing(torrent.season)
  if (series && isPack(torrent)) return null
  const bytes = bytesOf(torrent.size)
  return bytes && toMbps(bytes, (minutes || (series ? EPISODE_MINUTES : MOVIE_MINUTES)) * 60)
}

function byConnection(speed: number, minutes?: number | null) {
  const limit = Math.min(COPY_MAX_MBPS, speed / COPY_HEADROOM)
  const excess = (torrent: Torrent) => Math.max(0, (neededMbps(torrent, minutes) ?? 0) - limit)
  return (a: Torrent, b: Torrent) => excess(a) - excess(b)
}

const byQuality = (minutes?: number | null) => (a: Torrent, b: Torrent) =>
  (neededMbps(b, minutes) ?? 0) - (neededMbps(a, minutes) ?? 0)

const byPreference = (a: Torrent, b: Torrent) =>
  Number(a.resolution === BEYOND_FULL_HD) - Number(b.resolution === BEYOND_FULL_HD) ||
  Number(b.cached === true) - Number(a.cached === true) ||
  positionIn(LANGUAGES, a.language) - positionIn(LANGUAGES, b.language)

const byResolution = (a: Torrent, b: Torrent) =>
  positionIn(RESOLUTIONS, a.resolution ?? '') - positionIn(RESOLUTIONS, b.resolution ?? '')

export function bestFirst(torrents: Torrent[], minutes?: number | null, speed = connectionSpeed() ?? ASSUMED_MBPS) {
  const lighter = byConnection(speed, minutes)
  const richer = byQuality(minutes)
  return torrents
    .filter((torrent) => torrent.infohash)
    .sort((a, b) => byPreference(a, b) || lighter(a, b) || byResolution(a, b) || richer(a, b))
}

export interface CopySwitch {
  copies: Torrent[]
  season?: number
  episode?: number
  startAt: number
}

export const otherCopies = (copies: Torrent[], hash: string) =>
  copies.filter((copy) => copy.infohash?.toLowerCase() !== hash.toLowerCase())

export const copyLabel = (torrent: Torrent) =>
  [torrent.resolution, torrent.language && languageLabel(torrent.language), torrent.size].filter(Boolean).join(' · ')
