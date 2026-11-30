import { describe, expect, it } from 'vitest'
import { zonedToUtc } from '../lib/time'
import { composePostText } from '../lib/compose'

describe('timezone conversion', () => {
  it('converts local wall time in a zone to UTC', () => {
    expect(zonedToUtc('2026-12-01T18:30', 'UTC')?.toISOString()).toBe('2026-12-01T18:30:00.000Z')
    expect(zonedToUtc('2026-12-01T18:30', 'Europe/Paris')?.toISOString()).toBe('2026-12-01T17:30:00.000Z')
    expect(zonedToUtc('2026-07-01T18:30', 'Europe/Paris')?.toISOString()).toBe('2026-07-01T16:30:00.000Z')
    expect(zonedToUtc('2026-12-01T09:00', 'America/New_York')?.toISOString()).toBe('2026-12-01T14:00:00.000Z')
    expect(zonedToUtc('bad', 'UTC')).toBeNull()
  })
})

describe('post text', () => {
  it('uses caption + hashtags for reels, description for YouTube, within limits', () => {
    const job = { title: 'T', description: 'Desc', caption: 'Cap' }
    expect(composePostText('tiktok', job, ['#a', '#b'])).toBe('Cap\n\n#a #b')
    expect(composePostText('youtube_video', job, ['#a'])).toBe('Desc\n\n#a')
    expect([...composePostText('instagram_reels', { ...job, caption: 'x'.repeat(3000) }, [])].length).toBe(2200)
  })
})
