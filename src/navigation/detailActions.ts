import { setFocus } from '@noriginmedia/norigin-spatial-navigation'

export const DETAIL_ACTIONS_KEY = 'detail-actions'

const startsItsLine = (element: HTMLElement) => {
  const first = element.parentElement?.firstElementChild
  return !(first instanceof HTMLElement) || element.offsetLeft <= first.offsetLeft
}

export function leftToDetailActions(direction: string, element: HTMLElement | null): boolean {
  if (direction !== 'left' || !element || !startsItsLine(element)) return true
  setFocus(DETAIL_ACTIONS_KEY)
  return false
}
