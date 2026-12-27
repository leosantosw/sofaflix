import { init } from '@noriginmedia/norigin-spatial-navigation'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { KEY_THROTTLE_MS } from './config'
import './index.css'
import { registerServiceWorker } from './lib/pwa'
import { listenForBack } from './navigation/back'
import { layoutAdapter } from './navigation/layoutAdapter'
import { listenForInputMode } from './navigation/inputMode'

init({ debug: false, visualDebug: false, throttle: KEY_THROTTLE_MS, throttleKeypresses: true, layoutAdapter })
listenForBack()
listenForInputMode()
registerServiceWorker()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
