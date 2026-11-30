import { DESTINATIONS } from '../integrations/platforms'
import type { DestinationId } from '../integrations/types'

/** Final text to paste into a platform, respecting its character limit. */
export function composePostText(dest: DestinationId, job: { title: string; description: string; caption: string }, hashtags: string[]): string {
  const rules = DESTINATIONS[dest]
  const tags = hashtags.join(' ')
  let text: string
  if (rules.platform === 'youtube') {
    text = [job.description, tags].filter(Boolean).join('\n\n')
    return clip(text, rules.maxDescription ?? 5000)
  }
  text = [job.caption || job.description, tags].filter(Boolean).join('\n\n')
  return clip(text, rules.maxCaption ?? rules.maxDescription ?? 2200)
}

function clip(text: string, max: number): string {
  const chars = [...text]
  return chars.length <= max ? text : chars.slice(0, max - 1).join('') + '…'
}

/** Official web entry points; on Android these links open the installed app when present. */
export const PLATFORM_OPEN_URL: Record<string, string> = {
  facebook: 'https://www.facebook.com/',
  instagram: 'https://www.instagram.com/',
  tiktok: 'https://www.tiktok.com/upload',
  youtube: 'https://studio.youtube.com/',
}
