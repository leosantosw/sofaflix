import { FocusButton } from './FocusButton'

interface Props {
  title: string
  detail?: string
  action?: { label: string; onPress: () => void }
  fullScreen?: boolean
}

export function Message({ title, detail, action, fullScreen = false }: Props) {
  return (
    <div className={`flex flex-col items-center justify-center px-16 py-16 text-center ${fullScreen ? 'h-screen' : ''}`}>
      <p className="text-3xl font-semibold">{title}</p>
      {detail && <p className="mt-3 max-w-3xl text-xl text-zinc-400">{detail}</p>}
      {action && (
        <FocusButton autoFocus onPress={action.onPress} className="mt-10">
          {action.label}
        </FocusButton>
      )}
    </div>
  )
}
