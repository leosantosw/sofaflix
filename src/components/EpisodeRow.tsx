import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { Torrent } from '../api/types'
import { sourceName } from '../lib/format'
import { leftToDetailActions } from '../navigation/detailActions'
import { copyKey } from '../navigation/focusKeys'
import { BoltIcon } from './Icons'
import { LanguageBadge } from './LanguageBadge'

interface ChipProps {
  torrent: Torrent
  focusKey: string
  onSelect: (torrent: Torrent, focusKey: string) => void
}

function CopyChip({ torrent, focusKey, onSelect }: ChipProps) {
  const { ref, focused, focusSelf } = useFocusable({
    focusKey,
    onEnterPress: () => onSelect(torrent, focusKey),
    onArrowPress: (direction: string): boolean => leftToDetailActions(direction, ref.current),
    onFocus: () => ref.current?.scrollIntoView({ block: 'nearest' }),
  })

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onSelect(torrent, focusKey)}
      onMouseEnter={() => focusSelf()}
      className={`flex shrink-0 items-center gap-3 rounded-xl px-5 py-3 text-lg font-semibold ${
        focused ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-800/90 text-zinc-100'
      }`}
    >
      <span>{torrent.resolution ?? 'SD'}</span>
      {torrent.size && <span className={focused ? 'text-zinc-600' : 'text-zinc-400'}>{torrent.size}</span>}
      <LanguageBadge language={torrent.language} focused={focused} />
      <span className="text-base font-medium text-zinc-500">{sourceName(torrent.source)}</span>
      {torrent.cached === true && <BoltIcon className={`h-5 w-5 ${focused ? 'text-emerald-700' : 'text-brand'}`} />}
    </button>
  )
}

interface Props {
  season: number
  episode: number | 'pack'
  label: string
  detail?: string
  torrents: Torrent[]
  onSelect: (torrent: Torrent, focusKey: string) => void
}

export function EpisodeRow({ season, episode, label, detail, torrents, onSelect }: Props) {
  const { ref, focusKey, hasFocusedChild } = useFocusable({ focusKey: `episode-${season}-${episode}`, trackChildren: true })

  return (
    <FocusContext.Provider value={focusKey}>
      <div
        ref={ref}
        className={`flex shrink-0 items-center gap-6 rounded-xl px-6 py-4 ${hasFocusedChild ? 'bg-zinc-900' : 'bg-zinc-900/50'}`}
      >
        <div className="w-64 shrink-0">
          <p className="text-xl font-semibold">{label}</p>
          {detail && <p className="mt-1 text-base text-zinc-400">{detail}</p>}
        </div>
        <div className="flex flex-wrap gap-3">
          {torrents.map((torrent) => (
            <CopyChip key={torrent.id} torrent={torrent} focusKey={copyKey(season, episode, torrent.id)} onSelect={onSelect} />
          ))}
        </div>
      </div>
    </FocusContext.Provider>
  )
}
