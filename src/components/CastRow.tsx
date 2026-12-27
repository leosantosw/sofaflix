import { useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { Actor } from '../api/extras'

const MAX_SHOWN = 10

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')

interface Props {
  cast: Actor[]
  onShow?: (shown: boolean) => void
}

export function CastRow({ cast, onShow }: Props) {
  const { ref, focused } = useFocusable({ focusKey: 'cast', focusable: Boolean(onShow), onFocus: () => onShow?.(true), onBlur: () => onShow?.(false) })

  return (
    <section ref={ref} className="h-[17.5rem] px-20">
      <h2 className={`text-2xl font-semibold transition-colors ${focused ? 'text-white' : 'text-zinc-300'}`}>Elenco</h2>
      <ul className="mt-5 grid grid-cols-10 gap-6">
        {cast.slice(0, MAX_SHOWN).map((actor) => (
          <li key={`${actor.name}-${actor.character}`} className="min-w-0 text-center">
            <span className="mx-auto flex h-36 w-36 items-center justify-center overflow-hidden rounded-full bg-zinc-800 text-4xl font-semibold text-zinc-500">
              {actor.photo ? <img src={actor.photo} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_20%]" /> : initials(actor.name)}
            </span>
            <p className="mt-3 truncate text-xl font-semibold text-zinc-100">{actor.name}</p>
            {actor.character && <p className="truncate text-lg text-zinc-400">{actor.character}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
