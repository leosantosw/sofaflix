import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { leftToDetailActions } from '../navigation/detailActions'
import { seasonKey } from '../navigation/focusKeys'

interface TabProps {
  season: number
  selected: boolean
  onPick: (season: number) => void
}

function SeasonTab({ season, selected, onPick }: TabProps) {
  const { ref, focused, focusSelf } = useFocusable({
    focusKey: seasonKey(season),
    onFocus: () => onPick(season),
    onArrowPress: (direction: string): boolean => leftToDetailActions(direction, ref.current),
  })

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onPick(season)}
      onMouseEnter={() => focusSelf()}
      className={`shrink-0 rounded-xl px-6 py-2 text-2xl font-semibold ${
        focused ? 'bg-zinc-100 text-zinc-950' : selected ? 'bg-brand/20 text-brand' : 'bg-zinc-900/80 text-zinc-400'
      }`}
    >
      Temporada {season}
    </button>
  )
}

interface Props {
  seasons: number[]
  selected: number
  onPick: (season: number) => void
}

export function SeasonTabs({ seasons, selected, onPick }: Props) {
  const { ref, focusKey } = useFocusable({ focusKey: 'season-tabs', saveLastFocusedChild: true, preferredChildFocusKey: seasonKey(selected) })

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="flex flex-wrap gap-3">
        {seasons.map((season) => (
          <SeasonTab key={season} season={season} selected={season === selected} onPick={onPick} />
        ))}
      </div>
    </FocusContext.Provider>
  )
}
