import { useState } from 'react'
import type { Kind, WorkCard } from '../api/types'
import { isSaved, setSaved } from '../lib/saved'
import { ActionButton } from './ActionButton'
import { BookmarkIcon } from './Icons'

export const SAVE_KEY = 'save'

export function SaveButton({ kind, work, autoFocus = false }: { kind: Kind; work: WorkCard; autoFocus?: boolean }) {
  const [saved, setSavedState] = useState(() => isSaved(kind, work.id))

  function toggle() {
    const next = !saved
    setSaved(kind, work, next)
    setSavedState(next)
  }

  return (
    <ActionButton
      focusKey={SAVE_KEY}
      icon={<BookmarkIcon filled={saved} className="h-7 w-7" />}
      label={saved ? 'Salvo' : 'Salvar'}
      autoFocus={autoFocus}
      onPress={toggle}
    />
  )
}
