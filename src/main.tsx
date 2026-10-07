import { init } from '@noriginmedia/norigin-spatial-navigation'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { KEY_THROTTLE_MS } from './config'
import './index.css'
import { listenForBack } from './navigation/back'

init({ debug: false, visualDebug: false, throttle: KEY_THROTTLE_MS, throttleKeypresses: true })
listenForBack()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
