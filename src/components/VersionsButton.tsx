import { useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { Torrent } from '../api/types'
import { copyLabel } from '../lib/copies'
import { isPack } from '../lib/episodes'
import { ListIcon } from './Icons'
import { InstantIcon } from './InstantIcon'

export const VERSIONS_KEY = 'versions'

interface Props {
  copies: Torrent[]
  onPress: () => void
}

export function VersionsButton({ copies, onPress }: Props) {
  const several = copies.length > 1
  const { ref, focused, focusSelf } = useFocusable({ focusKey: VERSIONS_KEY, focusable: several, onEnterPress: onPress })
  const [best] = copies

  return (
    <div className="flex h-12 items-center gap-5 px-20 text-xl text-zinc-400">
      {several && (
        <button
          ref={ref}
          type="button"
          onClick={onPress}
          onMouseEnter={() => focusSelf()}
          className={`flex h-full items-center gap-3 rounded-full px-6 font-semibold ${focused ? 'bg-zinc-100 text-zinc-950' : 'bg-white/10 text-zinc-200'}`}
        >
          <ListIcon className="h-6 w-6" />
          {copies.length} versões
        </button>
      )}
      <span className="flex items-center gap-3">
        {copyLabel(isPack(best) ? { ...best, size: null } : best)}
        {best.cached === true && <InstantIcon focused={false} />}
      </span>
    </div>
  )
}
