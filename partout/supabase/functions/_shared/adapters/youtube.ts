import { NotImplementedError, type PublishingAdapter } from './types.ts'

/**
 * YouTube Data API v3 + Google OAuth 2.0.
 * - OAuth: https://accounts.google.com/o/oauth2/v2/auth  (scope youtube.upload, access_type=offline)
 * - Upload: POST https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status
 *   status.privacyStatus / status.publishAt (publishAt requires privacyStatus=private)
 * - Thumbnail: POST https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=…
 * - Quota: videos.insert costs a large share of the default 10,000 units/day — monitor usage.
 * - Unverified (un-audited) API projects: uploads are forced to private by YouTube.
 * - Shorts: there is no separate Shorts API; YouTube classifies vertical/square videos ≤ 3 min as Shorts.
 */
export const youtubeAdapter: PublishingAdapter = {
  platform: 'youtube',
  authorizationUrl: () => { throw new NotImplementedError('youtube', 'authorizationUrl') },
  exchangeCode: () => Promise.reject(new NotImplementedError('youtube', 'exchangeCode')),
  refresh: () => Promise.reject(new NotImplementedError('youtube', 'refresh')),
  revoke: () => Promise.reject(new NotImplementedError('youtube', 'revoke')),
  publish: () => Promise.reject(new NotImplementedError('youtube', 'publish')),
  checkStatus: () => Promise.reject(new NotImplementedError('youtube', 'checkStatus')),
}
