import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { seasonKey } from '../navigation/focusKeys'
import { revealForKeys } from '../navigation/inputMode'

interface TabProps {
  season: number
  selected: boolean
  onPick: (season: number) => void
}

function SeasonTab({ season, selected, onPick }: TabProps) {
  const { ref, focused, focusSelf } = useFocusable({
    focusKey: seasonKey(season),
    onFocus: () => {
      revealForKeys(ref.current)
      onPick(season)
    },
  })

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onPick(season)}
      onMouseEnter={() => focusSelf()}
      className={`h-12 shrink-0 rounded-full px-6 text-2xl font-semibold ${
        focused ? 'bg-zinc-100 text-zinc-950' : selected ? 'bg-white/15 text-white' : 'text-zinc-400'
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
  const { ref, focusKey } = useFocusable({
    focusKey: 'season-tabs',
    focusable: seasons.length > 1,
    saveLastFocusedChild: true,
    preferredChildFocusKey: seasonKey(selected),
  })

  if (seasons.length === 1) return <h2 className="flex h-12 items-center px-20 text-2xl font-semibold text-zinc-300">Temporada {selected}</h2>

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="no-scrollbar mx-20 flex gap-3 overflow-x-auto">
        {seasons.map((season) => (
          <SeasonTab key={season} season={season} selected={season === selected} onPick={onPick} />
        ))}
      </div>
    </FocusContext.Provider>
  )
}
