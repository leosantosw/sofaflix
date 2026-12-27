import type { EpisodeSegments } from '../api/segments'

const LAST_SECONDS = 20
const INTRO_AHEAD_S = 15
const SAME_CUT_S = 60
const NEARLY_OVER_S = 1

export type SkipOffer = { kind: 'intro'; to: number; started: boolean } | { kind: 'credits'; to: number } | { kind: 'next'; auto: boolean }

interface Moment {
  segments: EpisodeSegments | null
  current: number
  duration: number
  hasNext: boolean
}

function creditsOf(segments: EpisodeSegments | null, duration: number) {
  if (!segments?.credits || segments.duration === null) return null
  return Math.abs(segments.duration - duration) <= SAME_CUT_S ? segments.credits : null
}

export function skipOffer({ segments, current, duration, hasNext }: Moment): SkipOffer | null {
  if (duration <= 0) return null

  const intro = segments?.intro
  if (intro && current >= intro.start - INTRO_AHEAD_S && current < intro.end - NEARLY_OVER_S) {
    return { kind: 'intro', to: intro.end, started: current >= intro.start }
  }

  const credits = creditsOf(segments, duration)
  if (credits && current >= credits.start) {
    if (credits.end === null) return hasNext ? { kind: 'next', auto: true } : null
    if (current < credits.end - NEARLY_OVER_S) return { kind: 'credits', to: credits.end }
  }

  return hasNext && duration - current <= LAST_SECONDS ? { kind: 'next', auto: false } : null
}
