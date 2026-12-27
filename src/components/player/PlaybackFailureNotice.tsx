import type { PlaybackFailure } from '../../lib/playback'
import { isWebOS } from '../../lib/webos'
import { FocusButton } from '../FocusButton'

function failureText(failure: PlaybackFailure) {
  if (failure === 'network') {
    return {
      title: 'A conexão caiu',
      detail: 'Tentamos retomar algumas vezes, mas o vídeo não voltou a carregar. Confira a internet e abra de novo para continuar de onde parou.',
    }
  }
  return {
    title: 'Não deu para tocar este arquivo',
    detail: isWebOS()
      ? 'Sua TV não suporta o formato desta cópia (por exemplo, 4K ou Dolby Vision numa TV Full HD). Tente outra cópia, de preferência 1080p.'
      : 'No computador, o navegador não toca MKV/HEVC nem áudio AC3. Teste na TV ou tente outra cópia.',
  }
}

interface Props {
  failure: PlaybackFailure
  videoTitle: string
  onExit: () => void
}

export function PlaybackFailureNotice({ failure, videoTitle, onExit }: Props) {
  const { title, detail } = failureText(failure)
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black px-20 text-center">
      <p className="text-xl font-semibold uppercase tracking-[0.3em] text-brand">{videoTitle}</p>
      <p className="mt-4 text-4xl font-semibold">{title}</p>
      <p className="mt-4 max-w-3xl text-xl leading-relaxed text-zinc-400">{detail}</p>
      <FocusButton autoFocus onPress={onExit} className="mt-10">
        Voltar
      </FocusButton>
    </div>
  )
}
