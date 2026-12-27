export const POSTER_WIDTH_REM = 16.25
export const POSTER_GAP_REM = 1.5
export const ROW_HEIGHT_REM = 29.75
export const NEXT_ROW_PEEK_REM = 4.75

const OVERVIEW_LINES = 5
const HERO_OVERVIEW_LINES = 4
const OVERVIEW_LINE_REM = 1.7 * 1.625
const OVERVIEW_FADE = 'linear-gradient(to bottom, black calc(100% - 3rem), transparent)'

export const HERO_OVERVIEW_REM = OVERVIEW_LINE_REM * HERO_OVERVIEW_LINES

export function overviewStyle(faded: boolean, maxRem = OVERVIEW_LINE_REM * OVERVIEW_LINES) {
  const mask = faded ? OVERVIEW_FADE : 'none'
  return { maxHeight: `${maxRem}rem`, WebkitMaskImage: mask, maskImage: mask }
}

export const isRowMounted = (rowIndex: number, activeRow: number, settledRow: number) =>
  rowIndex === 0 || Math.abs(rowIndex - activeRow) <= 1 || Math.abs(rowIndex - settledRow) <= 2

export const rowShift = (focusedIndex: number) => Math.max(0, focusedIndex - 1) * (POSTER_WIDTH_REM + POSTER_GAP_REM)

const EPISODE_WIDTH_REM = 24
const EPISODE_GAP_REM = 1.5

export const episodeShift = (focusedIndex: number) => Math.max(0, focusedIndex - 1) * (EPISODE_WIDTH_REM + EPISODE_GAP_REM)


const ACTOR_WIDTH_REM = 14
const ACTOR_GAP_REM = 1.5
const ACTORS_VISIBLE = 7

export const castShift = (focusedIndex: number, count: number) =>
  Math.max(0, Math.min(focusedIndex - 1, count - ACTORS_VISIBLE)) * (ACTOR_WIDTH_REM + ACTOR_GAP_REM)

export const listShift = (activeRow: number) => activeRow * ROW_HEIGHT_REM

export const remToPx = (rem: number) => rem * parseFloat(getComputedStyle(document.documentElement).fontSize)

export const NEAR_END_PX = 800

export const isNearEnd = (element: HTMLElement, axis: 'x' | 'y') =>
  axis === 'x'
    ? element.scrollLeft + element.clientWidth >= element.scrollWidth - NEAR_END_PX
    : element.scrollTop + element.clientHeight >= element.scrollHeight - NEAR_END_PX

export function observeOverflow(element: HTMLElement, onChange: (overflowing: boolean) => void) {
  const observer = new ResizeObserver(() => onChange(element.scrollHeight > element.clientHeight + 1))
  observer.observe(element)
  return () => observer.disconnect()
}

export const RESULT_COLUMNS = 4
export const RESULT_ROW_REM = 25.5 + 2

export const resultShift = (focusedIndex: number) => Math.floor(focusedIndex / RESULT_COLUMNS) * RESULT_ROW_REM
