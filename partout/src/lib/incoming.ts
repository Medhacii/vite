/**
 * Videos shared to PARTOUT from the Android Gallery ("Share → PARTOUT").
 * The native side copies the video to the app cache; here it becomes a File for the editor.
 */
import { Capacitor, registerPlugin } from '@capacitor/core'
import { navigate } from './router'

interface SharedFile { path: string; name: string; mimeType: string; size: number }
interface ShareReceiverPlugin {
  takePending(): Promise<{ file?: SharedFile }>
  addListener(event: 'videoShared', cb: (f: SharedFile) => void): Promise<{ remove: () => void }>
}

const ShareReceiver = registerPlugin<ShareReceiverPlugin>('ShareReceiver')

let incoming: SharedFile | null = null
const listeners = new Set<() => void>()

function receive(f: SharedFile) {
  incoming = f
  listeners.forEach((l) => l())
  navigate('/create')
}

export function initShareReceiver(): void {
  if (Capacitor.getPlatform() !== 'android') return
  ShareReceiver.addListener('videoShared', receive).catch(() => undefined)
  ShareReceiver.takePending()
    .then(({ file }) => file && receive(file))
    .catch(() => undefined)
}

export function hasIncomingVideo(): boolean {
  return incoming !== null
}

export function onIncomingVideo(cb: () => void): () => void {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

/** Consumes the shared video and loads it as a File (streamed from the app's local server). */
export async function takeIncomingVideo(): Promise<File | null> {
  const f = incoming
  incoming = null
  if (!f) return null
  const res = await fetch(Capacitor.convertFileSrc(`file://${f.path}`))
  if (!res.ok) return null
  const blob = await res.blob()
  return new File([blob], f.name, { type: f.mimeType || blob.type || 'video/mp4' })
}
