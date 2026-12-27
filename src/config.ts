export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '')
export const API_TOKEN = import.meta.env.VITE_API_TOKEN ?? ''

export const STREAM_POLL_MS = 5000

export const START_BUFFER_S = 15
export const SEEK_BUFFER_S = 8
export const STALL_BUFFER_S = 30
export const BUFFER_IDLE_MS = 4000
export const STUCK_RELOAD_MS = 20000
export const SKIP_OFFER_MS = 10000
export const NEXT_COUNTDOWN_MS = 10000
export const PREPARED_STREAM_MS = 10 * 60 * 1000
export const RETRY_DELAYS_MS = [2000, 5000, 10000]
export const HERO_DELAY_MS = 220
export const HOME_HERO_DELAY_MS = 350
export const ROW_SETTLE_MS = 700
export const KEY_THROTTLE_MS = 90

export const PREVIEW_SIZE = 12
export const PAGE_SIZE = 12
export const PREFETCH_DISTANCE = 4

export const SEARCH_PAGE_SIZE = 30
export const SEARCH_DEBOUNCE_MS = 350
