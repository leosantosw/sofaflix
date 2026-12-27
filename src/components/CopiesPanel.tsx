import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { Torrent } from '../api/types'
import { useBackHandler } from '../navigation/back'
import { TorrentRow } from './TorrentRow'

interface Props {
  title: string
  copies: Torrent[]
  onSelect: (torrent: Torrent) => void
  onClose: () => void
}

export function CopiesPanel({ title, copies, onSelect, onClose }: Props) {
  const { ref, focusKey } = useFocusable({ focusKey: 'copies', isFocusBoundary: true })

  useBackHandler(onClose)

  return (
    <FocusContext.Provider value={focusKey}>
      <div className="absolute inset-0 z-30 flex justify-end bg-zinc-950/60">
        <button type="button" tabIndex={-1} aria-label="Fechar" onClick={onClose} className="min-w-0 flex-1 cursor-default" />
        <div ref={ref} className="flex h-full w-[64rem] animate-slide-in flex-col bg-zinc-950 px-10 pt-16 shadow-2xl shadow-black">
          <h2 className="mb-8 text-4xl font-bold">Escolha a cópia</h2>
          <div className="no-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-12">
            {copies.map((torrent, index) => (
              <TorrentRow key={torrent.id} torrent={torrent} title={title} autoFocus={index === 0} leavesLeft={false} onSelect={onSelect} />
            ))}
          </div>
        </div>
      </div>
    </FocusContext.Provider>
  )
}
