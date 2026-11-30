/**
 * Device features for personal mode: reminders, sharing a video to another app, clipboard.
 * Uses Capacitor plugins inside the Android app and web APIs in the browser/PWA.
 */
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Share } from '@capacitor/share'
import { Directory, Filesystem } from '@capacitor/filesystem'
import { navigate } from './router'

const native = Capacitor.isNativePlatform()

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

/* ---------- Reminders ---------- */
export const remindersSupported = native

export async function ensureNotificationPermission(): Promise<boolean> {
  if (!native) return false
  const current = await LocalNotifications.checkPermissions()
  if (current.display === 'granted') return true
  const asked = await LocalNotifications.requestPermissions()
  return asked.display === 'granted'
}

export async function scheduleReminder(opts: { id: number; at: Date; title: string; body: string; pubId: string }): Promise<boolean> {
  if (!native || opts.at.getTime() <= Date.now()) return false
  if (!(await ensureNotificationPermission())) return false
  await LocalNotifications.schedule({
    notifications: [{ id: opts.id, title: opts.title, body: opts.body, schedule: { at: opts.at, allowWhileIdle: true }, extra: { pubId: opts.pubId } }],
  })
  return true
}

export async function cancelReminders(ids: number[]): Promise<void> {
  if (!native || ids.length === 0) return
  await LocalNotifications.cancel({ notifications: ids.map((id) => ({ id })) }).catch(() => undefined)
}

export function listenToReminderTaps(): void {
  if (!native) return
  LocalNotifications.addListener('localNotificationActionPerformed', (e) => {
    const pubId = (e.notification.extra as { pubId?: string } | undefined)?.pubId
    if (pubId) navigate(`/post/${pubId}`)
  }).catch(() => undefined)
}

/** Positive 31-bit id for Android notifications. */
export function notificationId(): number {
  return Math.floor(Math.random() * 2_000_000_000) + 1
}

/* ---------- Share video to another app ---------- */
const CHUNK = 3 * 1024 * 1024 // 3 MB per write keeps memory low on modest phones

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export type ShareResult = 'shared' | 'cancelled' | 'unsupported' | 'error'

export async function shareVideo(file: File, text: string, onProgress?: (p: number) => void): Promise<ShareResult> {
  try {
    if (native) {
      // Copy the video in small chunks into the app cache, then open Android's share sheet.
      const path = `share/${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`
      await Filesystem.writeFile({ path, data: '', directory: Directory.Cache, recursive: true })
      for (let offset = 0; offset < file.size; offset += CHUNK) {
        const data = await blobToBase64(file.slice(offset, offset + CHUNK))
        await Filesystem.appendFile({ path, data, directory: Directory.Cache })
        onProgress?.(Math.min(1, (offset + CHUNK) / file.size))
      }
      const { uri } = await Filesystem.getUri({ path, directory: Directory.Cache })
      try {
        await Share.share({ files: [uri], text, dialogTitle: 'PARTOUT' })
        return 'shared'
      } finally {
        // Give the receiving app time to read the file before cleaning the cache.
        window.setTimeout(() => Filesystem.deleteFile({ path, directory: Directory.Cache }).catch(() => undefined), 10 * 60_000)
      }
    }
    const data = { files: [file], text }
    if (navigator.canShare?.(data)) {
      await navigator.share(data)
      return 'shared'
    }
    return 'unsupported'
  } catch (e) {
    const msg = String((e as Error)?.message ?? e).toLowerCase()
    return msg.includes('cancel') || msg.includes('abort') ? 'cancelled' : 'error'
  }
}
