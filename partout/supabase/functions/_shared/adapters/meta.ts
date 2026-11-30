import { NotImplementedError, type PublishingAdapter } from './types.ts'

/**
 * Meta Graph API — Facebook Pages Reels and Instagram Professional Reels.
 * - OAuth: Facebook Login (https://www.facebook.com/v{N}/dialog/oauth); Page access tokens via /me/accounts.
 * - Facebook Reels: POST /{page-id}/video_reels upload_phase=start → upload to rupload.facebook.com
 *   (file_url supported) → upload_phase=finish with video_state=PUBLISHED or SCHEDULED + scheduled_publish_time.
 * - Instagram Reels: POST /{ig-user-id}/media media_type=REELS video_url=… caption=… (cover_url / thumb_offset)
 *   → poll container status_code until FINISHED → POST /{ig-user-id}/media_publish creation_id=…
 * - Permissions require Meta App Review before use by the public (pages_manage_posts,
 *   pages_read_engagement, instagram_basic, instagram_content_publish, business_management as needed).
 * - Instagram has no native scheduling via API: PARTOUT's scheduler publishes at the chosen time.
 */
export const metaFacebookAdapter: PublishingAdapter = {
  platform: 'facebook',
  authorizationUrl: () => { throw new NotImplementedError('facebook', 'authorizationUrl') },
  exchangeCode: () => Promise.reject(new NotImplementedError('facebook', 'exchangeCode')),
  refresh: () => Promise.reject(new NotImplementedError('facebook', 'refresh')),
  revoke: () => Promise.reject(new NotImplementedError('facebook', 'revoke')),
  publish: () => Promise.reject(new NotImplementedError('facebook', 'publish')),
  checkStatus: () => Promise.reject(new NotImplementedError('facebook', 'checkStatus')),
}

export const metaInstagramAdapter: PublishingAdapter = {
  platform: 'instagram',
  authorizationUrl: () => { throw new NotImplementedError('instagram', 'authorizationUrl') },
  exchangeCode: () => Promise.reject(new NotImplementedError('instagram', 'exchangeCode')),
  refresh: () => Promise.reject(new NotImplementedError('instagram', 'refresh')),
  revoke: () => Promise.reject(new NotImplementedError('instagram', 'revoke')),
  publish: () => Promise.reject(new NotImplementedError('instagram', 'publish')),
  checkStatus: () => Promise.reject(new NotImplementedError('instagram', 'checkStatus')),
}
