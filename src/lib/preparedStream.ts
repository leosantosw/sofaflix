import { requestStream } from '../api/debrid'
import type { StreamStatus, Want } from '../api/types'
import { PREPARED_STREAM_MS } from '../config'

interface Prepared {
  key: string
  at: number
  answer: Promise<StreamStatus | null>
}

let prepared: Prepared | null = null

const keyOf = (hash: string, { season, episode }: Want) => [hash.toLowerCase(), season, episode].join(':')
const isFresh = ({ at }: Prepared) => Date.now() - at < PREPARED_STREAM_MS

export function prepareStream(hash: string, want: Want) {
  const key = keyOf(hash, want)
  if (prepared?.key === key && isFresh(prepared)) return
  prepared = { key, at: Date.now(), answer: requestStream(hash, want).catch(() => null) }
}

export async function openStream(hash: string, want: Want): Promise<StreamStatus> {
  const kept = prepared?.key === keyOf(hash, want) && isFresh(prepared) ? prepared : null
  prepared = null
  const answer = await kept?.answer
  return answer?.status === 'ready' ? answer : requestStream(hash, want)
}
