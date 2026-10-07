import { useLayoutEffect, useRef } from 'react'
import { SearchIcon } from '../Icons'

export function SearchField({ text }: { text: string }) {
  const line = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    if (line.current) line.current.scrollLeft = line.current.scrollWidth
  }, [text])

  return (
    <div className={`flex items-center gap-4 border-b-2 pb-4 transition-colors duration-200 ${text ? 'border-brand' : 'border-white/15'}`}>
      <SearchIcon className={`h-9 w-9 shrink-0 transition-colors duration-200 ${text ? 'text-brand' : 'text-zinc-500'}`} />
      <div ref={line} className="flex min-w-0 flex-1 items-center overflow-hidden whitespace-pre text-4xl font-semibold">
        {text ? (
          <>
            <span>{text}</span>
            <span className="ml-1 h-10 w-[3px] shrink-0 animate-blink rounded-full bg-brand" />
          </>
        ) : (
          <span className="text-zinc-500">Buscar</span>
        )}
      </div>
    </div>
  )
}
