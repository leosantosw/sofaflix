import { isWebOS } from '../lib/webos'
import { KEY } from './keys'

export type InputMode = 'keys' | 'pointer'

const ARROWS: readonly number[] = [...KEY.left, ...KEY.right, ...KEY.up, ...KEY.down]

let mode: InputMode = 'keys'
const listeners = new Set<() => void>()

function switchTo(next: InputMode) {
  if (next === mode) return
  mode = next
  for (const listener of listeners) listener()
}

export const inputMode = () => mode

export function subscribeInputMode(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function listenForInputMode() {
  if (isWebOS()) return
  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'touch' && (event.movementX || event.movementY)) switchTo('pointer')
    },
    { passive: true },
  )
  window.addEventListener('wheel', () => switchTo('pointer'), { passive: true })
  window.addEventListener('keydown', (event) => {
    if (ARROWS.includes(event.keyCode)) switchTo('keys')
  })
}

export function revealForKeys(element: HTMLElement | null) {
  if (mode === 'keys') element?.scrollIntoView({ block: 'nearest' })
}
