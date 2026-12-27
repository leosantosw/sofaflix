import { createPortal } from 'react-dom'
import { usePlayerHud } from '../hooks/player/usePlayerHud'
import { usePlayerKeys } from '../hooks/player/usePlayerKeys'
import { useTrailerBridge } from '../hooks/player/useTrailerBridge'
import { useBackHandler } from '../navigation/back'
import { PlayerControls } from './player/PlayerControls'

const SEEK_S = 10

interface Props {
  url: string
  title: string
  onClose: () => void
}

export function TrailerOverlay({ url, title, onClose }: Props) {
  const { frame, src, state, error, slow, toggle, jump } = useTrailerBridge(url, onClose)
  const hud = usePlayerHud(state.playing)
  const started = !state.loading

  useBackHandler(onClose)
  usePlayerKeys((key) => {
    hud.show()
    if (key === 'ok' || key === 'playPause') toggle()
    else if (key === 'left') jump(-SEEK_S)
    else if (key === 'right') jump(SEEK_S)
  })

  return createPortal(
    <div className="fixed inset-0 z-50 overflow-hidden bg-black">
      {src && !error && (
        <iframe
          ref={frame}
          src={src}
          title={`Trailer de ${title}`}
          allow="autoplay; encrypted-media; fullscreen"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="pointer-events-none absolute inset-0 h-full w-full border-0"
        />
      )}

      {started && !error && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black from-40% to-transparent" />
          <div className={`pointer-events-none absolute inset-0 bg-black/70 transition-opacity duration-300 ${state.playing ? 'opacity-0' : 'opacity-100'}`} />
        </>
      )}

      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-20 text-center">
          <p className="text-xl font-semibold uppercase tracking-[0.3em] text-brand">Trailer</p>
          <p className="mt-4 text-4xl font-semibold">Trailer indisponível</p>
          <p className="mt-4 max-w-3xl text-xl leading-relaxed text-zinc-400">{error}</p>
          <p className="mt-10 text-xl text-zinc-500">Voltar fecha</p>
        </div>
      ) : (
        <>
          <PlayerControls eyebrow="Trailer" title={title} state={state} visible={hud.visible} />
          {slow && !started && (
            <p className="pointer-events-none absolute inset-x-0 top-[calc(50%+4rem)] animate-appear text-center text-xl text-zinc-400">
              O YouTube está demorando para responder…
            </p>
          )}
        </>
      )}
    </div>,
    document.body,
  )
}
