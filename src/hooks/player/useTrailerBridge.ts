import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { isTrailerEvent, trailerFrameUrl, youtubeId, type TrailerCommand } from '../../lib/trailer'
import type { PlaybackState } from './useVideo'

const SLOW_AFTER_MS = 10000
const GIVE_UP_AFTER_MS = 45000

const INITIAL: PlaybackState = { playing: false, loading: true, failed: false, current: 0, duration: 0, buffered: 0 }

const reason = (error: unknown) => (error instanceof Error ? error.message : 'motivo desconhecido')

export function useTrailerBridge(url: string, onEnded: () => void) {
  const frame = useRef<HTMLIFrameElement>(null)
  const endedRef = useRef(onEnded)
  const playingRef = useRef(false)
  const [videoId] = useState(() => youtubeId(url))
  const [src, setSrc] = useState<string | null>(null)
  const [state, setState] = useState<PlaybackState>(INITIAL)
  const [error, setError] = useState<string | null>(videoId ? null : 'O link do trailer é inválido.')
  const [slow, setSlow] = useState(false)

  useLayoutEffect(() => {
    endedRef.current = onEnded
  })

  useEffect(() => {
    if (!videoId) return
    let current = true
    trailerFrameUrl(videoId).then(
      (frameUrl) => current && setSrc(frameUrl),
      (cause: unknown) => current && setError(`Não foi possível abrir o trailer: ${reason(cause)}.`),
    )
    return () => {
      current = false
    }
  }, [videoId])

  const send = useCallback((command: TrailerCommand, seconds = 0) => {
    frame.current?.contentWindow?.postMessage({ tvTrailerCommand: command, seconds }, '*')
  }, [])

  useEffect(() => {
    if (!src) return
    let started = false
    const slowTimer = window.setTimeout(() => {
      if (started) return
      setSlow(true)
      send('play')
    }, SLOW_AFTER_MS)
    const giveUpTimer = window.setTimeout(() => {
      if (!started) setError('O YouTube não começou a tocar o trailer. Tente de novo em instantes.')
    }, GIVE_UP_AFTER_MS)

    function onMessage(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow || !isTrailerEvent(event.data)) return
      const data = event.data
      if (data.tvTrailer === 'time') return setState((current) => ({ ...current, current: data.detail.at, duration: data.detail.total }))
      if (data.tvTrailer === 'ended') return endedRef.current()
      if (data.tvTrailer === 'failed') return setError(`Não foi possível tocar o trailer: ${data.detail}.`)
      started = true
      setSlow(false)
      window.clearTimeout(slowTimer)
      window.clearTimeout(giveUpTimer)
      playingRef.current = data.tvTrailer === 'playing'
      setState((current) => ({ ...current, playing: playingRef.current, loading: false }))
    }

    window.addEventListener('message', onMessage)
    return () => {
      window.clearTimeout(slowTimer)
      window.clearTimeout(giveUpTimer)
      window.removeEventListener('message', onMessage)
    }
  }, [src, send])

  const toggle = useCallback(() => send(playingRef.current ? 'pause' : 'play'), [send])
  const jump = useCallback((seconds: number) => send('seek', seconds), [send])

  return { frame, src, state, error, slow, toggle, jump }
}
