import { useEffect, useState } from 'react'
import { getSeason, type SeasonInfo } from '../api/extras'

const NONE: SeasonInfo = { episodes: [], cast: [] }
const seen = new Map<string, SeasonInfo>()

export function useSeason(seriesId: number, season: number | undefined) {
  const key = season === undefined ? null : `${seriesId}-${season}`
  const [loaded, setLoaded] = useState<{ key: string; info: SeasonInfo } | null>(null)

  useEffect(() => {
    if (season === undefined || key === null || seen.has(key)) return
    let current = true
    getSeason(seriesId, season).then(
      (info) => {
        if (info.episodes.length) seen.set(key, info)
        if (current) setLoaded({ key, info })
      },
      () => current && setLoaded({ key, info: NONE }),
    )
    return () => {
      current = false
    }
  }, [seriesId, season, key])

  if (key === null) return null
  return seen.get(key) ?? (loaded?.key === key ? loaded.info : null)
}
