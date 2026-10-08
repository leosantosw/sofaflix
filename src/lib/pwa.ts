import { isWebOS } from './webos'

export function registerServiceWorker() {
  if (isWebOS() || !('serviceWorker' in navigator) || !window.isSecureContext) return
  navigator.serviceWorker.register('./sw.js').catch((error: unknown) => console.warn('Não foi possível ativar a instalação do app:', error))
}
