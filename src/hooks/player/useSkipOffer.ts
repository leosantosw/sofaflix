import { useCallback, useEffect, useState } from 'react'
import { SKIP_OFFER_MS } from '../../config'
import type { ResumeTarget } from '../../lib/continueWatching'
import { skipOffer } from '../../lib/skip'
import { useSegments } from './useSegments'
import type { PlaybackState } from './useVideo'

export function useSkipOffer(state: PlaybackState, target: ResumeTarget | undefined, hudVisible: boolean) {
  const segments = useSegments(target)
  const watching = state.playing && !state.loading
  const offer = skipOffer({ segments, current: state.current, duration: state.duration, hasNext: Boolean(target?.next) })
  const kind = offer?.kind ?? null
  const ahead = offer?.kind === 'intro' && !offer.started
  const [expired, setExpired] = useState<typeof kind>(null)
  if (expired && expired !== kind) setExpired(null)

  useEffect(() => {
    if (!kind || kind === 'next' || ahead || !watching) return
    const timer = window.setTimeout(() => setExpired(kind), SKIP_OFFER_MS)
    return () => window.clearTimeout(timer)
  }, [kind, ahead, watching])

  const dismiss = useCallback(() => setExpired(kind), [kind])
  const shown = watching && (hudVisible || expired !== kind) ? offer : null

  return { offer: shown, countingDown: shown?.kind === 'next' && shown.auto && expired !== kind, dismiss }
}
