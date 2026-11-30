import type { DestinationId, DestinationRules, PlatformId, PublicationStatus } from './types'

/**
 * Destination rules used by the editor for validation hints.
 * Sources (verify before public launch — platforms change these):
 *  - YouTube Data API v3 videos.insert; Shorts = vertical/square ≤ 3 min (classified by YouTube, no separate API).
 *  - Instagram Graph API media_type=REELS (3 s – 15 min).
 *  - Facebook Graph API video_reels (3 – 90 s).
 *  - TikTok Content Posting API; max duration per creator via /v2/post/publish/creator_info/query/.
 */
export const DESTINATIONS: Record<DestinationId, DestinationRules> = {
  facebook_reels: {
    id: 'facebook_reels', platform: 'facebook', mode: 'vertical',
    minSeconds: 3, maxSeconds: 90, requiresVertical: true, maxDescription: 2200,
    supportsCustomThumbnail: true, supportsScheduling: 'native', approvalNote: 'meta_review',
  },
  instagram_reels: {
    id: 'instagram_reels', platform: 'instagram', mode: 'vertical',
    minSeconds: 3, maxSeconds: 15 * 60, requiresVertical: true, maxCaption: 2200,
    supportsCustomThumbnail: true, supportsScheduling: 'partout', approvalNote: 'meta_review',
  },
  tiktok: {
    id: 'tiktok', platform: 'tiktok', mode: 'vertical',
    minSeconds: 3, dynamicMaxFromCreator: true, maxCaption: 2200,
    supportsCustomThumbnail: false, supportsScheduling: 'partout', approvalNote: 'tiktok_audit',
  },
  youtube_shorts: {
    id: 'youtube_shorts', platform: 'youtube', mode: 'vertical',
    maxSeconds: 180, requiresVertical: true, maxTitle: 100, maxDescription: 5000,
    supportsCustomThumbnail: false, supportsScheduling: 'native', approvalNote: 'youtube_audit',
  },
  youtube_video: {
    id: 'youtube_video', platform: 'youtube', mode: 'long_form',
    maxTitle: 100, maxDescription: 5000,
    supportsCustomThumbnail: true, supportsScheduling: 'native', approvalNote: 'youtube_audit',
  },
}

export const VERTICAL_DESTINATIONS: DestinationId[] = ['facebook_reels', 'instagram_reels', 'tiktok', 'youtube_shorts']
/** Long-form mode is YouTube only — never sent to TikTok, Instagram or Facebook. */
export const LONG_FORM_DESTINATIONS: DestinationId[] = ['youtube_video']

export const PLATFORM_ORDER: PlatformId[] = ['facebook', 'instagram', 'tiktok', 'youtube']

export const ALL_STATUSES: PublicationStatus[] = [
  'DRAFT', 'UPLOADING', 'SCHEDULED', 'PUBLISHING', 'PUBLISHED', 'ACTION_REQUIRED', 'FAILED', 'EXPIRED_AUTHORIZATION',
]

export type RuleIssue =
  | { kind: 'too_short'; min: number }
  | { kind: 'too_long'; max: number }
  | { kind: 'not_vertical' }
  | { kind: 'text_too_long'; field: 'title' | 'description' | 'caption'; max: number; length: number }

export function checkDestination(
  rules: DestinationRules,
  video: { duration: number; orientation: string } | null,
  text: { title: string; description: string; caption: string },
): RuleIssue[] {
  const issues: RuleIssue[] = []
  if (video) {
    if (rules.minSeconds && video.duration < rules.minSeconds) issues.push({ kind: 'too_short', min: rules.minSeconds })
    if (rules.maxSeconds && video.duration > rules.maxSeconds) issues.push({ kind: 'too_long', max: rules.maxSeconds })
    if (rules.requiresVertical && video.orientation === 'horizontal') issues.push({ kind: 'not_vertical' })
  }
  const lengths: Array<['title' | 'description' | 'caption', number | undefined]> = [
    ['title', rules.maxTitle], ['description', rules.maxDescription], ['caption', rules.maxCaption],
  ]
  for (const [field, max] of lengths) {
    const length = [...text[field]].length
    if (max && length > max) issues.push({ kind: 'text_too_long', field, max, length })
  }
  return issues
}
