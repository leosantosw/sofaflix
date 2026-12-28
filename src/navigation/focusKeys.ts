import type { Kind } from '../api/types'

export const posterKey = (kind: Kind, categoryId: string, workId: number) => `poster-${kind}-${categoryId}-${workId}`
export type Section = Kind | 'search' | 'saved'

export const menuKey = (section: Section) => `menu-${section}`

const CONTENT_KEYS: Partial<Record<Section, string>> = {
  movie: 'home-content',
  series: 'home-content',
  saved: 'results',
}

export const contentKey = (section: Section) => CONTENT_KEYS[section] ?? null
export const keyboardKey = (name: string) => `keyboard-${name}`
export const KEYBOARD_EDGE = ['erase', 'f', 'l', 'r', 'x', '4', '0']
export const genreKey = (id: string) => `genre-${id}`
export const resultKey = (id: number) => `result-${id}`
export const DOWNLOAD_KEY = 'download-progress'
export const torrentKey = (torrentId: number) => `torrent-${torrentId}`
export const seasonKey = (season: number) => `season-${season}`
export const episodeKey = (season: number, episode: number | null) => `episode-${season}-${episode ?? 'pack'}`
export const fileKey = (fileId: number) => `file-${fileId}`
