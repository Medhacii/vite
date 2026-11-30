/**
 * Server-side publishing adapter contract (Supabase Edge Functions, Deno).
 * These run ONLY on the server: client secrets and tokens never reach the app.
 *
 * Phase 1 status: contracts + documented endpoints only. Every adapter throws
 * NotImplementedError until it is implemented and tested against the real API
 * (phase 5). Nothing here simulates a successful publication.
 */
export type PlatformId = 'facebook' | 'instagram' | 'tiktok' | 'youtube'

export type JobResult =
  | { status: 'PUBLISHED'; platformPostId: string; url?: string }
  | { status: 'PUBLISHING'; platformJobId: string } // accepted, poll later
  | { status: 'ACTION_REQUIRED'; reason: string; actionUrl?: string }
  | { status: 'EXPIRED_AUTHORIZATION' }
  | { status: 'FAILED'; retryable: boolean; code: string; message: string }

export interface TokenSet {
  accessToken: string
  refreshToken?: string
  expiresAt?: string // ISO
  scopes: string[]
}

export interface PublishInput {
  /** Short-lived signed URL of the private video in storage. */
  videoUrl: string
  videoBytes: number
  title?: string
  description?: string
  caption?: string
  hashtags: string[]
  thumbnailUrl?: string
  privacy?: 'public' | 'unlisted' | 'private'
  /** ISO time for platforms with native scheduling; otherwise PARTOUT's scheduler fires on time. */
  publishAt?: string
  /** Idempotency key: one job id → at most one publication. */
  jobId: string
}

export interface PublishingAdapter {
  platform: PlatformId
  /** Official OAuth authorization URL (PKCE / state handled by the caller). */
  authorizationUrl(state: string, redirectUri: string, codeChallenge?: string): string
  exchangeCode(code: string, redirectUri: string, codeVerifier?: string): Promise<TokenSet>
  refresh(tokens: TokenSet): Promise<TokenSet>
  revoke(tokens: TokenSet): Promise<void>
  publish(tokens: TokenSet, accountId: string, input: PublishInput): Promise<JobResult>
  /** Poll asynchronous uploads (TikTok publish_id, Meta container, YouTube processing). */
  checkStatus(tokens: TokenSet, platformJobId: string): Promise<JobResult>
}

export class NotImplementedError extends Error {
  constructor(platform: PlatformId, step: string) {
    super(`${platform}.${step} is not implemented yet (phase 5)`)
  }
}
