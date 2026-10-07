import { isWebOS, lunaCall } from './webos'

const SERVICE_START = 'luna://com.trackerindexer.tv.trailer/start'
const SERVICE_START_TIMEOUT_MS = 20000

let starting: Promise<number> | null = null

function servicePort() {
  if (!starting) {
    starting = lunaCall(SERVICE_START, {}, SERVICE_START_TIMEOUT_MS)
      .then((response) => {
        const port = Number(response.port)
        if (!port) throw new Error('o serviço do trailer não subiu')
        return port
      })
      .catch((error: unknown) => {
        starting = null
        throw error
      })
  }
  return starting
}

export function warmTrailer() {
  if (isWebOS()) servicePort().catch(() => undefined)
}

export function youtubeId(url: string) {
  try {
    const parsed = new URL(url)
    return parsed.searchParams.get('v') ?? parsed.pathname.split('/').filter(Boolean).pop() ?? null
  } catch {
    return null
  }
}

export async function trailerFrameUrl(videoId: string) {
  const page = `trailer.html?v=${encodeURIComponent(videoId)}`
  if (!isWebOS()) return new URL(page, window.location.href).toString()
  return `http://localhost:${await servicePort()}/${page}`
}

export type TrailerCommand = 'play' | 'pause' | 'seek'

export type TrailerEvent =
  | { tvTrailer: 'playing' | 'paused' | 'ended' }
  | { tvTrailer: 'time'; detail: { at: number; total: number } }
  | { tvTrailer: 'failed'; detail: string }

export const isTrailerEvent = (data: unknown): data is TrailerEvent =>
  typeof data === 'object' && data !== null && typeof (data as { tvTrailer?: unknown }).tvTrailer === 'string'
