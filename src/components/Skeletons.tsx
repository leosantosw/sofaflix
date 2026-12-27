import { NEXT_ROW_PEEK_REM, ROW_HEIGHT_REM } from '../lib/layout'

const BLOCK = 'rounded-2xl bg-zinc-800/60'
const ROWS = [0, 1]
const ROW_POSTERS = Array.from({ length: 7 }, (_, index) => index)
const GRID_POSTERS = Array.from({ length: 8 }, (_, index) => index)

export function HeroSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="flex h-[9rem] items-end">
        <div className={`h-20 w-[26rem] ${BLOCK}`} />
      </div>
      <div className={`mt-5 h-8 w-[20rem] ${BLOCK}`} />
      <div className="mt-6 flex h-[11.05rem] flex-col gap-4 pt-2">
        <div className={`h-6 w-[60rem] ${BLOCK}`} />
        <div className={`h-6 w-[56rem] ${BLOCK}`} />
        <div className={`h-6 w-[38rem] ${BLOCK}`} />
      </div>
    </div>
  )
}

export function RowsSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden" style={{ height: `${ROW_HEIGHT_REM + NEXT_ROW_PEEK_REM}rem` }}>
      {ROWS.map((row) => (
        <div key={row} className="pt-2" style={{ height: `${ROW_HEIGHT_REM}rem` }}>
          <div className={`mb-2 ml-12 h-8 w-56 ${BLOCK}`} />
          <div className="ml-12 flex gap-6 py-3">
            {ROW_POSTERS.map((poster) => (
              <div key={poster} className={`h-[23.75rem] w-[16.25rem] shrink-0 ${BLOCK}`} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function GridSkeleton() {
  return (
    <div className="grid h-full animate-pulse grid-cols-[repeat(4,17rem)] gap-8 overflow-hidden px-2 pt-3">
      {GRID_POSTERS.map((poster) => (
        <div key={poster} className={`h-[25.5rem] ${BLOCK}`} />
      ))}
    </div>
  )
}

export function ActionsSkeleton() {
  return (
    <div className="flex animate-pulse gap-3">
      <div className={`h-16 w-[18rem] ${BLOCK}`} />
      <div className={`h-16 w-[9rem] ${BLOCK}`} />
      <div className={`h-16 w-[9rem] ${BLOCK}`} />
    </div>
  )
}

const ACTORS = Array.from({ length: 8 }, (_, index) => index)

export function CastSkeleton() {
  return (
    <div className="h-[22rem] animate-pulse overflow-hidden px-20">
      <div className={`h-8 w-28 ${BLOCK}`} />
      <div className="-ml-4 mt-5 flex gap-6">
        {ACTORS.map((actor) => (
          <div key={actor} className="flex w-[14rem] shrink-0 justify-center">
            <div className="h-48 w-48 rounded-full bg-zinc-800/60" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function EpisodesSkeleton() {
  return (
    <div className="flex animate-pulse gap-6 overflow-hidden px-20 py-3">
      {ROW_POSTERS.map((card) => (
        <div key={card} className="shrink-0">
          <div className={`h-[13.5rem] w-[24rem] ${BLOCK}`} />
          <div className={`mt-4 h-8 w-64 ${BLOCK}`} />
        </div>
      ))}
    </div>
  )
}
