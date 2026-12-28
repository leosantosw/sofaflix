import type { EpisodeInfo } from '../api/extras'
import type { Torrent, VideoFile } from '../api/types'
import { bestFirst } from './copies'

export interface EpisodeRef {
  hash: string
  season: number
  episode: number
}

export interface Episode {
  episode: number
  torrents: Torrent[]
}

export interface Season {
  season: number
  packs: Torrent[]
  episodes: Episode[]
}

export interface EpisodeItem {
  episode: number | null
  copies: Torrent[]
  info: EpisodeInfo | null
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

export function copiesOfEpisode(seasons: Season[], season?: number, episode?: number) {
  const found = seasons.find((item) => item.season === season)
  if (!found) return []
  const own = found.episodes.find((item) => item.episode === episode)?.torrents ?? []
  return bestFirst([...own, ...found.packs])
}

function preferredHash(copies: Torrent[], like?: Torrent) {
  const playable = bestFirst(copies)
  const chosen =
    (like && playable.find((copy) => copy.language === like.language && copy.resolution === like.resolution)) ??
    (like && playable.find((copy) => copy.language === like.language)) ??
    playable[0]
  return chosen?.infohash ?? null
}

function nextInSameCopy(current: EpisodeRef, files: VideoFile[]) {
  const later = files
    .filter((file) => file.season === null || file.season === current.season)
    .flatMap((file) => (file.episode !== null && file.episode > current.episode ? [file.episode] : []))
  return later.length ? { ...current, episode: Math.min(...later) } : null
}

function laterInSeason(season: Season, after: number, like?: Torrent): EpisodeRef | null {
  for (const item of season.episodes) {
    if (item.episode <= after) continue
    const hash = preferredHash(item.torrents, like)
    if (hash) return { hash, season: season.season, episode: item.episode }
  }
  return null
}

export function firstOfSeason(season: Season, like?: Torrent): EpisodeRef | null {
  const opening = season.episodes.find((item) => item.episode === 1)
  const openingHash = opening && preferredHash(opening.torrents, like)
  if (openingHash) return { hash: openingHash, season: season.season, episode: 1 }

  const packHash = preferredHash(season.packs, like)
  if (packHash) return { hash: packHash, season: season.season, episode: 1 }

  return laterInSeason(season, 0, like)
}

export function nextEpisode(seasons: Season[], current: EpisodeRef, files: VideoFile[] = [], like?: Torrent): EpisodeRef | null {
  const sameCopy = nextInSameCopy(current, files)
  if (sameCopy) return sameCopy

  const playing = seasons.find((season) => season.season === current.season)
  const sameSeason = playing && laterInSeason(playing, current.episode, like)
  if (sameSeason) return sameSeason

  for (const season of seasons) {
    if (season.season <= current.season) continue
    const first = firstOfSeason(season, like)
    if (first) return first
  }
  return null
}

const today = () => new Date().toLocaleDateString('sv-SE')

export function episodeItems({ packs, episodes }: Season, infos: EpisodeInfo[]): EpisodeItem[] {
  const now = today()
  const byNumber = new Map(infos.map((info) => [info.episode, info]))
  const own = new Map(episodes.map((item) => [item.episode, item.torrents]))
  const inPacks = packs.length ? infos.filter((info) => info.airDate && info.airDate <= now).map((info) => info.episode) : []

  const items: EpisodeItem[] = [...new Set([...own.keys(), ...inPacks])]
    .sort((a, b) => a - b)
    .map((episode) => {
      const info = byNumber.get(episode) ?? null
      return { episode, copies: bestFirst([...(own.get(episode) ?? []), ...packs], info?.minutes), info }
    })

  if (packs.length && !inPacks.length) items.unshift({ episode: null, copies: bestFirst(packs), info: null })
  return items.filter((item) => item.copies.length)
}
