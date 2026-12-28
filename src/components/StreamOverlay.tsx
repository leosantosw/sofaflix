import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useEffect } from 'react'
import type { Torrent, VideoFile } from '../api/types'
import type { ActiveStream } from '../hooks/useStream'
import { episodeLabel, eta, formatBytes } from '../lib/format'
import { fileKey } from '../navigation/focusKeys'
import { revealForKeys } from '../navigation/inputMode'
import { FocusButton } from './FocusButton'
import { LoadingCover, type CoverWork } from './LoadingCover'

interface FileProps {
  file: VideoFile
  autoFocus: boolean
  onChoose: (file: VideoFile) => void
}

function FileRow({ file, autoFocus, onChoose }: FileProps) {
  const { ref, focused, focusSelf } = useFocusable({
    focusKey: fileKey(file.id),
    onEnterPress: () => onChoose(file),
    onFocus: () => revealForKeys(ref.current),
  })

  useEffect(() => {
    if (autoFocus) focusSelf()
  }, [autoFocus, focusSelf])

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onChoose(file)}
      onMouseEnter={() => focusSelf()}
      className={`flex w-full shrink-0 items-center gap-5 rounded-xl px-5 py-3 text-left text-xl ${
        focused ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-800/80 text-zinc-100'
      }`}
    >
      <span className="w-24 shrink-0 font-bold">{episodeLabel(file.season, file.episode)}</span>
      <span className="min-w-0 flex-1 truncate">{file.name}</span>
      <span className={`shrink-0 ${focused ? 'text-zinc-600' : 'text-zinc-400'}`}>{formatBytes(file.size)}</span>
    </button>
  )
}

interface Props {
  work: CoverWork
  state: ActiveStream
  torrents: Torrent[]
  onClose: () => void
  onCancelDownload: () => void
  onChoose: (file: VideoFile) => void
  onConfirmRatio: () => void
}

const sizeOf = (torrents: Torrent[], hash: string) =>
  torrents.find((torrent) => torrent.infohash?.toLowerCase() === hash.toLowerCase())?.size ?? null

export function StreamOverlay({ work, state, torrents, onClose, onCancelDownload, onChoose, onConfirmRatio }: Props) {
  const loading = state.phase === 'loading'
  const { ref, focusKey, focusSelf } = useFocusable({ focusKey: 'stream-overlay', isFocusBoundary: true, onArrowPress: () => !loading })

  useEffect(() => {
    if (loading) focusSelf()
  }, [loading, focusSelf])

  if (state.phase === 'loading') {
    return (
      <FocusContext.Provider value={focusKey}>
        <div ref={ref} className="absolute inset-0 z-40">
          <LoadingCover work={work} message="Carregando…" />
        </div>
      </FocusContext.Provider>
    )
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="absolute inset-0 z-40 flex items-center justify-center bg-zinc-950/85">
        <div className="flex max-h-[85vh] w-[56rem] flex-col rounded-3xl bg-zinc-900 p-12 text-center shadow-2xl ring-1 ring-zinc-800">
          {state.phase === 'downloading' && (
            <>
              <p className="text-3xl font-semibold">Baixando no TorBox</p>
              <p className="mt-3 text-xl text-zinc-400">
                Não estava em cache. O vídeo abre sozinho quando terminar{eta(state.eta) ? ` — ${eta(state.eta)}` : ''}.
              </p>
              <div className="mt-10 h-4 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${state.progress}%` }} />
              </div>
              <p className="mt-3 text-2xl font-semibold tabular-nums">{state.progress}%</p>
              <div className="mt-10 flex justify-center gap-4">
                <FocusButton autoFocus variant="secondary" onPress={onClose}>
                  Continuar em segundo plano
                </FocusButton>
                <FocusButton variant="secondary" onPress={onCancelDownload}>
                  Cancelar download
                </FocusButton>
              </div>
            </>
          )}

          {state.phase === 'choosing' && (
            <>
              <p className="text-3xl font-semibold">Escolha o episódio</p>
              <p className="mt-3 text-xl text-zinc-400">Esse torrent é um pacote com {state.files.length} episódios.</p>
              <div className="no-scrollbar mt-8 flex min-h-0 flex-col gap-2 overflow-y-auto">
                {state.files.map((file, index) => (
                  <FileRow key={file.id} file={file} autoFocus={index === 0} onChoose={onChoose} />
                ))}
              </div>
            </>
          )}

          {state.phase === 'confirming' && (
            <>
              <p className="text-3xl font-semibold">Tem certeza?</p>
              <p className="mt-3 text-xl text-zinc-400">Não é freeleech: baixar gasta {sizeOf(torrents, state.hash) ?? 'parte'} do seu ratio.</p>
              <div className="mt-10 flex justify-center gap-4">
                <FocusButton autoFocus variant="secondary" onPress={onClose}>
                  Cancelar
                </FocusButton>
                <FocusButton onPress={onConfirmRatio}>Baixar</FocusButton>
              </div>
            </>
          )}

          {state.phase === 'queued' && (
            <>
              <p className="text-3xl font-semibold">Na fila do TorBox</p>
              <p className="mt-3 text-xl text-zinc-400">Todas as vagas de download estão ocupadas. Tente de novo mais tarde.</p>
              <FocusButton autoFocus onPress={onClose} className="mx-auto mt-10">
                Voltar
              </FocusButton>
            </>
          )}

          {state.phase === 'failed' && (
            <>
              <p className="text-3xl font-semibold">Não deu para abrir</p>
              <p className="mt-3 text-xl text-zinc-400">{state.message}</p>
              <FocusButton autoFocus onPress={onClose} className="mx-auto mt-10">
                Voltar
              </FocusButton>
            </>
          )}
        </div>
      </div>
    </FocusContext.Provider>
  )
}
