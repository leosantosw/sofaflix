import type { AudioTrack } from '../../hooks/player/useAudioTracks'
import { CheckIcon, SpeakerIcon } from '../Icons'

interface Pointer {
  onHighlight: (position: number) => void
  onPick: (position: number) => void
  onClose: () => void
}

interface Props {
  tracks: AudioTrack[]
  highlight: number
  pointer?: Pointer
}

export function AudioMenu({ tracks, highlight, pointer }: Props) {
  return (
    <div className={`absolute inset-0 ${pointer ? '' : 'pointer-events-none'}`}>
      <div className="absolute inset-0 animate-appear bg-black/60" onClick={pointer?.onClose} />
      <aside className="absolute inset-y-0 right-0 flex w-[34rem] animate-slide-in flex-col justify-center bg-zinc-950/95 px-12 shadow-[-2rem_0_4rem_rgba(0,0,0,0.6)] ring-1 ring-white/10">
        <div className="flex items-center gap-4 text-zinc-400">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand/15 text-brand">
            <SpeakerIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="text-3xl font-bold text-zinc-100">Áudio</p>
            <p className="text-lg">{tracks.length} faixas neste arquivo</p>
          </div>
        </div>

        <ul className="mt-10 space-y-2">
          {tracks.map((track, position) => {
            const focused = position === highlight
            return (
              <li
                key={track.index}
                onMouseEnter={pointer && (() => pointer.onHighlight(position))}
                onClick={pointer && (() => pointer.onPick(position))}
                className={`flex items-center gap-5 rounded-2xl px-6 py-4 transition duration-150 ${pointer ? 'cursor-pointer' : ''} ${
                  focused ? 'scale-[1.02] bg-white text-zinc-950 shadow-xl shadow-black/40' : 'text-zinc-200'
                }`}
              >
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center ${track.enabled ? '' : 'invisible'}`}>
                  <CheckIcon className={`h-7 w-7 ${focused ? 'text-emerald-700' : 'text-brand'}`} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-2xl font-semibold">{track.name}</span>
                  {track.detail && <span className={`block truncate text-lg ${focused ? 'text-zinc-600' : 'text-zinc-500'}`}>{track.detail}</span>}
                </span>
              </li>
            )
          })}
        </ul>
      </aside>
    </div>
  )
}
