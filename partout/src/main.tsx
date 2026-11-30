import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { I18nProvider } from './i18n'
import { AuthProvider } from './auth/AuthProvider'
import { App } from './App'
import { isNative } from './lib/native'
import { listenToReminderTaps } from './lib/device'
import { initShareReceiver } from './lib/incoming'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </I18nProvider>
  </StrictMode>,
)

listenToReminderTaps()
initShareReceiver()

// PWA service worker (web only; the Android app ships its files locally).
if (!isNative && import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined)
  })
}
