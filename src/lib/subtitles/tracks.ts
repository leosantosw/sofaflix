import type { SubtitleFile } from '../../api/types'
import { canonicalLanguage, languageName, subtitleRank } from '../languages'
import type { PipelineTextTrack } from '../mediaPipeline'

export interface SubtitleTrack {
  id: string
  name: string
  detail: string | null
  language: string | null
  enabled: boolean
}

export type TrackInfo = Omit<SubtitleTrack, 'enabled'>

const IGNORED_KINDS = ['chapters', 'metadata', 'descriptions']

const differentFrom = (name: string, title: string) => (title && title.toLowerCase() !== name.toLowerCase() ? title : null)

function numberRepeated(tracks: TrackInfo[]): TrackInfo[] {
  return tracks.map((track) => {
    const twins = tracks.filter((other) => other.name === track.name && other.detail === track.detail)
    return twins.length < 2 ? track : { ...track, name: `${track.name} ${twins.indexOf(track) + 1}` }
  })
}

function describe(id: string, language: string | undefined, title: string): TrackInfo {
  const name = languageName(language) ?? (title || language?.toUpperCase() || 'Legenda')
  return { id, name, detail: differentFrom(name, title), language: canonicalLanguage(language) }
}

export const embeddedInfo = (tracks: PipelineTextTrack[]) =>
  numberRepeated(tracks.map((track, index) => describe(`embedded-${index}`, track.language, (track.name || track.title || track.label || '').trim())))

export const isSubtitle = (track: TextTrack) => !IGNORED_KINDS.includes(track.kind)

export const browserInfo = (tracks: TextTrack[]) =>
  numberRepeated(tracks.map((track, index) => describe(`browser-${index}`, track.language, track.label.trim())))

export const fileInfo = (files: SubtitleFile[]) =>
  numberRepeated(
    files.map((file) => ({
      id: `file-${file.id}`,
      name: languageName(file.language) ?? 'Legenda externa',
      detail: ['Arquivo do torrent', file.forced && 'forçada', file.hearingImpaired && 'para surdos'].filter(Boolean).join(' · '),
      language: file.language,
    })),
  )

export const byLanguage = (a: TrackInfo, b: TrackInfo) => subtitleRank(a.language) - subtitleRank(b.language)
