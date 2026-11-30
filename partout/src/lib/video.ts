import { orientationOf, type Orientation } from './format'

export interface VideoInfo {
  file: File
  url: string // object URL — streams from disk, the video is never loaded fully into memory
  name: string
  size: number
  type: string
  duration: number
  width: number
  height: number
  orientation: Orientation
}

export const ACCEPTED_VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-matroska', 'video/3gpp']
export const MAX_VIDEO_BYTES = 4 * 1024 * 1024 * 1024 // 4 GB hard client-side guard

export type VideoValidationError = 'type' | 'size' | 'empty'

export function validateVideoFile(file: { type: string; size: number; name: string }): VideoValidationError | null {
  if (file.size === 0) return 'empty'
  if (file.size > MAX_VIDEO_BYTES) return 'size'
  const ext = file.name.toLowerCase().split('.').pop() ?? ''
  const typeOk = ACCEPTED_VIDEO_TYPES.includes(file.type) || (!file.type && ['mp4', 'mov', 'webm', 'mkv', '3gp', 'm4v'].includes(ext))
  return typeOk || file.type.startsWith('video/') ? null : 'type'
}

/** Reads duration and resolution using only the video headers (preload=metadata). */
export function readVideoInfo(file: File): Promise<VideoInfo> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const video = document.createElement('video')
    video.preload = 'metadata'
    video.muted = true
    video.onloadedmetadata = () => {
      const { videoWidth: width, videoHeight: height, duration } = video
      video.removeAttribute('src')
      video.load()
      resolve({ file, url, name: file.name, size: file.size, type: file.type, duration, width, height, orientation: orientationOf(width, height) })
    }
    video.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('unreadable'))
    }
    video.src = url
  })
}

/** Captures a JPEG frame at `time` seconds — used to offer thumbnail options. */
export function captureFrame(src: string, time: number, maxWidth = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.preload = 'auto'
    video.muted = true
    video.playsInline = true
    video.crossOrigin = 'anonymous'
    const cleanup = () => {
      video.removeAttribute('src')
      video.load()
    }
    video.onloadedmetadata = () => {
      video.currentTime = Math.min(Math.max(time, 0), Math.max(video.duration - 0.1, 0))
    }
    video.onseeked = () => {
      const scale = Math.min(1, maxWidth / (video.videoWidth || maxWidth))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(video.videoWidth * scale)
      canvas.height = Math.round(video.videoHeight * scale)
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        cleanup()
        reject(new Error('canvas'))
        return
      }
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const data = canvas.toDataURL('image/jpeg', 0.8)
      cleanup()
      resolve(data)
    }
    video.onerror = () => {
      cleanup()
      reject(new Error('frame'))
    }
    video.src = src
  })
}
