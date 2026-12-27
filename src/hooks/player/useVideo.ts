import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { BUFFER_IDLE_MS, RETRY_DELAYS_MS, STUCK_RELOAD_MS, UNKNOWN_DURATION_S } from '../../config'
import { connectionSpeed, createSpeedMeter, recordSpeed, toMbps } from '../../lib/connection'
import { bufferedAhead, bufferedEnd, failureKind, isRecoverableError, type PlaybackFailure } from '../../lib/playback'
import { reserveFor, type HoldReason } from '../../lib/reserve'
import { isWebOS } from '../../lib/webos'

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

const HOLD_TICK_MS = 250
const ADVANCED_S = 0.5
const GROWTH_STEP_S = 0.1

interface Options {
  url: string
  startAt?: number
  size?: number | null
  onEnded: () => void
  refreshUrl?: () => Promise<string>
}

interface Commands {
  toggle: () => void
  jump: (seconds: number) => void
  seekTo: (seconds: number) => void
}

export function useVideo(ref: RefObject<HTMLVideoElement | null>, { url, startAt = 0, size, onEnded, refreshUrl }: Options) {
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
    let holding: HoldReason | null = null
    let waitReason: HoldReason = 'start'
    let waitingFrom = startAt
    let holdStartAhead = 0
    let lastAhead = 0
    let grewAt = 0
    let pausedBufferingWorks = true
    let lastTime = 0
    let lastEnd = 0
    let movedAt = Date.now()
    let attempts = 0
    let retryTimer: number | undefined
    let failed = false
    let disposed = false

    const meter = createSpeedMeter(recordSpeed)
    const knownDuration = () => (Number.isFinite(video.duration) && video.duration > 0 ? video.duration : null)

    const targetFor = (reason: HoldReason) => {
      const duration = knownDuration()
      const needed = size ? toMbps(size, duration ?? UNKNOWN_DURATION_S) : null
      const remaining = duration === null ? Infinity : duration - video.currentTime
      return Math.max(0, Math.min(reserveFor(reason, needed, connectionSpeed()), remaining - 1))
    }

    const hold = (reason: HoldReason) => {
      meter.restart()
      if (!pausedBufferingWorks) return update({ loading: true })
      holding = reason
      holdStartAhead = lastAhead = bufferedAhead(video)
      grewAt = Date.now()
      if (!video.paused) video.pause()
      update({ loading: true, cushion: 0 })
    }

    const release = () => {
      holding = null
      update({ cushion: null })
      if (wantsPlay) video.play().catch(() => undefined)
    }

    const fail = (failure: PlaybackFailure) => {
      failed = true
      holding = null
      update({ failure, loading: false, cushion: null })
    }

    const load = (next: string) => {
      started = false
      waitReason = 'start'
      waitingFrom = resumeAt
      source = next
      movedAt = Date.now()
      video.src = next
      hold('start')
      if (holding === null && wantsPlay) video.play().catch(() => undefined)
    }

    const recover = () => {
      if (retryTimer !== undefined) return
      if (attempts >= RETRY_DELAYS_MS.length) return fail('network')
      holding = null
      update({ loading: true, cushion: 0 })
      retryTimer = window.setTimeout(async () => {
        attempts++
        const next = await (refreshRef.current?.() ?? Promise.resolve(source)).catch(() => source)
        retryTimer = undefined
        if (!disposed) load(next)
      }, RETRY_DELAYS_MS[attempts])
    }

    const checkHold = (reason: HoldReason, now: number) => {
      const ahead = bufferedAhead(video)
      const target = targetFor(reason)
      if (ahead > lastAhead + GROWTH_STEP_S) {
        lastAhead = ahead
        grewAt = now
      }
      update({ cushion: target > 0 ? Math.min(1, ahead / target) : 1 })

      if (ahead >= target) return release()
      if (now - grewAt < BUFFER_IDLE_MS) return
      if (isWebOS()) {
        if (ahead > 0) release()
        return
      }
      if (ahead <= holdStartAhead + GROWTH_STEP_S) pausedBufferingWorks = false
      release()
    }

    const tick = () => {
      const now = Date.now()
      const end = bufferedEnd(video)
      if (video.currentTime !== lastTime || end > lastEnd + GROWTH_STEP_S) {
        lastTime = video.currentTime
        lastEnd = end
        movedAt = now
      }
      const duration = knownDuration()
      meter.observe({ at: now, end, ahead: bufferedAhead(video), bytesPerSecond: size && duration ? size / duration : null })
      if (holding !== null) checkHold(holding, now)
      if (wantsPlay && !failed && retryTimer === undefined && now - movedAt >= STUCK_RELOAD_MS) recover()
    }

    const progress = () => {
      if (started && video.currentTime > 0) resumeAt = video.currentTime
      if (started && !video.paused && !video.seeking && video.currentTime > waitingFrom + ADVANCED_S) waitReason = 'stall'
      update({ current: video.currentTime, duration: video.duration || 0, buffered: bufferedEnd(video) })
    }

    const onMetadata = () => {
      started = true
      played = true
      if (resumeAt > 0) video.currentTime = resumeAt
    }

    const onSeeking = () => {
      if (waitReason !== 'start') waitReason = 'seek'
      waitingFrom = video.currentTime
      if (holding !== null) hold(holding)
      else meter.restart()
    }

    const onWaiting = () => {
      if (!wantsPlay) return update({ loading: true })
      if (bufferedAhead(video) >= targetFor(waitReason)) return update({ loading: true })
      hold(waitReason)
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
        if (holding !== null || !video.paused) {
          wantsPlay = false
          holding = null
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
        update({ current: video.currentTime })
      },
    }

    for (const [name, listener] of listeners) video.addEventListener(name, listener)
    const ticker = window.setInterval(tick, HOLD_TICK_MS)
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
  }, [ref, url, startAt, size])

  const toggle = useCallback(() => commands.current?.toggle(), [])
  const jump = useCallback((seconds: number) => commands.current?.jump(seconds), [])
  const seekTo = useCallback((seconds: number) => commands.current?.seekTo(seconds), [])

  return { state, toggle, jump, seekTo }
}
