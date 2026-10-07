import { progressOf, type ResumeEntry } from '../lib/continueWatching'
import { clock } from '../lib/format'
import { ActionButton } from './ActionButton'
import { PlayIcon } from './Icons'

export const RESUME_KEY = 'resume'

const remaining = (entry: ResumeEntry) => {
  const minutes = Math.max(1, Math.round((entry.duration - entry.position) / 60))
  return minutes < 60 ? `faltam ${minutes} min` : `faltam ${Math.floor(minutes / 60)}h${String(minutes % 60).padStart(2, '0')}`
}

interface Props {
  entry: ResumeEntry
  autoFocus: boolean
  onPress: () => void
}

export function ResumeButton({ entry, autoFocus, onPress }: Props) {
  const detail = entry.upNext
    ? (entry.label ?? undefined)
    : [entry.kind === 'series' ? entry.label : null, `de ${clock(entry.position)}`, remaining(entry)].filter(Boolean).join(' · ')

  return (
    <ActionButton
      focusKey={RESUME_KEY}
      icon={<PlayIcon className="h-7 w-7" />}
      label={entry.upNext ? 'Próximo episódio' : 'Continuar assistindo'}
      detail={detail}
      progress={entry.upNext ? undefined : progressOf(entry)}
      primary
      autoFocus={autoFocus}
      onPress={onPress}
    />
  )
}
