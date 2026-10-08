import { useEffect, useState, type RefObject } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from './Icons'

const PAGE_SHARE = 0.8
const EDGE_PX = 4

interface Props {
  track: RefObject<HTMLElement | null>
}

export function ScrollArrows({ track }: Props) {
  const [edges, setEdges] = useState({ start: true, end: true })

  useEffect(() => {
    const element = track.current
    if (!element) return
    const measure = () =>
      setEdges({
        start: element.scrollLeft <= EDGE_PX,
        end: element.scrollLeft + element.clientWidth >= element.scrollWidth - EDGE_PX,
      })
    measure()
    element.addEventListener('scroll', measure, { passive: true })
    const resize = new ResizeObserver(measure)
    resize.observe(element)
    if (element.firstElementChild) resize.observe(element.firstElementChild)
    return () => {
      element.removeEventListener('scroll', measure)
      resize.disconnect()
    }
  }, [track])

  const page = (direction: 1 | -1) => {
    const element = track.current
    element?.scrollBy({ left: direction * element.clientWidth * PAGE_SHARE, behavior: 'smooth' })
  }

  const arrow = 'absolute inset-y-0 z-20 flex w-16 items-center justify-center text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100'

  return (
    <>
      {!edges.start && (
        <button type="button" tabIndex={-1} aria-label="Anterior" onClick={() => page(-1)} className={`${arrow} left-0 bg-gradient-to-r from-zinc-950/90 to-transparent`}>
          <ChevronLeftIcon className="h-12 w-12" />
        </button>
      )}
      {!edges.end && (
        <button type="button" tabIndex={-1} aria-label="Próximo" onClick={() => page(1)} className={`${arrow} right-0 bg-gradient-to-l from-zinc-950/90 to-transparent`}>
          <ChevronRightIcon className="h-12 w-12" />
        </button>
      )}
    </>
  )
}
