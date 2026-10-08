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
      className="absolute left-8 top-8 z-20 flex items-center gap-2 rounded-full bg-zinc-950/60 py-2 pl-3 pr-5 text-xl font-semibold text-zinc-200 transition-colors hover:bg-zinc-100 hover:text-zinc-950"
    >
      <ChevronLeftIcon className="h-7 w-7" />
      Voltar
    </button>
  )
}
