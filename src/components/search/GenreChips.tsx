import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { SearchGenre } from '../../api/types'
import { genreKey } from '../../navigation/focusKeys'
import { CheckIcon } from '../Icons'

interface ChipProps {
  genre: SearchGenre
  active: boolean
  onToggle: (id: string) => void
}

function Chip({ genre, active, onToggle }: ChipProps) {
  const { ref, focused, focusSelf } = useFocusable({ focusKey: genreKey(genre.id), onEnterPress: () => onToggle(genre.id) })

  const tone = focused
    ? 'scale-105 bg-white text-zinc-950 shadow-lg shadow-black/50'
    : active
      ? 'bg-brand/15 text-brand ring-2 ring-inset ring-brand/70'
      : 'bg-white/[0.06] text-zinc-300'

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onToggle(genre.id)}
      onMouseEnter={() => focusSelf()}
      className={`flex h-12 items-center gap-2 rounded-full px-5 text-xl font-semibold transition duration-150 ${tone}`}
    >
      {active && <CheckIcon className="h-5 w-5" />}
      {genre.title}
    </button>
  )
}

interface Props {
  genres: SearchGenre[]
  activeId: string | null
  onToggle: (id: string) => void
}

export function GenreChips({ genres, activeId, onToggle }: Props) {
  const { ref, focusKey } = useFocusable({ focusKey: 'genres', saveLastFocusedChild: true })

  return (
    <FocusContext.Provider value={focusKey}>
      <section ref={ref}>
        <p className="mb-4 text-lg font-semibold uppercase tracking-[0.2em] text-zinc-500">Explore por gênero</p>
        <div className="flex flex-wrap gap-3">
          {genres.map((genre) => (
            <Chip key={genre.id} genre={genre} active={genre.id === activeId} onToggle={onToggle} />
          ))}
        </div>
      </section>
    </FocusContext.Provider>
  )
}
