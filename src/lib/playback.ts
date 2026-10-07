export type PlaybackFailure = 'format' | 'network'

const GAP_TOLERANCE_S = 0.5

export const bufferedEnd = (video: HTMLVideoElement) => (video.buffered.length ? video.buffered.end(video.buffered.length - 1) : 0)

export function bufferedAhead(video: HTMLVideoElement) {
  const at = video.currentTime
  for (let index = 0; index < video.buffered.length; index++) {
    const end = video.buffered.end(index)
    if (video.buffered.start(index) <= at + GAP_TOLERANCE_S && end > at) return end - at
  }
  return 0
}

export const isRecoverableError = (code: number | undefined, started: boolean) =>
  code === MediaError.MEDIA_ERR_NETWORK || (started && code !== MediaError.MEDIA_ERR_ABORTED)

export const failureKind = (code: number | undefined, started: boolean): PlaybackFailure =>
  started || code === MediaError.MEDIA_ERR_NETWORK ? 'network' : 'format'
