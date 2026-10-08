import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { BUFFER_IDLE_MS, RETRY_DELAYS_MS, SEEK_BUFFER_S, STALL_BUFFER_S, START_BUFFER_S, STUCK_RELOAD_MS } from '../../config'
import { bufferedAhead, bufferedEnd, failureKind, isRecoverableError, type PlaybackFailure } from '../../lib/playback'

export interface PlaybackState {
  playing: boolean
  loading: boolean
  failure: PlaybackFailure | null
  cushion: number | null
  current: number
  duration: number
  buffered: number
}

export const INITIAL_PLAYBACK: PlaybackState = { playing: false, loading: true, failure: null, cushion: null, current: 0, duration: 0, buffered: 0 }

const HOLD_TICK_MS = 500
const SEEK_WAIT_WINDOW_MS = 1500
const GROWTH_STEP_S = 0.1

interface Options {
  url: string
  startAt?: number
  onEnded: () => void
  refreshUrl?: () => Promise<string>
}

interface Commands {
  toggle: () => void
  jump: (seconds: number) => void
  seekTo: (seconds: number) => void
}

export function useVideo(ref: RefObject<HTMLVideoElement | null>, { url, startAt = 0, onEnded, refreshUrl }: Options) {
  const endedRef = useRef(onEnded)
  const refreshRef = useRef(refreshUrl)
  const commands = useRef<Commands | null>(null)
  const [state, setState] = useState<PlaybackState>(INITIAL_PLAYBACK)

  useLayoutEffect(() => {
    endedRef.current = onEnded
    refreshRef.current = refreshUrl
  })

  useEffect(() => {
    const video = ref.current
    if (!video) return

    const update = (patch: Partial<PlaybackState>) => setState((current) => ({ ...current, ...patch }))
    let source = url
    let resumeAt = startAt
    let started = false
    let played = false
    let wantsPlay = true
    let holdTarget: number | null = null
    let lastAhead = 0
    let grewAt = 0
    let seekedAt = 0
    let attempts = 0
    let retryTimer: number | undefined
    let disposed = false

    const hold = (target: number) => {
      holdTarget = target
      lastAhead = bufferedAhead(video)
      grewAt = Date.now()
      if (!video.paused) video.pause()
      update({ loading: true, cushion: 0 })
    }

    const release = () => {
      holdTarget = null
      update({ cushion: null })
      if (wantsPlay) video.play().catch(() => undefined)
    }

    const fail = (failure: PlaybackFailure) => {
      holdTarget = null
      update({ failure, loading: false, cushion: null })
    }

    const load = (next: string) => {
      started = false
      source = next
      video.src = next
      hold(START_BUFFER_S)
    }

    const recover = () => {
      if (retryTimer !== undefined) return
      if (attempts >= RETRY_DELAYS_MS.length) return fail('network')
      holdTarget = null
      update({ loading: true, cushion: 0 })
      retryTimer = window.setTimeout(async () => {
        attempts++
        const next = await (refreshRef.current?.() ?? Promise.resolve(source)).catch(() => source)
        retryTimer = undefined
        if (!disposed) load(next)
      }, RETRY_DELAYS_MS[attempts])
    }

    const checkHold = () => {
      if (holdTarget === null) return
      const ahead = bufferedAhead(video)
      const remaining = Number.isFinite(video.duration) ? video.duration - video.currentTime : Infinity
      const target = Math.max(0, Math.min(holdTarget, remaining - 1))
      const now = Date.now()
      if (ahead > lastAhead + GROWTH_STEP_S) {
        lastAhead = ahead
        grewAt = now
      }
      update({ cushion: target > 0 ? Math.min(1, ahead / target) : 1 })

      const idle = now - grewAt
      if (ahead >= target || (ahead > 0 && idle >= BUFFER_IDLE_MS)) return release()
      if (idle >= STUCK_RELOAD_MS) recover()
    }

    const progress = () => {
      if (started && video.currentTime > 0) resumeAt = video.currentTime
      update({ current: video.currentTime, duration: video.duration || 0, buffered: bufferedEnd(video) })
    }

    const onMetadata = () => {
      started = true
      played = true
      if (resumeAt > 0) video.currentTime = resumeAt
    }

    const onSeeking = () => {
      seekedAt = Date.now()
      if (holdTarget !== null) hold(Math.max(holdTarget, SEEK_BUFFER_S))
    }

    const onWaiting = () => {
      if (!wantsPlay) return update({ loading: true })
      hold(Date.now() - seekedAt < SEEK_WAIT_WINDOW_MS ? SEEK_BUFFER_S : STALL_BUFFER_S)
    }

    const onPlaying = () => {
      attempts = 0
      update({ loading: false, playing: true, cushion: null })
    }

    const onError = () => {
      const code = video.error?.code
      if (isRecoverableError(code, played)) return recover()
      fail(failureKind(code, played))
    }

    const listeners: Array<[keyof HTMLMediaElementEventMap, () => void]> = [
      ['play', () => update({ playing: true })],
      ['pause', () => update({ playing: false })],
      ['waiting', onWaiting],
      ['playing', onPlaying],
      ['seeking', onSeeking],
      ['loadedmetadata', onMetadata],
      ['timeupdate', progress],
      ['progress', progress],
      ['error', onError],
      ['ended', () => endedRef.current()],
    ]

    commands.current = {
      toggle() {
        if (holdTarget !== null || !video.paused) {
          wantsPlay = false
          holdTarget = null
          video.pause()
          update({ loading: false, cushion: null })
          return
        }
        wantsPlay = true
        video.play().catch(() => undefined)
      },
      jump(seconds) {
        video.currentTime = Math.max(0, video.currentTime + seconds)
      },
      seekTo(seconds) {
        video.currentTime = Math.max(0, seconds)
      },
    }

    for (const [name, listener] of listeners) video.addEventListener(name, listener)
    const ticker = window.setInterval(checkHold, HOLD_TICK_MS)
    video.preload = 'auto'
    load(url)

    return () => {
      disposed = true
      commands.current = null
      window.clearInterval(ticker)
      window.clearTimeout(retryTimer)
      for (const [name, listener] of listeners) video.removeEventListener(name, listener)
      video.pause()
      video.removeAttribute('src')
      video.load()
    }
  }, [ref, url, startAt])

  const toggle = useCallback(() => commands.current?.toggle(), [])
  const jump = useCallback((seconds: number) => commands.current?.jump(seconds), [])
  const seekTo = useCallback((seconds: number) => commands.current?.seekTo(seconds), [])

  return { state, toggle, jump, seekTo }
}
