import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { isTemporary, streamStatus } from '../api/debrid'
import type { Kind, StreamStatus } from '../api/types'
import { DOWNLOAD_POLL_MS } from '../config'
import { forgetDownload, latestDownload, onDownloadsChange, storedDownloads, type Download } from '../lib/downloads'

function describe(status: StreamStatus | null) {
  if (status?.status === 'ready') return { label: 'Download pronto', detail: 'Assistir' }
  return { label: 'Ver progresso', detail: status?.status === 'downloading' ? `${status.progress}%` : 'Baixando' }
}

export function useDownload(kind: Kind, workId: number, watched: boolean) {
  const stored = useSyncExternalStore(onDownloadsChange, storedDownloads)
  const download = useMemo(() => latestDownload({ kind, workId }, stored), [kind, workId, stored])
  const [checked, setChecked] = useState<{ download: Download; status: StreamStatus } | null>(null)

  useEffect(() => {
    if (!download || watched) return
    let timer: number | undefined
    let current = true
    const check = () => {
      streamStatus(download.hash, download.want).then(
        (status) => {
          if (!current) return
          if (status.status === 'failed') return forgetDownload(download.hash, download.want)
          setChecked({ download, status })
          if (status.status !== 'ready') timer = window.setTimeout(check, DOWNLOAD_POLL_MS)
        },
        (error) => {
          if (!current) return
          if (!isTemporary(error)) return forgetDownload(download.hash, download.want)
          timer = window.setTimeout(check, DOWNLOAD_POLL_MS)
        },
      )
    }
    check()
    return () => {
      current = false
      window.clearTimeout(timer)
    }
  }, [download, watched])

  return download && { ...download, ...describe(checked?.download === download ? checked.status : null) }
}
