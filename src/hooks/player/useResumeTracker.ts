import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { saveProgress, type ResumeTarget } from '../../lib/continueWatching'

const SAVE_EVERY_MS = 10000

export function useResumeTracker(ref: RefObject<HTMLVideoElement | null>, target: ResumeTarget | undefined) {
  const last = useRef({ position: 0, duration: 0 })

  const flush = useCallback(() => {
    if (target) saveProgress(target, last.current.position, last.current.duration)
  }, [target])

  useEffect(() => {
    const video = ref.current
    if (!video || !target) return
    last.current = { position: 0, duration: 0 }
    let savedAt = 0

    const onTime = () => {
      if (video.currentTime > 0) last.current.position = video.currentTime
      if (video.duration > 0) last.current.duration = video.duration
      if (Date.now() - savedAt < SAVE_EVERY_MS) return
      savedAt = Date.now()
      flush()
    }

    video.addEventListener('timeupdate', onTime)
    video.addEventListener('pause', flush)
    return () => {
      video.removeEventListener('timeupdate', onTime)
      video.removeEventListener('pause', flush)
      flush()
    }
  }, [ref, target, flush])

  const finish = useCallback(() => {
    last.current.position = last.current.duration
    flush()
  }, [flush])

  return { save: flush, finish }
}
