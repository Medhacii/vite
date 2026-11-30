import type { PlatformId, PublishingAdapter } from './types.ts'
import { youtubeAdapter } from './youtube.ts'
import { metaFacebookAdapter, metaInstagramAdapter } from './meta.ts'
import { tiktokAdapter } from './tiktok.ts'

/** Each integration is independently configurable: a platform without credentials is simply disabled. */
export const adapters: Record<PlatformId, PublishingAdapter> = {
  facebook: metaFacebookAdapter,
  instagram: metaInstagramAdapter,
  tiktok: tiktokAdapter,
  youtube: youtubeAdapter,
}
