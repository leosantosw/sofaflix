import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { ReactNode } from 'react'
import type { WorkCard } from '../api/types'
import { HERO_OVERVIEW_REM } from '../lib/layout'
import { DETAIL_ACTIONS_KEY } from '../navigation/detailActions'
import { BackButton } from './BackButton'
import { Overview } from './Overview'
import { WorkMeta } from './WorkMeta'
import { WorkTitle } from './WorkTitle'

const OVERVIEW_GAP_REM = 1.5

interface Props {
  work: WorkCard & { votes?: number | null }
  actions: ReactNode
  wide?: boolean
}

function DetailActions({ children, wide }: { children: ReactNode; wide: boolean }) {
  const { ref, focusKey } = useFocusable({ focusKey: DETAIL_ACTIONS_KEY, saveLastFocusedChild: wide })

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className={wide ? 'mt-8 flex gap-4 [&>button]:w-auto [&>button]:pr-8' : 'mt-10 flex flex-col gap-3'}>
        {children}
      </div>
    </FocusContext.Provider>
  )
}

export function DetailInfo({ work, actions, wide = false }: Props) {
  return (
    <aside className={`flex shrink-0 flex-col justify-start ${wide ? '' : 'w-[50rem]'}`}>
      <BackButton className="-mt-14 mb-10 self-start" />
      <div className={wide ? 'flex h-[11rem] items-end' : ''}>
        <WorkTitle
          title={work.title}
          logo={work.logo}
          logoClassName={wide ? 'max-h-[11rem] max-w-[42rem]' : 'max-h-[12rem] max-w-[34rem]'}
          textClassName="line-clamp-3 font-title text-[4rem] leading-[1.1]"
        />
      </div>
      <WorkMeta work={work} />
      <div style={wide ? { height: `${HERO_OVERVIEW_REM + OVERVIEW_GAP_REM}rem` } : undefined} className={wide ? 'max-w-5xl' : ''}>
        {work.overview && <Overview key={work.id} text={work.overview} maxRem={wide ? HERO_OVERVIEW_REM : undefined} />}
      </div>
      <DetailActions wide={wide}>{actions}</DetailActions>
    </aside>
  )
}
