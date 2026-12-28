import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cancelStream, failureMessage, isTemporary, requestStreamSpendingRatio, streamErrorMessage, streamStatus, wouldSpendRatio } from '../api/debrid'
import type { ReadyStream, StreamStatus, VideoFile, Want } from '../api/types'
import { STREAM_POLL_FAILURES, STREAM_POLL_MS } from '../config'
import { forgetDownload, rememberDownload, type Download, type Owner } from '../lib/downloads'
import { openStream } from '../lib/preparedStream'

export type StreamState =
  | { phase: 'idle' }
  | { phase: 'loading' }
  | { phase: 'downloading'; progress: number; eta: number | null }
  | { phase: 'queued' }
  | { phase: 'choosing'; files: VideoFile[] }
  | { phase: 'confirming'; hash: string }
  | { phase: 'failed'; message: string }

export type ActiveStream = Exclude<StreamState, { phase: 'idle' }>

interface Request {
  hash: string
  want: Want
  pick: boolean
}

const choosable = (files: VideoFile[] = [], season?: number) => {
  const known = files.filter((file) => file.episode !== null)
  const inSeason = known.filter((file) => season === undefined || file.season === null || file.season === season)
  return inSeason.length ? inSeason : known
}

export function useStream(owner: Owner, onReady: (stream: ReadyStream) => void) {
  const [state, setState] = useState<StreamState>({ phase: 'idle' })
  const active = useRef<Request | null>(null)
  const run = useRef(0)
  const timer = useRef<number | undefined>(undefined)
  const readyRef = useRef(onReady)

  useLayoutEffect(() => {
    readyRef.current = onReady
  })

  function settle(result: StreamStatus, request: Request, id: number) {
    if (result.status !== 'downloading') forgetDownload(request.hash, request.want)
    if (result.status === 'ready') {
      const files = choosable(result.files, request.want.season)
      if (request.pick && files.length > 1) return setState({ phase: 'choosing', files })
      setState({ phase: 'idle' })
      return readyRef.current(result)
    }
    if (result.status === 'downloading') {
      rememberDownload({ kind: owner.kind, workId: owner.workId, ...request })
      setState({ phase: 'downloading', progress: result.progress, eta: result.eta })
      return poll(id, request)
    }
    if (result.status === 'queued') return setState({ phase: 'queued' })
    setState({ phase: 'failed', message: failureMessage(result.reason) })
  }

  function poll(id: number, request: Request, failures = 0) {
    timer.current = window.setTimeout(() => follow(id, request, streamStatus(request.hash, request.want), failures), STREAM_POLL_MS)
  }

  function follow(id: number, request: Request, call: Promise<StreamStatus>, failures: number | null = null) {
    call.then(
      (result) => id === run.current && settle(result, request, id),
      (error) => {
        if (id !== run.current) return
        if (failures !== null && failures + 1 < STREAM_POLL_FAILURES && isTemporary(error)) return poll(id, request, failures + 1)
        if (!isTemporary(error)) forgetDownload(request.hash, request.want)
        setState(wouldSpendRatio(error) ? { phase: 'confirming', hash: request.hash } : { phase: 'failed', message: streamErrorMessage(error) })
      },
    )
  }

  function begin(request: Request, call: (request: Request) => Promise<StreamStatus>) {
    window.clearTimeout(timer.current)
    const id = ++run.current
    active.current = request
    setState({ phase: 'loading' })
    follow(id, request, call(request))
  }

  function start(hash: string, want: Want = {}, pick = false) {
    begin({ hash, want, pick }, (request) => openStream(request.hash, request.want))
  }

  function watchDownload({ hash, want, pick }: Download) {
    begin({ hash, want, pick }, (request) => streamStatus(request.hash, request.want))
  }

  function choose(file: VideoFile) {
    if (!active.current || file.episode === null) return
    const want = { season: file.season ?? active.current.want.season, episode: file.episode }
    begin({ hash: active.current.hash, want, pick: false }, (request) => streamStatus(request.hash, request.want))
  }

  function confirmRatio() {
    if (active.current) begin(active.current, (request) => requestStreamSpendingRatio(request.hash, request.want))
  }

  function close() {
    window.clearTimeout(timer.current)
    run.current++
    setState({ phase: 'idle' })
  }

  function cancelDownload() {
    const request = active.current
    close()
    if (!request) return
    forgetDownload(request.hash, request.want)
    cancelStream(request.hash).catch(() => undefined)
  }

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return { state, start, watchDownload, choose, confirmRatio, close, cancelDownload }
}
