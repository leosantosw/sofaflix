import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { ComponentType } from 'react'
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
  onSelect: (section: Section) => void
  onExitRight?: () => void
}

function MenuItem({ section, label, Icon, active, expanded, onSelect, onExitRight }: ItemProps) {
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
      onMouseEnter={() => focusSelf()}
      className={`relative flex h-20 items-center gap-5 overflow-hidden rounded-xl px-4 text-3xl font-semibold ${
        focused ? 'bg-zinc-100 text-zinc-950' : active ? 'text-brand' : 'text-zinc-400'
      }`}
    >
      {active && !focused && <span className="absolute inset-y-4 left-0 w-1 rounded-full bg-brand" />}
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

  return (
    <FocusContext.Provider value={focusKey}>
      <nav
        ref={ref}
        className={`absolute inset-y-0 left-0 z-30 flex flex-col justify-center gap-3 px-3 transition-[width,background-color] duration-200 ${
          hasFocusedChild ? 'w-[20rem] bg-zinc-950/95 shadow-2xl shadow-black' : 'w-[6.5rem] bg-zinc-950/60'
        }`}
      >
        <div className="absolute inset-x-3 top-12 flex flex-col">
          <MenuItem {...PINNED} active={section === PINNED.section} expanded={hasFocusedChild} onSelect={onSelect} onExitRight={onExitRight} />
        </div>
        {ITEMS.filter((item) => sections.includes(item.section)).map((item) => (
          <MenuItem
            key={item.section}
            {...item}
            active={item.section === section}
            expanded={hasFocusedChild}
            onSelect={onSelect}
            onExitRight={onExitRight}
          />
        ))}
      </nav>
    </FocusContext.Provider>
  )
}
