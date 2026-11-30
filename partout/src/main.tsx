import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { I18nProvider } from './i18n'
import { AuthProvider } from './auth/AuthProvider'
import { App } from './App'
import { isNative } from './lib/native'
import { listenToReminderTaps } from './lib/device'
import { initShareReceiver } from './lib/incoming'
import { App as NativeApp } from '@capacitor/app'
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

// Android back button: close the menu, else go to the previous screen, else leave the app in the background.
if (isNative) {
  NativeApp.addListener('backButton', ({ canGoBack }) => {
    if (window.dispatchEvent(new CustomEvent('partout:back', { cancelable: true })) === false) return
    const atHome = ['', '#', '#/', '#/login'].includes(window.location.hash)
    if (canGoBack && !atHome) window.history.back()
    else NativeApp.minimizeApp()
  }).catch(() => undefined)
}

// PWA service worker (web only; the Android app ships its files locally).
if (!isNative && import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => undefined)
  })
}
