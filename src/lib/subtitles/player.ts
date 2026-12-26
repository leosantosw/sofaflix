import type { SubtitleFile } from '../../api/types'
import { followPipeline, subscribeTextTracks, type PipelineTextTrack } from '../mediaPipeline'
import { isWebOS } from '../webos'
import { applyCueStyle, layoutCues } from './cues'
import { applyNativeStyle, hideNative, showEmbedded, showFile } from './native'
import { browserInfo, byLanguage, embeddedInfo, fileInfo, isSubtitle, type SubtitleTrack } from './tracks'
import { decodeSubtitle, toVtt } from './vtt'

interface LoadedFile {
  file: SubtitleFile
  element: HTMLTrackElement | null
}

type Target = { kind: 'embedded'; index: number } | { kind: 'uri'; uri: string } | { kind: 'browser'; track: TextTrack }

const signatureOf = (tracks: PipelineTextTrack[]) => JSON.stringify(tracks.map(({ language, type, name, title, label }) => [language, type, name, title, label]))

async function trackElementOf(file: SubtitleFile, signal: AbortSignal) {
  const response = await fetch(file.url, { signal })
  if (!response.ok) throw new Error(`legenda recusada: ${response.status}`)
  const text = toVtt(decodeSubtitle(await response.arrayBuffer()), file.format)
  const element = document.createElement('track')
  element.kind = 'subtitles'
  element.src = URL.createObjectURL(new Blob([text], { type: 'text/vtt' }))
  return element
}

export function createSubtitlePlayer(video: HTMLVideoElement, files: SubtitleFile[], onChange: (tracks: SubtitleTrack[]) => void) {
  const aborter = new AbortController()
  let mediaId: string | null = null
  let embedded: PipelineTextTrack[] = []
  let loaded: LoadedFile[] = []
  let activeId: string | null = null
  let nativeShown = false

  const browserTracks = () => {
    const own = new Set(loaded.map(({ element }) => element?.track))
    return Array.from(video.textTracks).filter((track) => isSubtitle(track) && !own.has(track))
  }

  function list(): SubtitleTrack[] {
    const inVideo = embedded.length ? embeddedInfo(embedded) : browserInfo(browserTracks())
    return [...inVideo, ...fileInfo(loaded.map(({ file }) => file))].sort(byLanguage).map((track) => ({ ...track, enabled: track.id === activeId }))
  }

  const notify = () => onChange(list())

  function targetOf(id: string): Target | null {
    const [source, position] = id.split('-')
    const index = Number(position)
    if (source === 'embedded') return embedded[index] ? { kind: 'embedded', index } : null
    if (source === 'browser') {
      const track = browserTracks()[index]
      return track ? { kind: 'browser', track } : null
    }
    const entry = loaded.find(({ file }) => file.id === index)
    if (!entry) return null
    return entry.element ? { kind: 'browser', track: entry.element.track } : { kind: 'uri', uri: entry.file.url }
  }

  function showBrowserTrack(shown: TextTrack | null) {
    for (const track of Array.from(video.textTracks)) {
      if (isSubtitle(track)) track.mode = track === shown ? 'showing' : 'hidden'
    }
    if (shown) layoutCues(shown)
  }

  async function apply(target: Target | null) {
    showBrowserTrack(target?.kind === 'browser' ? target.track : null)
    if (!mediaId) return
    if (target && target.kind !== 'browser') {
      nativeShown = true
      return target.kind === 'embedded' ? showEmbedded(mediaId, target.index) : showFile(mediaId, target.uri)
    }
    if (!nativeShown) return
    nativeShown = false
    await hideNative(mediaId)
  }

  function select(id: string | null) {
    const target = id === null ? null : targetOf(id)
    if (id !== null && !target) return
    const previous = activeId
    activeId = id
    notify()
    apply(target).catch(() => {
      if (aborter.signal.aborted || activeId !== id) return
      activeId = previous
      notify()
    })
  }

  function onTextTracks(next: PipelineTextTrack[]) {
    if (signatureOf(next) === signatureOf(embedded)) return
    embedded = next
    if (activeId?.startsWith('embedded')) select(activeId)
    notify()
  }

  const stopFollowing = followPipeline(video, (found) => {
    mediaId = found
    nativeShown = false
    embedded = found ? embedded : []
    if (!found) return
    const active = activeId ? targetOf(activeId) : null
    if (active?.kind === 'uri') select(activeId)
    return subscribeTextTracks(found, onTextTracks)
  })

  async function load(file: SubtitleFile) {
    const element = await trackElementOf(file, aborter.signal).catch(() => null)
    if (aborter.signal.aborted) {
      if (element) URL.revokeObjectURL(element.src)
      return
    }
    if (!element && !isWebOS()) return
    if (element) video.append(element)
    loaded = [...loaded, { file, element }]
    notify()
  }

  applyCueStyle()
  files.forEach(load)
  video.textTracks.addEventListener('addtrack', notify)
  video.addEventListener('loadedmetadata', notify)

  return {
    select,
    restyle() {
      applyCueStyle()
      const active = activeId ? targetOf(activeId) : null
      if (active?.kind === 'browser') layoutCues(active.track)
      else if (active && mediaId) applyNativeStyle(mediaId)
    },
    stop() {
      aborter.abort()
      stopFollowing()
      video.textTracks.removeEventListener('addtrack', notify)
      video.removeEventListener('loadedmetadata', notify)
      for (const { element } of loaded) {
        if (!element) continue
        URL.revokeObjectURL(element.src)
        element.remove()
      }
    },
  }
}
