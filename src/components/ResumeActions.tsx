import type { ResumeEntry } from '../lib/continueWatching'
import { ActionButton } from './ActionButton'
import { RestartIcon, XIcon } from './Icons'
import { ResumeButton } from './ResumeButton'

export const RESTART_KEY = 'restart'

interface Props {
  entry: ResumeEntry
  autoFocus: boolean
  onResume: () => void
  onRestart: () => void
}

export function ResumeActions({ entry, autoFocus, onResume, onRestart }: Props) {
  return (
    <>
      <ResumeButton entry={entry} autoFocus={autoFocus} onPress={onResume} />
      {!entry.upNext && <ActionButton focusKey={RESTART_KEY} icon={<RestartIcon className="h-7 w-7" />} label="Assistir desde o início" onPress={onRestart} />}
    </>
  )
}

export function ForgetResumeButton({ onPress }: { onPress: () => void }) {
  return <ActionButton focusKey="forget" icon={<XIcon className="h-7 w-7" />} label="Remover de Continuar assistindo" onPress={onPress} />
}
