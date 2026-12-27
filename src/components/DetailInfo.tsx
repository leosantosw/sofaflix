import { FocusContext, useFocusable } from '@noriginmedia/norigin-spatial-navigation'
import type { ReactNode } from 'react'
import type { WorkDetail } from '../api/types'
import { DETAIL_ACTIONS_KEY } from '../navigation/detailActions'
import { BackButton } from './BackButton'
import { Overview } from './Overview'
import { WorkMeta } from './WorkMeta'
import { WorkTitle } from './WorkTitle'

interface Props {
  work: WorkDetail
  actions: ReactNode
}

function DetailActions({ children }: { children: ReactNode }) {
  const { ref, focusKey } = useFocusable({ focusKey: DETAIL_ACTIONS_KEY })

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="mt-10 flex flex-col gap-3">
        {children}
      </div>
    </FocusContext.Provider>
  )
}

export function DetailInfo({ work, actions }: Props) {
  return (
    <aside className="flex w-[50rem] shrink-0 flex-col justify-start">
      <BackButton className="-mt-14 mb-10 self-start" />
      <WorkTitle
        title={work.title}
        logo={work.logo}
        logoClassName="max-h-[12rem] max-w-[34rem]"
        textClassName="line-clamp-3 font-title text-[4rem] leading-[1.1]"
      />
      <WorkMeta work={work} />
      {work.overview && <Overview key={work.id} text={work.overview} />}
      <DetailActions>{actions}</DetailActions>
    </aside>
  )
}
