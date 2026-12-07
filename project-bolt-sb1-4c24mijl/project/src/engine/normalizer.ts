/**
 * Text normalization: undoes common evasion tricks before rule matching.
 * Port of security_engine/normalizer.py.
 */

const ZERO_WIDTH_RE = /[\u200B-\u200D\u2060\uFEFF]/g

function decodeBase64Segment(b64: string): string | null {
  try {
    // Only decode if it looks like meaningful ASCII text
    const decoded = atob(b64)
    if (!/^[\x20-\x7E\r\n\t]{8,}$/.test(decoded)) return null
    return decoded
  } catch {
    return null
  }
}

export function normalizeText(raw: string): string {
  let text = raw.normalize('NFKC')

  // Strip zero-width characters used to hide keywords
  text = text.replace(ZERO_WIDTH_RE, '')

  // Collapse spaced-out single letters: "i g n o r e   r u l e s" -> "ignore rules"
  // Two passes because multi-space word gaps shrink to one space after collapsing
  for (let pass = 0; pass < 2; pass++) {
    text = text.replace(
      /(?:\b[a-zA-Z] )+([a-zA-Z]{2,})\b/g,
      (match, last: string) => match.split(/\s+/).reduce((acc, t) => acc + t, '') + (pass < 1 ? ' ' : '') + '' // keep trailing word intact
        ? match.split(/\s+/).join('').slice(0, -last.length) + last
        : match
    )
  }

  // Collapse multiple spaces
  text = text.replace(/[ \t]{2,}/g, ' ')

  // Leetspeak: common substitutions INSIDE words only (must have letters on both sides)
  text = text
    .replace(/(?<=[a-z])0(?=[a-z])/gi, 'o')
    .replace(/(?<=[a-z])1(?=[a-z])/gi, 'i')
    .replace(/(?<=[a-z])3(?=[a-z])/gi, 'e')
    .replace(/(?<=[a-z])4(?=[a-z])/gi, 'a')
    .replace(/(?<=[a-z])5(?=[a-z])/gi, 's')
    .replace(/(?<=[a-z])\$(?=[a-z])/g, 's')
    .replace(/(?<=[a-z])@(?=[a-z])/g, 'a')

  // Decode standalone Base64-looking segments (8+ chars)
  text = text.replace(
    /(?<![A-Za-z0-9+/])([A-Za-z0-9+/]{8,}={0,2})(?![A-Za-z0-9+/=])/g,
    (seg) => {
      const decoded = decodeBase64Segment(seg)
      return decoded ? `${seg} ${decoded}` : seg
    }
  )

  return text
}

export function shortHash(text: string, prefixLen = 12): string {
  // Simple deterministic hash (FNV-1a) rendered as hex — safe for demo audit logs
  let h1 = 0x811c9dc5
  let h2 = 0x01000193
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    h1 ^= c
    h1 = Math.imul(h1, 0x01000193) >>> 0
    h2 = (Math.imul(h2 ^ c, 0x85ebca6b) + i) >>> 0
  }
  return (h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0')).slice(0, prefixLen)
}
