import { mediaRequest } from '../mediaPipeline'
import { subtitleStyle } from './style'

const STREAM_START_MS = 600

export function applyNativeStyle(mediaId: string) {
  const { size, position } = subtitleStyle()
  return Promise.allSettled([
    mediaRequest('setSubtitleFontSize', { mediaId, fontSize: size.native }),
    mediaRequest('setSubtitlePosition', { mediaId, position: position.native }),
  ])
}

async function show(mediaId: string) {
  await mediaRequest('setSubtitleEnable', { mediaId, enable: true })
  applyNativeStyle(mediaId)
  window.setTimeout(() => applyNativeStyle(mediaId), STREAM_START_MS)
}

export async function showEmbedded(mediaId: string, index: number) {
  await mediaRequest('selectTrack', { mediaId, type: 'text', index })
  await show(mediaId)
}

export async function showFile(mediaId: string, uri: string) {
  await mediaRequest('setSubtitleSource', { mediaId, uri })
  await show(mediaId)
}

export const hideNative = (mediaId: string) => mediaRequest('setSubtitleEnable', { mediaId, enable: false })
