import type { Torrent } from '../api/types'

export interface Episode {
  episode: number
  torrents: Torrent[]
}

export interface Season {
  season: number
  packs: Torrent[]
  episodes: Episode[]
}

const lastSeason = (torrent: Torrent) => torrent.seasonEnd ?? torrent.season ?? 0
const lastEpisode = (torrent: Torrent) => torrent.episodeEnd ?? torrent.episode ?? 0

export const byAvailability = (a: Torrent, b: Torrent) => Number(b.cached === true) - Number(a.cached === true)

function seasonNumbers(torrents: Torrent[]) {
  const numbers = new Set<number>()
  for (const torrent of torrents) {
    if (torrent.season === null || torrent.season === undefined) continue
    for (let season = torrent.season; season <= lastSeason(torrent); season++) numbers.add(season)
  }
  return [...numbers].sort((a, b) => a - b)
}

function episodesOf(torrents: Torrent[], season: number): Episode[] {
  const byEpisode = new Map<number, Torrent[]>()
  for (const torrent of torrents) {
    if (torrent.season !== season || torrent.seasonEnd || torrent.episode === null || torrent.episode === undefined) continue
    for (let episode = torrent.episode; episode <= lastEpisode(torrent); episode++) {
      byEpisode.set(episode, [...(byEpisode.get(episode) ?? []), torrent])
    }
  }
  return [...byEpisode.entries()]
    .sort(([a], [b]) => a - b)
    .map(([episode, copies]) => ({ episode, torrents: [...copies].sort(byAvailability) }))
}

const packsOf = (torrents: Torrent[], season: number) =>
  torrents
    .filter((torrent) => (torrent.episode === null || torrent.episode === undefined) && torrent.season !== null && torrent.season !== undefined)
    .filter((torrent) => (torrent.season as number) <= season && season <= lastSeason(torrent))
    .sort(byAvailability)

export const groupSeasons = (torrents: Torrent[]): Season[] =>
  seasonNumbers(torrents).map((season) => ({ season, packs: packsOf(torrents, season), episodes: episodesOf(torrents, season) }))

export const isPack = (torrent: Torrent) => torrent.episode === null || torrent.episode === undefined || Boolean(torrent.episodeEnd)
