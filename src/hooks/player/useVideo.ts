import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'

export interface PlaybackState {
  playing: boolean
  loading: boolean
  failed: boolean
  current: number
  duration: number
  buffered: number
}

const INITIAL: PlaybackState = { playing: false, loading: true, failed: false, current: 0, duration: 0, buffered: 0 }

const bufferedEnd = (video: HTMLVideoElement) => (video.buffered.length ? video.buffered.end(video.buffered.length - 1) : 0)

export function useVideo(ref: RefObject<HTMLVideoElement | null>, url: string, onEnded: () => void, startAt = 0) {
  const endedRef = useRef(onEnded)
  const [state, setState] = useState<PlaybackState>(INITIAL)

  useLayoutEffect(() => {
    endedRef.current = onEnded
  })

  useEffect(() => {
    const video = ref.current
    if (!video) return

    const update = (patch: Partial<PlaybackState>) => setState((current) => ({ ...current, ...patch }))
    const progress = () => update({ current: video.currentTime, duration: video.duration || 0, buffered: bufferedEnd(video) })

    const listeners: Array<[keyof HTMLMediaElementEventMap, () => void]> = [
      ['play', () => update({ playing: true })],
      ['pause', () => update({ playing: false })],
      ['waiting', () => update({ loading: true })],
      ['playing', () => update({ loading: false, playing: true })],
      ['timeupdate', progress],
      ['progress', progress],
      ['error', () => update({ failed: true, loading: false })],
      ['ended', () => endedRef.current()],
    ]

    const seekToStart = () => {
      if (startAt > 0) video.currentTime = startAt
    }

    for (const [name, listener] of listeners) video.addEventListener(name, listener)
    video.addEventListener('loadedmetadata', seekToStart, { once: true })
    video.src = url
    video.play().catch(() => undefined)

    return () => {
      for (const [name, listener] of listeners) video.removeEventListener(name, listener)
      video.removeEventListener('loadedmetadata', seekToStart)
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [ref, url, startAt])

  const toggle = useCallback(() => {
    const video = ref.current
    if (!video) return
    if (video.paused) video.play().catch(() => undefined)
    else video.pause()
  }, [ref])

  const jump = useCallback((seconds: number) => {
    const video = ref.current
    if (video) video.currentTime = Math.max(0, video.currentTime + seconds)
  }, [ref])

  return { state, toggle, jump }
}
