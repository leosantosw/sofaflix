import { useEffect, useState } from 'react'
import { getSegments, type EpisodeSegments } from '../../api/segments'
import type { ResumeTarget } from '../../lib/continueWatching'

export function useSegments(target: ResumeTarget | undefined) {
  const [segments, setSegments] = useState<EpisodeSegments | null>(null)
  const seriesId = target?.kind === 'series' ? target.workId : null
  const season = target?.season ?? null
  const episode = target?.episode ?? null

  useEffect(() => {
    if (seriesId === null || season === null || episode === null) return
    let current = true
    getSegments(seriesId, season, episode).then(
      (found) => current && setSegments(found),
      () => current && setSegments(null),
    )
    return () => {
      current = false
    }
  }, [seriesId, season, episode])

  return segments
}
