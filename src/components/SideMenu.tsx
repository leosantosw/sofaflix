import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import { useState, type ComponentType } from 'react'
import { usePointerMode } from '../hooks/useInputMode'
import { menuKey, type Section } from '../navigation/focusKeys'
import { BookmarkIcon, DownloadIcon, FilmIcon, SearchIcon, TvIcon } from './Icons'

type Item = { section: Section; label: string; Icon: ComponentType<{ className?: string }> }

const PINNED: Item = { section: 'saved', label: 'Salvos', Icon: BookmarkIcon }

const ITEMS: Item[] = [
  { section: 'movie', label: 'Filmes', Icon: FilmIcon },
  { section: 'series', label: 'Séries', Icon: TvIcon },
  { section: 'search', label: 'Buscar', Icon: SearchIcon },
  { section: 'demand', label: 'Baixar', Icon: DownloadIcon },
]

interface ItemProps {
  section: Section
  label: string
  Icon: ComponentType<{ className?: string }>
  active: boolean
  expanded: boolean
  pointer: boolean
  onSelect: (section: Section) => void
  onExitRight?: () => void
}

function tone(active: boolean, focused: boolean, pointer: boolean) {
  if (pointer) return active ? 'text-brand hover:bg-zinc-100 hover:text-zinc-950' : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950'
  if (focused) return 'bg-zinc-100 text-zinc-950'
  return active ? 'text-brand' : 'text-zinc-400'
}

function MenuItem({ section, label, Icon, active, expanded, pointer, onSelect, onExitRight }: ItemProps) {
  const { ref, focused, focusSelf } = useFocusable({
    focusKey: menuKey(section),
    onEnterPress: () => onSelect(section),
    onArrowPress: (direction: string) => {
      if (direction !== 'right' || !onExitRight) return true
      onExitRight()
      return false
    },
  })

  return (
    <button
      ref={ref}
      type="button"
      onClick={() => onSelect(section)}
      onMouseEnter={pointer ? undefined : () => focusSelf()}
      className={`relative flex h-20 items-center gap-5 overflow-hidden rounded-xl px-4 text-3xl font-semibold ${tone(active, focused, pointer)}`}
    >
      {active && (pointer || !focused) && <span className="absolute inset-y-4 left-0 w-1 rounded-full bg-brand" />}
      <Icon className="h-10 w-10 shrink-0" />
      <span className={`whitespace-nowrap transition-opacity duration-150 ${expanded ? 'opacity-100' : 'opacity-0'}`}>{label}</span>
    </button>
  )
}

interface Props {
  section: Section
  sections: Section[]
  onSelect: (section: Section) => void
  onExitRight?: () => void
}

export function SideMenu({ section, sections, onSelect, onExitRight }: Props) {
  const { ref, focusKey, hasFocusedChild } = useFocusable({
    focusKey: 'menu',
    trackChildren: true,
    preferredChildFocusKey: menuKey(section),
  })
  const pointer = usePointerMode()
  const [hovered, setHovered] = useState(false)
  const expanded = pointer ? hovered : hasFocusedChild

  return (
    <FocusContext.Provider value={focusKey}>
      <nav
        ref={ref}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`absolute inset-y-0 left-0 z-30 flex flex-col justify-center gap-3 px-3 ${expanded ? 'w-[20rem]' : 'w-[6.5rem]'}`}
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-[6.5rem] bg-zinc-950/60" />
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 -z-10 w-[56rem] bg-menu-shade transition-opacity duration-300 will-change-[opacity] ${
            expanded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        <div className="absolute inset-x-3 top-12 flex flex-col">
          <MenuItem
            {...PINNED}
            active={section === PINNED.section}
            expanded={expanded}
            pointer={pointer}
            onSelect={onSelect}
            onExitRight={onExitRight}
          />
        </div>
        {ITEMS.filter((item) => sections.includes(item.section)).map((item) => (
          <MenuItem
            key={item.section}
            {...item}
            active={item.section === section}
            expanded={expanded}
            pointer={pointer}
            onSelect={onSelect}
            onExitRight={onExitRight}
          />
        ))}
      </nav>
    </FocusContext.Provider>
  )
}
