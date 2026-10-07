import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import { languageName, portugueseRank } from '../../lib/languages'

interface MediaAudioTrack {
  label: string
  language: string
  enabled: boolean
}

interface MediaAudioTrackList {
  readonly length: number
  [index: number]: MediaAudioTrack
  addEventListener?: (type: string, listener: () => void) => void
  removeEventListener?: (type: string, listener: () => void) => void
}

export interface AudioTrack {
  index: number
  name: string
  detail: string | null
  language: string
  enabled: boolean
}

const listOf = (video: HTMLVideoElement) => (video as HTMLVideoElement & { audioTracks?: MediaAudioTrackList }).audioTracks

function readTracks(list: MediaAudioTrackList | undefined): AudioTrack[] {
  if (!list || list.length < 2) return []
  const tracks: AudioTrack[] = []
  for (let index = 0; index < list.length; index++) {
    const { label, language, enabled } = list[index]
    const name = languageName(language) ?? languageName(label) ?? (label || `Faixa ${index + 1}`)
    const detail = label && label.trim().toLowerCase() !== name.toLowerCase() ? label.trim() : null
    tracks.push({ index, name, detail, language, enabled })
  }
  return tracks
}

function enableOnly(list: MediaAudioTrackList | undefined, index: number) {
  if (!list) return
  for (let current = 0; current < list.length; current++) list[current].enabled = current === index
}

const bestPortuguese = (tracks: AudioTrack[]) =>
  [...tracks]
    .map((track) => ({ track, rank: Math.min(portugueseRank(track.language), portugueseRank(track.detail)) }))
    .filter(({ rank }) => Number.isFinite(rank))
    .sort((a, b) => a.rank - b.rank)[0]?.track ?? null

export function useAudioTracks(ref: RefObject<HTMLVideoElement | null>, url: string) {
  const [tracks, setTracks] = useState<AudioTrack[]>([])
  const [autoPicked, setAutoPicked] = useState<AudioTrack | null>(null)
  const preferred = useRef(false)
  const chosen = useRef<number | null>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    preferred.current = false
    chosen.current = null
    let observed: MediaAudioTrackList | undefined

    function refresh() {
      const list = listOf(video as HTMLVideoElement)
      if (list && list !== observed) {
        observed?.removeEventListener?.('change', refresh)
        observed?.removeEventListener?.('addtrack', refresh)
        list.addEventListener?.('change', refresh)
        list.addEventListener?.('addtrack', refresh)
        observed = list
      }

      const current = readTracks(list)
      if (!preferred.current && current.length) {
        preferred.current = true
        const portuguese = bestPortuguese(current)
        if (portuguese && !portuguese.enabled) {
          chosen.current = portuguese.index
          enableOnly(list, portuguese.index)
          setAutoPicked(portuguese)
        }
      }
      const wanted = chosen.current
      if (wanted !== null && current[wanted] && !current[wanted].enabled) enableOnly(list, wanted)
      setTracks(readTracks(list))
    }

    video.addEventListener('loadedmetadata', refresh)
    video.addEventListener('playing', refresh)
    return () => {
      video.removeEventListener('loadedmetadata', refresh)
      video.removeEventListener('playing', refresh)
      observed?.removeEventListener?.('change', refresh)
      observed?.removeEventListener?.('addtrack', refresh)
    }
  }, [ref, url])

  const select = useCallback(
    (index: number) => {
      const video = ref.current
      if (!video) return
      chosen.current = index
      enableOnly(listOf(video), index)
      setTracks(readTracks(listOf(video)))
    },
    [ref],
  )

  return { tracks, active: tracks.find((track) => track.enabled) ?? null, autoPicked, select }
}
