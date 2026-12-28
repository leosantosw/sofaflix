export type Kind = 'movie' | 'series'

export interface WorkCard {
  id: number
  title: string
  year: number | null
  poster: string | null
  backdrop: string | null
  logo: string | null
  rating: number | null
  genres?: string[]
  overview?: string | null
}

export interface WorkPage {
  items: WorkCard[]
  page: number
  total: number
  pages: number
}

export interface SearchResult extends WorkCard {
  type: Kind
  cached?: boolean | null
}

export interface SearchPage {
  items: SearchResult[]
  page: number
  total: number
  pages: number
}

export interface SearchGenre {
  id: string
  title: string
  total: number
}

export interface Category {
  id: string
  title: string
  total: number
  items: WorkCard[]
}

export type TorrentLanguage = 'dual' | 'dubbed' | 'subtitled'

export interface Torrent {
  id: number
  name: string
  seeders: number | null
  leechers: number | null
  size: string | null
  resolution: string | null
  release: string | null
  videoCodec: string | null
  audio: string | null
  hdr: string | null
  language: TorrentLanguage | null
  infohash: string | null
  source: string
  cached: boolean | null
  season?: number | null
  episode?: number | null
  seasonEnd?: number | null
  episodeEnd?: number | null
}

export interface WorkDetail extends WorkCard {
  genres: string[]
  overview: string | null
  votes: number | null
  trailer: string | null
  torrents: Torrent[]
}

export interface VideoFile {
  id: number
  name: string
  size: number | null
  season: number | null
  episode: number | null
}

export interface SubtitleFile {
  id: number
  name: string
  url: string
  language: string | null
  format: 'srt' | 'vtt'
  forced: boolean
  hearingImpaired: boolean
}

export interface ReadyStream {
  url: string
  file?: VideoFile
  files?: VideoFile[]
  subtitles?: SubtitleFile[]
}

export interface Want {
  season?: number
  episode?: number
}

export type StreamStatus =
  | ({ status: 'ready' } & ReadyStream)
  | { status: 'downloading'; progress: number; eta: number | null }
  | { status: 'queued' }
  | { status: 'failed'; reason?: string; files?: VideoFile[] }
