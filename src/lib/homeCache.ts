import type { Category, Kind } from '../api/types'

const INSTANT_ONLY_KEY = 'tracker-indexer:instant-only'
const homeKey = (kind: Kind) => `tracker-indexer:home:${kind}`

interface KeptHome {
  instantOnly: boolean
  categories: Category[]
}

function read<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null')
  } catch {
    return null
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    localStorage.removeItem(key)
  }
}

export const keptInstantOnly = () => read<boolean>(INSTANT_ONLY_KEY)

export const keepInstantOnly = (value: boolean) => write(INSTANT_ONLY_KEY, value)

export function keptHome(kind: Kind, instantOnly: boolean) {
  const kept = read<KeptHome>(homeKey(kind))
  return kept?.instantOnly === instantOnly && kept.categories?.length ? kept.categories : null
}

export const keepHome = (kind: Kind, instantOnly: boolean, categories: Category[]) => write(homeKey(kind), { instantOnly, categories })
