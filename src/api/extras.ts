import { request } from './client'

export interface EpisodeInfo {
  episode: number
  title: string | null
  overview: string | null
  still: string | null
  minutes: number | null
  airDate: string | null
}

export interface Actor {
  name: string
  character: string | null
  photo: string | null
}

export interface SeasonInfo {
  episodes: EpisodeInfo[]
  cast: Actor[]
}

export const getSeason = (seriesId: number, season: number) =>
  request<SeasonInfo>(`/api/series/${seriesId}/episodes?season=${season}`)

export const getMovieCast = async (movieId: number) => (await request<{ cast: Actor[] }>(`/api/movies/${movieId}/cast`)).cast
