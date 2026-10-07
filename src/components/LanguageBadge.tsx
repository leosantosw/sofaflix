import type { TorrentLanguage } from '../api/types'
import { languageLabel } from '../lib/format'

const TONES: Record<TorrentLanguage, string> = {
  dual: 'bg-sky-500/20 text-sky-300',
  dubbed: 'bg-sky-500/20 text-sky-300',
  subtitled: 'bg-amber-500/20 text-amber-300',
}

interface Props {
  language: TorrentLanguage | null
  focused: boolean
}

export function LanguageBadge({ language, focused }: Props) {
  if (!language) return null

  return (
    <span
      className={`shrink-0 rounded-md px-2 py-0.5 text-base font-semibold ${focused ? 'bg-zinc-800 text-zinc-100' : TONES[language]}`}
    >
      {languageLabel(language)}
    </span>
  )
}
