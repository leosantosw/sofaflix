import { request } from './client'

export interface EpisodeSegments {
  intro: { start: number; end: number } | null
  credits: { start: number; end: number | null } | null
  duration: number | null
}

export const getSegments = (seriesId: number, season: number, episode: number) =>
  request<EpisodeSegments>(`/api/series/${seriesId}/segments?season=${season}&episode=${episode}`)
