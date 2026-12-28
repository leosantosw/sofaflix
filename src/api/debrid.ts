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
  if (result.status !== 'ready') throw new Error('o vídeo deixou de estar pronto')
  return result.url
}

export const cancelStream = (hash: string) =>
  request<{ removed: boolean }>(`/api/debrid/torrents/${hash}`, { method: 'DELETE' })

const MESSAGES: Record<string, string> = {
  not_configured: 'Os vídeos estão desligados no servidor.',
  missing_token: 'Falta terminar a configuração do servidor.',
  provider_auth: 'Falta terminar a configuração do servidor.',
  provider_rate_limit: 'Muitos pedidos agora. Tente de novo em instantes.',
  not_found: 'Esse download não existe mais.',
  private_torrent_gone: 'Essa versão não existe mais. Escolha outra.',
  private_paused: 'Essa versão está indisponível. Escolha outra.',
  private_download_blocked: 'Essa versão está indisponível. Escolha outra.',
  private_login_failed: 'Essa versão está indisponível. Escolha outra.',
}

const FAILURES: Record<string, string> = {
  no_video: 'Essa versão não tem vídeo. Escolha outra.',
  episode_not_found: 'Essa versão não tem o episódio escolhido.',
}

export function streamErrorMessage(error: unknown): string {
  if (error instanceof ApiError && error.status === 0) return 'Sem conexão com o servidor.'
  const known = error instanceof ApiError && error.code ? MESSAGES[error.code] : null
  return known ?? 'O vídeo não respondeu. Tente de novo em instantes.'
}

export const failureMessage = (reason?: string) => FAILURES[reason ?? ''] ?? 'Não foi possível baixar essa versão. Escolha outra.'
