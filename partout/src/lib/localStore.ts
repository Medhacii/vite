/**
 * Personal mode storage: everything stays on this device (localStorage).
 * Holds the user's own publications and preferences — never sample or fake data.
 * The video file itself is not copied (too heavy): it is kept in memory for the
 * session and the user re-selects it if the app was closed.
 */
import type { DestinationId, PublicationStatus, PublishMode } from '../integrations/types'

export interface LocalJob {
  destination: DestinationId
  status: PublicationStatus
  /** ISO instant; undefined = publish now */
  scheduledAt?: string
  title: string
  description: string
  caption: string
  /** Set when the user confirms they posted it in the platform app. */
  postedAt?: string
  notificationId?: number
}

export interface LocalPublication {
  id: string
  createdAt: string
  mode: PublishMode
  timezone: string
  hashtags: string[]
  ytTags: string[]
  privacy: 'public' | 'unlisted' | 'private'
  video: { name: string; size: number; duration: number; width: number; height: number }
  jobs: LocalJob[]
}

const KEY = 'partout.publications.v1'
const GROUPS_KEY = 'partout.hashtagGroups.v1'
type Listener = () => void
const listeners = new Set<Listener>()

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage full or unavailable */
  }
  listeners.forEach((l) => l())
}

export function subscribe(l: Listener): () => void {
  listeners.add(l)
  return () => listeners.delete(l)
}

/** Scheduled jobs whose time has passed become ACTION_REQUIRED (manual posting). */
function refresh(list: LocalPublication[], now = Date.now()): LocalPublication[] {
  return list.map((p) => ({
    ...p,
    jobs: p.jobs.map((j) =>
      j.status === 'SCHEDULED' && j.scheduledAt && Date.parse(j.scheduledAt) <= now ? { ...j, status: 'ACTION_REQUIRED' as const } : j,
    ),
  }))
}

export function listPublications(): LocalPublication[] {
  return refresh(read<LocalPublication[]>(KEY, [])).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getPublication(id: string): LocalPublication | undefined {
  return listPublications().find((p) => p.id === id)
}

export function savePublication(pub: LocalPublication): void {
  const list = read<LocalPublication[]>(KEY, []).filter((p) => p.id !== pub.id)
  write(KEY, [pub, ...list])
}

export function updateJob(pubId: string, destination: DestinationId, patch: Partial<LocalJob>): void {
  const list = read<LocalPublication[]>(KEY, []).map((p) =>
    p.id !== pubId ? p : { ...p, jobs: p.jobs.map((j) => (j.destination === destination ? { ...j, ...patch } : j)) },
  )
  write(KEY, list)
}

export function deletePublication(id: string): void {
  write(KEY, read<LocalPublication[]>(KEY, []).filter((p) => p.id !== id))
}

export interface JobRef { pub: LocalPublication; job: LocalJob }

export function allJobs(list = listPublications()): JobRef[] {
  return list.flatMap((pub) => pub.jobs.map((job) => ({ pub, job })))
}

export function statusCounts(list = listPublications()): Record<PublicationStatus, number> {
  const counts = { DRAFT: 0, UPLOADING: 0, SCHEDULED: 0, PUBLISHING: 0, PUBLISHED: 0, ACTION_REQUIRED: 0, FAILED: 0, EXPIRED_AUTHORIZATION: 0 }
  for (const { job } of allJobs(list)) counts[job.status]++
  return counts
}

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

/* ---------- Hashtag groups ---------- */
export interface HashtagGroup { name: string; tags: string[] }

export function listGroups(): HashtagGroup[] {
  return read<HashtagGroup[]>(GROUPS_KEY, [])
}

export function saveGroup(group: HashtagGroup): void {
  const name = group.name.trim().slice(0, 40)
  if (!name || group.tags.length === 0) return
  write(GROUPS_KEY, [{ name, tags: group.tags }, ...listGroups().filter((g) => g.name !== name)].slice(0, 30))
}

export function deleteGroup(name: string): void {
  write(GROUPS_KEY, listGroups().filter((g) => g.name !== name))
}

/* ---------- Export / delete (GDPR on-device) ---------- */
export function exportLocalData(): string {
  return JSON.stringify({ exportedAt: new Date().toISOString(), publications: read(KEY, []), hashtagGroups: listGroups() }, null, 2)
}

export function clearLocalData(): void {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(GROUPS_KEY)
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l())
}

/** In-memory video files for this session (never persisted). */
export const sessionVideos = new Map<string, File>()
