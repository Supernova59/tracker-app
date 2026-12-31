import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/wdth.css'
import './index.css'
import App from './App.jsx'
import { listenBackButton, onLeave } from './lib/native'
import { useStore } from './store'

useStore.getState().load()
listenBackButton()
onLeave(() => useStore.getState().autoBackup())
// Demande au système de ne pas effacer les données si le stockage se remplit.
navigator.storage?.persist?.().catch(() => {})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
