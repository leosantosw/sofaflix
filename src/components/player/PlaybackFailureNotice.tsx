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
      : 'O navegador não toca o formato desta cópia. Abra no VLC ou tente outra.',
  }
}

interface Props {
  failure: PlaybackFailure
  videoTitle: string
  onExit: () => void
  onOpenVlc?: () => void
}

export function PlaybackFailureNotice({ failure, videoTitle, onExit, onOpenVlc }: Props) {
  const { title, detail } = failureText(failure)
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black px-20 text-center">
      <p className="text-xl font-semibold uppercase tracking-[0.3em] text-brand">{videoTitle}</p>
      <p className="mt-4 text-4xl font-semibold">{title}</p>
      <p className="mt-4 max-w-3xl text-xl leading-relaxed text-zinc-400">{detail}</p>
      <div className="mt-10 flex gap-4">
        {onOpenVlc && (
          <FocusButton autoFocus onPress={onOpenVlc}>
            Abrir no VLC
          </FocusButton>
        )}
        <FocusButton autoFocus={!onOpenVlc} variant={onOpenVlc ? 'secondary' : undefined} onPress={onExit}>
          Voltar
        </FocusButton>
      </div>
    </div>
  )
}
