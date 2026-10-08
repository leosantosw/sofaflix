import { isWebOS } from '../lib/webos'
import { goBack } from '../navigation/back'
import { ChevronLeftIcon } from './Icons'

export function BackButton() {
  if (isWebOS()) return null

  return (
    <button
      type="button"
      tabIndex={-1}
      onClick={goBack}
      className="-mt-14 mb-10 flex items-center gap-3 self-start rounded-full bg-zinc-100 py-3 pl-4 pr-8 text-2xl font-bold text-zinc-950 shadow-xl shadow-black/50 transition-colors hover:bg-brand"
    >
      <ChevronLeftIcon className="h-9 w-9" />
      Voltar
    </button>
  )
}
