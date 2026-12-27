import { PAGE_SIZE, PREVIEW_SIZE } from '../config'
import { ApiError, cachedParam, request } from './client'
import type { Category, Kind, WorkCard, WorkDetail, WorkPage } from './types'

const ROUTES: Record<Kind, { path: string; key: 'movies' | 'series' }> = {
  movie: { path: '/api/movies', key: 'movies' },
  series: { path: '/api/series', key: 'series' },
}

type RawCategory = Omit<Category, 'items'> & Partial<Record<'movies' | 'series', WorkCard[]>>

type RawPage = { page: number; total: number; pages: number } & Partial<Record<'movies' | 'series', WorkCard[]>>

const OUTDATED = 'O servidor devolveu o catálogo errado. Reinicie o tracker-indexer (npm run serve) para listar séries.'

export async function listCategories(kind: Kind, cached?: boolean): Promise<Category[]> {
  const { categories } = await request<{ categories: RawCategory[] }>(`/api/categories?type=${kind}&preview=${PREVIEW_SIZE}${cachedParam(cached)}`)
  const { key } = ROUTES[kind]
  const other = key === 'movies' ? 'series' : 'movies'

  if (categories.length && categories.every((category) => !category[key] && category[other])) throw new ApiError(OUTDATED, 200)

  return categories
    .map(({ id, title, total, ...rest }) => ({ id, title, total, items: rest[key] ?? [] }))
    .filter((category) => category.items.length > 0)
}

export async function listWorks(kind: Kind, category: string, page: number, cached?: boolean): Promise<WorkPage> {
  const { path, key } = ROUTES[kind]
  const raw = await request<RawPage>(`${path}?category=${encodeURIComponent(category)}&page=${page}&limit=${PAGE_SIZE}${cachedParam(cached)}`)
  return { items: raw[key] ?? [], page: raw.page, total: raw.total, pages: raw.pages }
}

export async function listSimilar(kind: Kind, id: number, cached?: boolean): Promise<WorkCard[]> {
  const { path, key } = ROUTES[kind]
  const raw = await request<Partial<Record<'movies' | 'series', WorkCard[]>>>(`${path}/${id}/similar?limit=${PREVIEW_SIZE}${cachedParam(cached)}`)
  return raw[key] ?? []
}

export const getWork = (kind: Kind, id: number) => request<WorkDetail>(`${ROUTES[kind].path}/${id}`)
