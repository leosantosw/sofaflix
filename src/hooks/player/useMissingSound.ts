import { useCallback, useEffect, useState, type RefObject } from 'react'
import { SOUND_CHECK_S } from '../../config'
import { playsWithoutSound } from '../../lib/audioSupport'

const MAX_STEP_S = 1

export function useMissingSound(ref: RefObject<HTMLVideoElement | null>, url: string, pause: () => void) {
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    let last = video.currentTime
    let played = 0

    function check() {
      const { currentTime } = video as HTMLVideoElement
      const step = currentTime - last
      last = currentTime
      if (step > 0 && step < MAX_STEP_S) played += step
      if (played < SOUND_CHECK_S) return
      video?.removeEventListener('timeupdate', check)
      if (!playsWithoutSound(video as HTMLVideoElement)) return
      pause()
      setMissing(true)
    }

    video.addEventListener('timeupdate', check)
    return () => video.removeEventListener('timeupdate', check)
  }, [ref, url, pause])

  const dismiss = useCallback(() => setMissing(false), [])
  return { missing, dismiss }
}
