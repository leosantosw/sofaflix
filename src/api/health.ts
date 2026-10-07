import { request } from './client'

export const serverSplitsByCache = () =>
  request<{ cache?: boolean }>('/api/health').then(
    (health) => health.cache === true,
    () => false,
  )
