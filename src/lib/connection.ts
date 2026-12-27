import { SPEED_MAX_AGE_MS } from '../config'

const STORAGE_KEY = 'tracker-indexer:connection'
const FASTEST_MBPS = 200
const SLOWEST_MBPS = 0.5
const NEWEST_WEIGHT = 0.5

const GROWTH_STEP_S = 0.1
const REPORT_JITTER_S = 3
const ENOUGH_AHEAD_BYTES = 14e6
const STEADY_BYTES = 7e6
const STEADY_MS = 1000
const LONGEST_SAMPLE_MS = 12000

export const toMbps = (bytes: number, seconds: number) => (bytes * 8) / seconds / 1e6

export function connectionSpeed(): number | null {
  try {
    const { mbps, at } = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    return typeof mbps === 'number' && mbps > 0 && Date.now() - at < SPEED_MAX_AGE_MS ? mbps : null
  } catch {
    return null
  }
}

export function recordSpeed(measured: number) {
  const sample = Math.min(FASTEST_MBPS, Math.max(SLOWEST_MBPS, measured))
  const known = connectionSpeed()
  const mbps = known === null ? sample : known + (sample - known) * NEWEST_WEIGHT
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ mbps: Math.round(mbps * 10) / 10, at: Date.now() }))
  } catch {
    return
  }
}

interface Point {
  at: number
  end: number
}

interface Reading extends Point {
  ahead: number
  bytesPerSecond: number | null
}

function steadySpeed(points: Point[], bytesPerSecond: number) {
  const last = points[points.length - 1]
  const rateFrom = ({ at, end }: Point) => toMbps((last.end - end) * bytesPerSecond, (last.at - at) / 1000)
  const steady = points.filter(({ at, end }) => (last.end - end) * bytesPerSecond >= STEADY_BYTES && last.at - at >= STEADY_MS)
  return Math.max(rateFrom(points[0]), ...steady.map(rateFrom))
}

export function createSpeedMeter(onSpeed: (mbps: number) => void) {
  let base: number | null = null
  let points: Point[] = []
  let done = false

  const restart = () => {
    base = null
    points = []
    done = false
  }

  const observe = ({ at, end, ahead, bytesPerSecond }: Reading) => {
    if (done) return
    const reached = points.length ? points[points.length - 1].end : base
    if (reached === null || end < reached - REPORT_JITTER_S) {
      base = end
      points = []
      return
    }
    if (end > reached + GROWTH_STEP_S) points.push({ at, end })
    if (!points.length || !bytesPerSecond) return

    const filled = points.length > 1 && ahead * bytesPerSecond >= ENOUGH_AHEAD_BYTES
    if (filled) {
      done = true
      return onSpeed(steadySpeed(points, bytesPerSecond))
    }
    if (at - points[0].at < LONGEST_SAMPLE_MS) return

    done = true
    if (ahead * bytesPerSecond >= ENOUGH_AHEAD_BYTES) return
    const bytes = (points[points.length - 1].end - points[0].end) * bytesPerSecond
    onSpeed(bytes >= STEADY_BYTES ? steadySpeed(points, bytesPerSecond) : toMbps(bytes, (at - points[0].at) / 1000))
  }

  return { restart, observe }
}
