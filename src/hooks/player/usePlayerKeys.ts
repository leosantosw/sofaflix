import { pause, resume } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { KEY, isKey } from '../../navigation/keys'

export type PlayerKey = 'ok' | 'playPause' | 'left' | 'right' | 'up' | 'down' | 'forward' | 'rewind'

const MAP: Array<[readonly number[], PlayerKey]> = [
  [KEY.ok, 'ok'],
  [KEY.playPause, 'playPause'],
  [KEY.left, 'left'],
  [KEY.right, 'right'],
  [KEY.up, 'up'],
  [KEY.down, 'down'],
  [KEY.fastForward, 'forward'],
  [KEY.rewind, 'rewind'],
]

export function usePlayerKeys(onKey: (key: PlayerKey) => void, enabled = true) {
  const latest = useRef(onKey)

  useLayoutEffect(() => {
    latest.current = onKey
  })

  useEffect(() => {
    if (!enabled) return
    pause()

    function listener(event: KeyboardEvent) {
      if (isKey(event, KEY.back)) return
      const match = MAP.find(([codes]) => isKey(event, codes))
      if (!match) return
      event.preventDefault()
      latest.current(match[1])
    }

    window.addEventListener('keydown', listener)
    return () => {
      window.removeEventListener('keydown', listener)
      resume()
    }
  }, [enabled])
}
