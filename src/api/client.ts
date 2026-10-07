import { API_TOKEN, API_URL } from '../config'

export class ApiError extends Error {
  readonly status: number
  readonly code: string | null

  constructor(message: string, status: number, code: string | null = null) {
    super(message)
    this.status = status
    this.code = code
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'DELETE'
  body?: unknown
}

const UNAUTHORIZED = 'O servidor recusou o app: confira o VITE_API_TOKEN no .env e gere o app de novo.'

export async function request<T>(path: string, { method = 'GET', body }: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (API_TOKEN) headers.Authorization = `Bearer ${API_TOKEN}`

  let response: Response
  try {
    response = await fetch(API_URL + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(`Sem conexão com o servidor em ${API_URL}`, 0)
  }

  const data = await response.json().catch(() => null)
  if (response.status === 401) throw new ApiError(UNAUTHORIZED, 401)
  if (!response.ok) throw new ApiError(data?.error ?? `Erro ${response.status}`, response.status, data?.code ?? null)
  return data as T
}

export const cachedParam = (cached?: boolean) => (cached === undefined ? '' : `&cached=${cached}`)

export const errorMessage = (error: unknown, fallback: string) => (error instanceof Error ? error.message : fallback)
