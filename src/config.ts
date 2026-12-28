export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/+$/, '')
export const API_TOKEN = import.meta.env.VITE_API_TOKEN ?? ''

export const STREAM_POLL_MS = 5000
export const STREAM_POLL_FAILURES = 6
export const DOWNLOAD_POLL_MS = 10000
export const DOWNLOAD_KEEP_MS = 7 * 24 * 60 * 60 * 1000

export const RESERVES_S = {
  comfortable: { start: 2, seek: 2, stall: 6 },
  normal: { start: 5, seek: 4, stall: 15 },
  tight: { start: 10, seek: 8, stall: 15 },
}
export const COMFORTABLE_HEADROOM = 3
export const TIGHT_HEADROOM = 1.2
export const TV_BUFFER_BYTES = 20e6
export const UNKNOWN_DURATION_S = 40 * 60
export const SPEED_MAX_AGE_MS = 3 * 24 * 60 * 60 * 1000

export const ASSUMED_MBPS = 25
export const COPY_HEADROOM = 1.5
export const COPY_MAX_MBPS = 20
export const MOVIE_MINUTES = 120
export const EPISODE_MINUTES = 45

export const BUFFER_IDLE_MS = 8000
export const STUCK_RELOAD_MS = 20000
export const SOUND_CHECK_S = 2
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
