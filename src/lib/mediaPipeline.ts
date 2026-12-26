import { isWebOS, lunaCall, lunaSubscribe } from './webos'

const MEDIA_SERVICE = 'luna://com.webos.media'
const MEDIA_ID_TIMEOUT_MS = 15000
const MEDIA_ID_INTERVAL_MS = 250

export interface PipelineTextTrack {
  language?: string
  type?: string
  name?: string
  title?: string
  label?: string
}

interface SourceInfo {
  programInfo?: Array<{ subtitleTrackInfo?: PipelineTextTrack[] }>
  subtitleTrackInfo?: PipelineTextTrack[]
}

const mediaIdOf = (video: HTMLVideoElement) => (video as HTMLVideoElement & { mediaId?: string }).mediaId || null

export const mediaRequest = (method: string, params: object) => lunaCall(`${MEDIA_SERVICE}/${method}`, params)

function watchMediaId(video: HTMLVideoElement, previous: string | null, onFound: (mediaId: string) => void) {
  const deadline = Date.now() + MEDIA_ID_TIMEOUT_MS
  const timer = window.setInterval(() => {
    const mediaId = mediaIdOf(video)
    const found = mediaId && mediaId !== previous
    if (found || Date.now() >= deadline) window.clearInterval(timer)
    if (found) onFound(mediaId)
  }, MEDIA_ID_INTERVAL_MS)
  return () => window.clearInterval(timer)
}

export function followPipeline(video: HTMLVideoElement, onMediaId: (mediaId: string | null) => (() => void) | void) {
  if (!isWebOS()) return () => undefined
  let current: string | null = null
  let stopWatching = () => {}
  let detach: (() => void) | void

  const watch = () => {
    stopWatching()
    detach?.()
    detach = onMediaId(null)
    stopWatching = watchMediaId(video, current, (mediaId) => {
      current = mediaId
      detach = onMediaId(mediaId)
    })
  }

  watch()
  video.addEventListener('loadstart', watch)
  return () => {
    video.removeEventListener('loadstart', watch)
    stopWatching()
    detach?.()
  }
}

export const subscribeTextTracks = (mediaId: string, onTracks: (tracks: PipelineTextTrack[]) => void) =>
  lunaSubscribe(`${MEDIA_SERVICE}/subscribe`, { mediaId }, (message) => {
    const sourceInfo = message.sourceInfo as SourceInfo | undefined
    if (sourceInfo) onTracks(sourceInfo.programInfo?.[0]?.subtitleTrackInfo ?? sourceInfo.subtitleTrackInfo ?? [])
  })
