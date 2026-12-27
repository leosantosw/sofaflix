import { NEXT_COUNTDOWN_MS } from '../../config'
import type { SkipOffer } from '../../lib/skip'
import { SkipIcon } from '../Icons'
import { CountdownRing } from './CountdownRing'

const LABELS: Record<SkipOffer['kind'], string> = {
  intro: 'Pular abertura',
  credits: 'Pular créditos',
  next: 'Próximo episódio',
}

interface Props {
  kind: SkipOffer['kind']
  countingDown: boolean
  onPress: () => void
}

export function SkipButton({ kind, countingDown, onPress }: Props) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={onPress}
      className="flex animate-rise items-center gap-4 rounded-full bg-zinc-950/85 py-3 pl-3 pr-8 text-2xl font-semibold shadow-xl shadow-black/60 ring-2 ring-white/80"
    >
      {countingDown ? (
        <CountdownRing durationMs={NEXT_COUNTDOWN_MS} onDone={onPress} />
      ) : (
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-950">
          <SkipIcon className="h-6 w-6" />
        </span>
      )}
      {LABELS[kind]}
    </button>
  )
}
