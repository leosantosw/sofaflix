import { useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect } from 'react'
import type { Torrent } from '../api/types'
import { sourceName } from '../lib/format'
import { leftToDetailActions } from '../navigation/detailActions'
import { torrentKey } from '../navigation/focusKeys'
import { BoltIcon } from './Icons'
import { LanguageBadge } from './LanguageBadge'

interface Props {
  torrent: Torrent
  title: string
  autoFocus: boolean
  onSelect: (torrent: Torrent) => void
}

export function TorrentRow({ torrent, title, autoFocus, onSelect }: Props) {
  const { ref, focused, focusSelf } = useFocusable({
    focusKey: torrentKey(torrent.id),
    onEnterPress: () => onSelect(torrent),
    onArrowPress: (direction: string): boolean => leftToDetailActions(direction, ref.current),
    onFocus: () => ref.current?.scrollIntoView({ block: 'nearest' }),
  })

  useEffect(() => {
    if (autoFocus) focusSelf()
  }, [autoFocus, focusSelf])

  const tags = [torrent.release, torrent.videoCodec, torrent.audio, torrent.hdr].filter(Boolean)
  const muted = focused ? 'text-zinc-600' : 'text-zinc-400'

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onSelect(torrent)}
      onMouseEnter={() => focusSelf()}
      className={`flex w-full shrink-0 items-center gap-6 rounded-xl px-6 py-5 text-left ${
        focused ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-900/80 text-zinc-100'
      }`}
    >
      <span className={`w-28 shrink-0 rounded-lg py-2 text-center text-xl font-bold ${focused ? 'bg-brand text-zinc-950' : 'bg-zinc-800'}`}>
        {torrent.resolution ?? 'SD'}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-3">
          <span className="truncate text-xl font-semibold">{[title, torrent.resolution].filter(Boolean).join(' ')}</span>
          {torrent.cached === true && (
            <span className="flex shrink-0 items-center gap-1.5 rounded-md bg-brand px-2 py-0.5 text-lg font-bold text-zinc-700">
              <BoltIcon className="h-5 w-5" />
              Instantâneo
            </span>
          )}
        </span>
        <span className={`mt-1.5 flex items-center gap-3 text-lg ${muted}`}>
          <span
            className={`shrink-0 rounded-md px-2 py-0.5 text-base font-semibold ${
              focused ? 'bg-zinc-300 text-zinc-800' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {sourceName(torrent.source)}
          </span>
          <LanguageBadge language={torrent.language} focused={focused} />
          {tags.length > 0 && <span className="truncate">{tags.join(' · ')}</span>}
        </span>
      </span>
      <span className="shrink-0 text-right text-lg">
        {torrent.size && <span className="block font-semibold">{torrent.size}</span>}
        {torrent.seeders !== null && <span className={muted}>{torrent.seeders} seeders</span>}
      </span>
    </button>
  )
}
