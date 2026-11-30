import { NotImplementedError, type PublishingAdapter } from './types.ts'

/**
 * TikTok Content Posting API (official).
 * - OAuth v2: https://www.tiktok.com/v2/auth/authorize/ (scopes user.info.basic, video.publish, video.upload)
 * - Creator info (required before every Direct Post): POST /v2/post/publish/creator_info/query/
 *   → privacy_level_options, max_video_post_duration_sec, comment/duet/stitch settings. The UI must show them.
 * - Direct Post: POST /v2/post/publish/video/init/ (source PULL_FROM_URL from a verified domain, or FILE_UPLOAD)
 * - Upload to inbox (user finishes in the TikTok app): POST /v2/post/publish/inbox/video/init/
 * - Status: POST /v2/post/publish/status/fetch/ with publish_id.
 *
 * IMPORTANT: until TikTok audits and approves the app, Direct Post content is restricted to
 * private (SELF_ONLY) visibility. TIKTOK_DIRECT_POST_APPROVED must stay false until approval;
 * in that state PARTOUT offers only the permitted fallback (private post or inbox upload) and
 * reports ACTION_REQUIRED where the user must finish in TikTok. Never claim public posting.
 */
export const tiktokAdapter: PublishingAdapter = {
  platform: 'tiktok',
  authorizationUrl: () => { throw new NotImplementedError('tiktok', 'authorizationUrl') },
  exchangeCode: () => Promise.reject(new NotImplementedError('tiktok', 'exchangeCode')),
  refresh: () => Promise.reject(new NotImplementedError('tiktok', 'refresh')),
  revoke: () => Promise.reject(new NotImplementedError('tiktok', 'revoke')),
  publish: () => Promise.reject(new NotImplementedError('tiktok', 'publish')),
  checkStatus: () => Promise.reject(new NotImplementedError('tiktok', 'checkStatus')),
}
