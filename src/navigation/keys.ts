export const KEY = {
  back: [461, 27, 8],
  ok: [13, 32],
  playPause: [415, 19, 179],
  left: [37],
  right: [39],
  up: [38],
  down: [40],
  fastForward: [417],
  rewind: [412],
} as const

export const isKey = (event: KeyboardEvent, keys: readonly number[]) => keys.includes(event.keyCode)
