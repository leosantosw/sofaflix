import type { Kind } from '../api/types'

export interface FocusMemory {
  rowIndex: number
  categoryId: string
  itemIndex: number
  workId: number
}

const memory = new Map<Kind, FocusMemory>()

export const recall = (kind: Kind) => memory.get(kind)

export const remember = (kind: Kind, value: FocusMemory) => {
  memory.set(kind, value)
}

let lastResult: number | null = null

export const recallResult = () => lastResult

export const rememberResult = (id: number | null) => {
  lastResult = id
}
