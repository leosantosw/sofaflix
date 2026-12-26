const STORAGE_KEY = 'tracker-indexer:subtitle-style'

export type StyleOptionId = 'size' | 'position'

interface Level {
  label: string
  css: number
  native: number
}

const LEVELS: Record<StyleOptionId, { label: string; levels: Level[] }> = {
  size: {
    label: 'Tamanho',
    levels: [
      { label: 'Pequena', css: 32, native: 0 },
      { label: 'Média', css: 40, native: 1 },
      { label: 'Grande', css: 50, native: 2 },
      { label: 'Enorme', css: 60, native: 3 },
    ],
  },
  position: {
    label: 'Posição',
    levels: [
      { label: 'Mais alta', css: 76, native: 2 },
      { label: 'Padrão', css: 84, native: 0 },
      { label: 'Mais baixa', css: 92, native: -2 },
    ],
  },
}

const OPTION_IDS: StyleOptionId[] = ['size', 'position']
const DEFAULTS: Record<StyleOptionId, number> = { size: 1, position: 1 }

export interface StyleOption {
  id: StyleOptionId
  label: string
  value: string
  hasPrevious: boolean
  hasNext: boolean
}

function read(): Record<StyleOptionId, number> {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    const levelOf = (id: StyleOptionId) => (LEVELS[id].levels[stored?.[id]] ? Number(stored[id]) : DEFAULTS[id])
    return { size: levelOf('size'), position: levelOf('position') }
  } catch {
    return { ...DEFAULTS }
  }
}

const chosen = read()

export const subtitleStyle = () => ({
  size: LEVELS.size.levels[chosen.size],
  position: LEVELS.position.levels[chosen.position],
})

export const styleOptions = (): StyleOption[] =>
  OPTION_IDS.map((id) => ({
    id,
    label: LEVELS[id].label,
    value: LEVELS[id].levels[chosen[id]].label,
    hasPrevious: chosen[id] > 0,
    hasNext: chosen[id] < LEVELS[id].levels.length - 1,
  }))

export function moveStyle(id: StyleOptionId, delta: number) {
  const next = chosen[id] + delta
  if (!LEVELS[id].levels[next]) return false
  chosen[id] = next
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chosen))
  } catch {
    return true
  }
  return true
}
