import { Capacitor } from '@capacitor/core'

export const isNative = Capacitor.isNativePlatform()

/** Opens an external URL in the system browser (Android) or a new tab (web). */
export function openExternal(url: string): void {
  window.open(url, '_blank', 'noopener,noreferrer')
}

/** Uses the Web Share API (supported by Android WebView/Chrome); returns false when unavailable. */
export async function share(data: { title?: string; text?: string; url?: string }): Promise<boolean> {
  if (!navigator.share) return false
  try {
    await navigator.share(data)
    return true
  } catch {
    return false
  }
}
