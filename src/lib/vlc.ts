const PLAYLIST_TYPE = 'audio/x-mpegurl'

interface External {
  title: string
  url: string
  startAt: number
}

const oneLine = (text: string) => text.replace(/\s+/g, ' ').trim()

const fileName = (title: string) => `${oneLine(title.replace(/[\\/:*?"<>|]/g, ' ')) || 'video'}.m3u`

const playlistOf = ({ title, url, startAt }: External) =>
  ['#EXTM3U', `#EXTINF:-1,${oneLine(title)}`, `#EXTVLCOPT:start-time=${Math.floor(startAt)}`, url, ''].join('\n')

export function downloadPlaylist(video: External) {
  const href = URL.createObjectURL(new Blob([playlistOf(video)], { type: PLAYLIST_TYPE }))
  const link = document.createElement('a')
  link.href = href
  link.download = fileName(video.title)
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(href), 1000)
}
