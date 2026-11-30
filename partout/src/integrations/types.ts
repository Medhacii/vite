export type PlatformId = 'facebook' | 'instagram' | 'tiktok' | 'youtube'

/** A concrete publishing destination. One job is created per destination. */
export type DestinationId = 'facebook_reels' | 'instagram_reels' | 'tiktok' | 'youtube_shorts' | 'youtube_video'

export type PublishMode = 'vertical' | 'long_form'

export type PublicationStatus =
  | 'DRAFT'
  | 'UPLOADING'
  | 'SCHEDULED'
  | 'PUBLISHING'
  | 'PUBLISHED'
  | 'ACTION_REQUIRED'
  | 'FAILED'
  | 'EXPIRED_AUTHORIZATION'

export type ConnectionStatus = 'connected' | 'expiring' | 'expired' | 'revoked' | 'not_connected'

export interface DestinationRules {
  id: DestinationId
  platform: PlatformId
  mode: PublishMode
  /** Duration limits as documented by the platform at time of writing. Verify before launch. */
  minSeconds?: number
  maxSeconds?: number
  /** For TikTok the real limit comes from creator_info.max_video_post_duration_sec. */
  dynamicMaxFromCreator?: boolean
  requiresVertical?: boolean
  maxTitle?: number
  maxDescription?: number
  maxCaption?: number
  supportsCustomThumbnail: boolean
  supportsScheduling: 'native' | 'partout'
  /** Requirement or approval that blocks fully automatic public posting. */
  approvalNote?: 'tiktok_audit' | 'youtube_audit' | 'meta_review'
}

export interface DestinationDraft {
  enabled: boolean
  /** Per-destination overrides; empty means "use the shared value". */
  title: string
  description: string
  caption: string
  scheduleAt: string // local datetime-local value, '' = use shared schedule
}
