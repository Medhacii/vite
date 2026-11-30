import { describe, expect, it } from 'vitest'
import { addHashtags, normalizeHashtag, parseHashtags } from '../lib/hashtags'
import { formatBytes, formatDuration, orientationOf } from '../lib/format'
import { validateVideoFile } from '../lib/video'
import { freePeriodEnd, inFreePeriod } from '../config/flags'
import { validDonationUrl } from '../config/env'
import { DESTINATIONS, LONG_FORM_DESTINATIONS, VERTICAL_DESTINATIONS, checkDestination } from '../integrations/platforms'
import { dictionaries, interpolate } from '../i18n'
import { en } from '../i18n/en'
import { monthMatrix } from '../pages/Calendar'

describe('hashtags', () => {
  it('normalises, keeps unicode, dedupes case-insensitively', () => {
    expect(normalizeHashtag('##Hello!')).toBe('#Hello')
    expect(normalizeHashtag('  ')).toBeNull()
    expect(parseHashtags('travel, #Été ،مغرب')).toEqual(['#travel', '#Été', '#مغرب'])
    expect(addHashtags(['#Travel'], 'travel food')).toEqual(['#Travel', '#food'])
  })
})

describe('format', () => {
  it('formats sizes and durations', () => {
    expect(formatBytes(0)).toBe('0 B')
    expect(formatBytes(5 * 1024 * 1024)).toBe('5 MB')
    expect(formatDuration(65)).toBe('1:05')
    expect(formatDuration(3725)).toBe('1:02:05')
  })
  it('detects orientation', () => {
    expect(orientationOf(1080, 1920)).toBe('vertical')
    expect(orientationOf(1920, 1080)).toBe('horizontal')
    expect(orientationOf(1080, 1080)).toBe('square')
  })
})

describe('video validation', () => {
  it('rejects non-videos, empty and oversize files', () => {
    expect(validateVideoFile({ name: 'a.mp4', type: 'video/mp4', size: 10 })).toBeNull()
    expect(validateVideoFile({ name: 'a.mov', type: '', size: 10 })).toBeNull()
    expect(validateVideoFile({ name: 'a.pdf', type: 'application/pdf', size: 10 })).toBe('type')
    expect(validateVideoFile({ name: 'a.mp4', type: 'video/mp4', size: 0 })).toBe('empty')
    expect(validateVideoFile({ name: 'a.mp4', type: 'video/mp4', size: 5 * 1024 ** 3 })).toBe('size')
  })
})

describe('free period & flags', () => {
  it('is free before launch and for 24 months after', () => {
    expect(inFreePeriod('')).toBe(true)
    expect(freePeriodEnd('2027-01-15')?.toISOString().slice(0, 10)).toBe('2029-01-15')
    expect(inFreePeriod('2027-01-15', new Date('2028-12-31'))).toBe(true)
    expect(inFreePeriod('2027-01-15', new Date('2029-01-16'))).toBe(false)
  })
})

describe('donation url', () => {
  it('only accepts https PayPal URLs', () => {
    expect(validDonationUrl('')).toBeNull()
    expect(validDonationUrl('https://paypal.me/someone')).toBe('https://paypal.me/someone')
    expect(validDonationUrl('https://www.paypal.com/donate/?hosted_button_id=X')).not.toBeNull()
    expect(validDonationUrl('http://paypal.me/x')).toBeNull()
    expect(validDonationUrl('https://paypal.me.evil.com/x')).toBeNull()
    expect(validDonationUrl('javascript:alert(1)')).toBeNull()
  })
})

describe('destinations', () => {
  it('never mixes long-form with vertical platforms', () => {
    expect(LONG_FORM_DESTINATIONS).toEqual(['youtube_video'])
    for (const id of LONG_FORM_DESTINATIONS) expect(DESTINATIONS[id].platform).toBe('youtube')
    for (const id of VERTICAL_DESTINATIONS) expect(DESTINATIONS[id].mode).toBe('vertical')
  })
  it('reports rule issues', () => {
    const text = { title: 'x'.repeat(101), description: '', caption: '' }
    const issues = checkDestination(DESTINATIONS.youtube_shorts, { duration: 200, orientation: 'horizontal' }, text)
    expect(issues.map((i) => i.kind)).toEqual(['too_long', 'not_vertical', 'text_too_long'])
    expect(checkDestination(DESTINATIONS.facebook_reels, { duration: 30, orientation: 'vertical' }, { title: '', description: '', caption: '' })).toEqual([])
  })
})

describe('i18n', () => {
  it('every language has every key, non-empty', () => {
    const keys = Object.keys(en)
    for (const [lang, dict] of Object.entries(dictionaries)) {
      for (const k of keys) expect((dict as Record<string, string>)[k], `${lang}:${k}`).toBeTruthy()
      // placeholders must be preserved in translations
      for (const k of keys) {
        const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join()
        expect(ph((dict as Record<string, string>)[k]), `${lang}:${k}`).toBe(ph(en[k as keyof typeof en]))
      }
    }
  })
  it('interpolates', () => {
    expect(interpolate('{n} jobs', { n: 4 })).toBe('4 jobs')
  })
})

describe('calendar', () => {
  it('builds full weeks', () => {
    const cells = monthMatrix(2026, 1, 1) // Feb 2026, Monday start
    expect(cells.length % 7).toBe(0)
    expect(cells.filter(Boolean)).toHaveLength(28)
    expect(cells[6]?.getDate()).toBe(1) // 1 Feb 2026 is a Sunday
  })
})
