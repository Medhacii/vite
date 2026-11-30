/** Normalise free text into unique hashtags ("#tag"). Supports Unicode letters (Arabic, accents). */
export function parseHashtags(input: string): string[] {
  return input
    .split(/[\s,;،]+/)
    .map(normalizeHashtag)
    .filter((t): t is string => t !== null)
}

export function normalizeHashtag(raw: string): string | null {
  const body = raw.trim().replace(/^#+/, '').replace(/[^\p{L}\p{N}_]/gu, '')
  if (!body) return null
  return `#${body.slice(0, 100)}`
}

export function addHashtags(existing: string[], input: string): string[] {
  const seen = new Set(existing.map((t) => t.toLowerCase()))
  const out = [...existing]
  for (const tag of parseHashtags(input)) {
    const key = tag.toLowerCase()
    if (!seen.has(key)) {
      seen.add(key)
      out.push(tag)
    }
  }
  return out
}
