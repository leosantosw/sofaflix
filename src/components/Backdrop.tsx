import { memo, useState } from 'react'

interface Layer {
  id: number
  src: string
}

export const Backdrop = memo(function Backdrop({ src }: { src: string | null }) {
  const [current, setCurrent] = useState<string | null>(null)
  const [layers, setLayers] = useState<Layer[]>([])
  const [visibleId, setVisibleId] = useState<number | null>(null)

  if (src !== current) {
    setCurrent(src)
    if (src) setLayers([...layers.filter(({ id }) => id === visibleId), { id: (layers[layers.length - 1]?.id ?? 0) + 1, src }])
    else setVisibleId(null)
  }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {layers.map((layer) => (
        <img
          key={layer.id}
          src={layer.src}
          alt=""
          decoding="async"
          onLoad={() => setVisibleId(layer.id)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out ${layer.id === visibleId ? 'opacity-60' : 'opacity-0'}`}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/40 to-transparent" />
    </div>
  )
})
