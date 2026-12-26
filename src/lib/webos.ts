interface ServiceBridge {
  onservicecallback: ((message: string) => void) | null
  call: (uri: string, payload: string) => void
  cancel?: () => void
}

declare global {
  interface Window {
    PalmServiceBridge?: new () => ServiceBridge
  }
}

const CALL_TIMEOUT_MS = 5000

export const isWebOS = () => typeof window.PalmServiceBridge === 'function'

export function lunaCall(uri: string, params: object = {}, timeoutMs = CALL_TIMEOUT_MS): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const Bridge = window.PalmServiceBridge
    if (!Bridge) return reject(new Error('fora da TV não há serviços do webOS'))

    const bridge = new Bridge()
    const timer = window.setTimeout(() => {
      bridge.onservicecallback = null
      bridge.cancel?.()
      reject(new Error('o serviço da TV não respondeu'))
    }, timeoutMs)

    bridge.onservicecallback = (message) => {
      window.clearTimeout(timer)
      bridge.onservicecallback = null
      const response = JSON.parse(message) as Record<string, unknown>
      if (response.returnValue === false) reject(new Error(String(response.errorText ?? 'o webOS recusou o pedido')))
      else resolve(response)
    }
    bridge.call(uri, JSON.stringify(params))
  })
}

export function lunaSubscribe(uri: string, params: object, onMessage: (message: Record<string, unknown>) => void) {
  const Bridge = window.PalmServiceBridge
  if (!Bridge) return () => undefined

  const bridge = new Bridge()
  bridge.onservicecallback = (message) => onMessage(JSON.parse(message) as Record<string, unknown>)
  bridge.call(uri, JSON.stringify({ ...params, subscribe: true }))
  return () => {
    bridge.onservicecallback = null
    bridge.cancel?.()
  }
}
