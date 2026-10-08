export const POSTER_WIDTH_REM = 14
export const POSTER_GAP_REM = 1.5
export const ROW_HEIGHT_REM = 27

export const rowShift = (focusedIndex: number) => Math.max(0, focusedIndex - 1) * (POSTER_WIDTH_REM + POSTER_GAP_REM)

export const listShift = (activeRow: number) => activeRow * ROW_HEIGHT_REM

export const remToPx = (rem: number) => rem * parseFloat(getComputedStyle(document.documentElement).fontSize)

export const NEAR_END_PX = 800

export const isNearEnd = (element: HTMLElement, axis: 'x' | 'y') =>
  axis === 'x'
    ? element.scrollLeft + element.clientWidth >= element.scrollWidth - NEAR_END_PX
    : element.scrollTop + element.clientHeight >= element.scrollHeight - NEAR_END_PX

export const RESULT_COLUMNS = 4
export const RESULT_ROW_REM = 25.5 + 2

export const resultShift = (focusedIndex: number) => Math.floor(focusedIndex / RESULT_COLUMNS) * RESULT_ROW_REM
