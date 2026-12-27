import type { Torrent } from '../api/types'
import { languageLabel } from './format'

const LANGUAGES = ['dual', 'dubbed', null, 'subtitled']
const RESOLUTIONS = ['1080p', '2160p', '720p']

const positionIn = <T>(order: T[], value: T) => {
  const position = order.indexOf(value)
  return position === -1 ? order.length : position
}

const byPreference = (a: Torrent, b: Torrent) =>
  Number(b.cached === true) - Number(a.cached === true) ||
  positionIn(LANGUAGES, a.language) - positionIn(LANGUAGES, b.language) ||
  positionIn(RESOLUTIONS, a.resolution ?? '') - positionIn(RESOLUTIONS, b.resolution ?? '')

export const bestFirst = (torrents: Torrent[]) => torrents.filter((torrent) => torrent.infohash).sort(byPreference)

export const copyLabel = (torrent: Torrent) =>
  [torrent.resolution, torrent.language && languageLabel(torrent.language), torrent.size].filter(Boolean).join(' · ')
