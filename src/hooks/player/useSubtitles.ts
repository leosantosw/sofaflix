import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { SubtitleFile } from '../../api/types'
import { createSubtitlePlayer } from '../../lib/subtitles/player'
import { moveStyle, styleOptions, type StyleOptionId } from '../../lib/subtitles/style'
import type { SubtitleTrack } from '../../lib/subtitles/tracks'

const NO_FILES: SubtitleFile[] = []

export function useSubtitles(ref: RefObject<HTMLVideoElement | null>, url: string, files: SubtitleFile[] = NO_FILES) {
  const [tracks, setTracks] = useState<SubtitleTrack[]>([])
  const [style, setStyle] = useState(styleOptions)
  const player = useRef<ReturnType<typeof createSubtitlePlayer> | null>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const created = createSubtitlePlayer(video, files, setTracks)
    player.current = created
    return () => {
      player.current = null
      created.stop()
    }
  }, [ref, url, files])

  const select = useCallback((id: string | null) => player.current?.select(id), [])

  const changeStyle = useCallback((id: StyleOptionId, delta: number) => {
    if (!moveStyle(id, delta)) return
    setStyle(styleOptions())
    player.current?.restyle()
  }, [])

  return { tracks, active: tracks.find((track) => track.enabled) ?? null, select, style, changeStyle }
}
