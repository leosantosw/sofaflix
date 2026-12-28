import { ApiError, request } from './client'
import type { StreamStatus, Want } from './types'

const query = (want: Want) => {
  const params = new URLSearchParams()
  if (want.season !== undefined) params.set('season', String(want.season))
  if (want.episode !== undefined) params.set('episode', String(want.episode))
  const text = params.toString()
  return text ? `?${text}` : ''
}

export const requestStream = (hash: string, want: Want = {}) =>
  request<StreamStatus>('/api/debrid/torrents', { method: 'POST', body: { hash, ...want } })

export const requestStreamSpendingRatio = (hash: string, want: Want = {}) =>
  request<StreamStatus>('/api/debrid/torrents', { method: 'POST', body: { hash, ...want, spendRatio: true } })

export const isTemporary = (error: unknown) => error instanceof ApiError && (error.status === 0 || error.status === 429 || error.status >= 500)

export const wouldSpendRatio = (error: unknown) => error instanceof ApiError && error.code === 'private_not_freeleech'

export const streamStatus = (hash: string, want: Want = {}) =>
  request<StreamStatus>(`/api/debrid/torrents/${hash}${query(want)}`)

export async function freshStreamUrl(hash: string, want: Want = {}) {
  const result = await streamStatus(hash, want)
  if (result.status !== 'ready') throw new Error('o vídeo deixou de estar pronto no TorBox')
  return result.url
}

export const cancelStream = (hash: string) =>
  request<{ removed: boolean }>(`/api/debrid/torrents/${hash}`, { method: 'DELETE' })

const MESSAGES: Record<string, string> = {
  not_configured: 'O debrid está desligado no servidor (Configurações → Debrid).',
  missing_token: 'Falta o token do TorBox no servidor.',
  provider_auth: 'O TorBox recusou o token cadastrado no servidor.',
  provider_rate_limit: 'Limite do TorBox atingido. Tente de novo em instantes.',
  provider_unavailable: 'O TorBox está fora do ar ou lento.',
}

const FAILURES: Record<string, string> = {
  no_video: 'Esse torrent não tem arquivo de vídeo.',
  episode_not_found: 'Esse pacote não tem o episódio escolhido.',
}

export function streamErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Algo deu errado ao preparar o vídeo.'
  return (error.code && MESSAGES[error.code]) || error.message
}

export const failureMessage = (reason?: string) => FAILURES[reason ?? ''] ?? 'O TorBox não conseguiu baixar esse torrent.'
