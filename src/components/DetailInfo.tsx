import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { ReactNode } from 'react'
import type { WorkCard } from '../api/types'
import { HERO_OVERVIEW_REM } from '../lib/layout'
import { BackButton } from './BackButton'
import { Overview } from './Overview'
import { WorkMeta } from './WorkMeta'
import { WorkTitle } from './WorkTitle'

const OVERVIEW_GAP_REM = 1.5
const DETAIL_ACTIONS_KEY = 'detail-actions'

interface Props {
  work: WorkCard & { votes?: number | null }
  actions: ReactNode
  overviewRem?: number
}

function DetailActions({ children }: { children: ReactNode }) {
  const { ref, focusKey } = useFocusable({ focusKey: DETAIL_ACTIONS_KEY, saveLastFocusedChild: true })

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="mt-8 flex gap-4 [&>button]:w-auto [&>button]:pr-8">
        {children}
      </div>
    </FocusContext.Provider>
  )
}

export function DetailInfo({ work, actions, overviewRem = HERO_OVERVIEW_REM }: Props) {
  return (
    <aside className="flex shrink-0 flex-col justify-start">
      <BackButton className="-mt-14 mb-10 self-start" />
      <div className="flex h-[11rem] items-end">
        <WorkTitle title={work.title} logo={work.logo} logoClassName="max-h-[11rem] max-w-[42rem]" textClassName="line-clamp-3 font-title text-[4rem] leading-[1.1]" />
      </div>
      <WorkMeta work={work} />
      <div style={{ height: `${overviewRem + OVERVIEW_GAP_REM}rem` }} className="max-w-5xl">
        {work.overview && <Overview key={work.id} text={work.overview} maxRem={overviewRem} />}
      </div>
      <DetailActions>{actions}</DetailActions>
    </aside>
  )
}
