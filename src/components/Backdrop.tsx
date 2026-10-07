import { memo } from 'react'

export const Backdrop = memo(function Backdrop({ src }: { src: string | null }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {src && <img key={src} src={src} alt="" decoding="async" className="h-full w-full animate-fade-in object-cover opacity-60" />}
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
    </div>
  )
})
