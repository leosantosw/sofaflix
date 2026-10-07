import { SEARCH_PAGE_SIZE } from '../config'
import { cachedParam, request } from './client'
import type { SearchGenre, SearchPage, SearchResult } from './types'

interface RawSearchPage {
  results: SearchResult[]
  page: number
  total: number
  pages: number
}

export interface SearchQuery {
  text: string
  genre: string | null
}

export async function searchWorks({ text, genre }: SearchQuery, page: number, cached?: boolean): Promise<SearchPage> {
  const params = [`page=${page}`, `limit=${SEARCH_PAGE_SIZE}`]
  if (text.trim()) params.push(`q=${encodeURIComponent(text.trim())}`)
  if (genre) params.push(`genre=${encodeURIComponent(genre)}`)
  const raw = await request<RawSearchPage>(`/api/search?${params.join('&')}${cachedParam(cached)}`)
  return { items: raw.results, page: raw.page, total: raw.total, pages: raw.pages }
}

export async function listSearchGenres(): Promise<SearchGenre[]> {
  const { genres } = await request<{ genres: SearchGenre[] }>('/api/search/genres')
  return genres
}
