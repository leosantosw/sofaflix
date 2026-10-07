export const POSTER_WIDTH_REM = 14
export const POSTER_GAP_REM = 1.5
export const ROW_HEIGHT_REM = 27

export const rowShift = (focusedIndex: number) => Math.max(0, focusedIndex - 1) * (POSTER_WIDTH_REM + POSTER_GAP_REM)

export const listShift = (activeRow: number) => activeRow * ROW_HEIGHT_REM

export const RESULT_COLUMNS = 4
export const RESULT_ROW_REM = 25.5 + 2

export const resultShift = (focusedIndex: number) => Math.floor(focusedIndex / RESULT_COLUMNS) * RESULT_ROW_REM
