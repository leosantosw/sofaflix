import { useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { ReactNode } from 'react'
import { keyboardKey } from '../../navigation/focusKeys'
import { BackspaceIcon, SpaceIcon } from '../Icons'

const CHARACTERS = 'abcdefghijklmnopqrstuvwxyz1234567890'.split('')

interface KeyProps {
  name: string
  wide?: boolean
  label?: string
  onPress: () => void
  children: ReactNode
}

function Key({ name, wide = false, label, onPress, children }: KeyProps) {
  const { ref, focused, focusSelf } = useFocusable({ focusKey: keyboardKey(name), onEnterPress: onPress })

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      data-key={name}
      onClick={onPress}
      onMouseEnter={() => focusSelf()}
      className={`flex h-[4.25rem] items-center justify-center gap-2 rounded-xl text-3xl font-medium transition duration-150 ${
        wide ? 'col-span-2 text-xl' : ''
      } ${focused ? 'z-10 scale-110 bg-white text-zinc-950 shadow-lg shadow-black/50' : 'bg-white/[0.06] text-zinc-200'}`}
    >
      {children}
    </button>
  )
}

interface Props {
  onType: (char: string) => void
  onErase: () => void
  onClear: () => void
}

export function Keyboard({ onType, onErase, onClear }: Props) {
  return (
    <div className="grid grid-cols-6 gap-2">
      <Key name="space" wide label="Espaço" onPress={() => onType(' ')}>
        <SpaceIcon />
        espaço
      </Key>
      <Key name="clear" wide onPress={onClear}>
        limpar
      </Key>
      <Key name="erase" wide label="Apagar" onPress={onErase}>
        <BackspaceIcon />
      </Key>
      {CHARACTERS.map((char) => (
        <Key key={char} name={char} onPress={() => onType(char)}>
          {char}
        </Key>
      ))}
    </div>
  )
}
