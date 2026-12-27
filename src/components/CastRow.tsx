import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Actor } from '../api/extras'
import { usePointerMode } from '../hooks/useInputMode'
import type { Reveal } from '../hooks/useLift'
import { castShift, remToPx } from '../lib/layout'
import { ScrollArrows } from './ScrollArrows'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')

interface CardProps {
  actor: Actor
  index: number
  onFocused: (index: number) => void
}

const ActorCard = memo(function ActorCard({ actor, index, onFocused }: CardProps) {
  const { ref, focused, focusSelf } = useFocusable({ focusKey: `actor-${index}`, onFocus: () => onFocused(index) })

  return (
    <li ref={ref} onMouseEnter={() => focusSelf()} className="w-[14rem] shrink-0 text-center">
      <span
        className={`relative mx-auto flex h-48 w-48 items-center justify-center overflow-hidden rounded-full bg-zinc-800 text-5xl font-semibold text-zinc-500 transition-transform duration-200 ease-out ${
          focused ? 'scale-105' : ''
        }`}
      >
        {actor.photo ? <img src={actor.photo} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_20%]" /> : initials(actor.name)}
        {focused && <span className="pointer-events-none absolute inset-0 rounded-full ring-4 ring-inset ring-brand" />}
      </span>
      <p className={`mt-4 truncate text-2xl font-semibold ${focused ? 'text-white' : 'text-zinc-200'}`}>{actor.name}</p>
      {actor.character && <p className="truncate text-xl text-zinc-400">{actor.character}</p>}
    </li>
  )
})

interface Props {
  cast: Actor[]
  onReveal: Reveal
}

export function CastRow({ cast, onReveal }: Props) {
  const [focusedIndex, setFocusedIndex] = useState(0)
  const focusedRef = useRef(0)
  const track = useRef<HTMLDivElement>(null)
  const pointer = usePointerMode()
  const { ref, focusKey, hasFocusedChild } = useFocusable<object, HTMLElement>({ focusKey: 'cast', trackChildren: true, saveLastFocusedChild: true })

  useEffect(() => {
    if (ref.current) onReveal(ref.current, hasFocusedChild)
  }, [ref, hasFocusedChild, onReveal])

  const onFocused = useCallback((index: number) => {
    focusedRef.current = index
    setFocusedIndex(index)
  }, [])

  useLayoutEffect(() => {
    if (track.current) track.current.scrollLeft = pointer ? remToPx(castShift(focusedRef.current, cast.length)) : 0
  }, [pointer, cast.length])

  return (
    <FocusContext.Provider value={focusKey}>
      <section ref={ref} className="h-[22rem]">
        <h2 className="px-20 text-2xl font-semibold text-zinc-300">Elenco</h2>
        <div className="group relative mt-2">
          <div ref={track} className={`px-20 py-3 ${pointer ? 'no-scrollbar overflow-x-auto' : 'overflow-hidden'}`}>
            <ul
              className="-ml-4 flex gap-6 transition-transform duration-300 ease-out"
              style={pointer ? undefined : { transform: `translate3d(-${castShift(focusedIndex, cast.length)}rem, 0, 0)` }}
            >
              {cast.map((actor, index) => (
                <ActorCard key={`${actor.name}-${actor.character}`} actor={actor} index={index} onFocused={onFocused} />
              ))}
            </ul>
          </div>
          {pointer && <ScrollArrows track={track} />}
        </div>
      </section>
    </FocusContext.Provider>
  )
}
