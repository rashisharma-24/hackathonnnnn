/**
 * Redaction: replaces detected secrets/PII with [REDACTED:<TYPE>] placeholders.
 * Raw values never enter findings or logs.
 */

export interface RedactionMatch {
  type: string
  maskedPreview: string
}

const SECRET_PATTERNS: Array<{ type: string; re: RegExp }> = [
  { type: 'STRIPE_KEY', re: /\b(sk|pk)_(live|test)_[A-Za-z0-9]{16,}/g },
  { type: 'GITHUB_TOKEN', re: /\b(ghp|gho|ghu|ghs)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b/g },
  { type: 'GOOGLE_API_KEY', re: /\bAIza[0-9A-Za-z_-]{20,}\b/g },
  { type: 'AWS_ACCESS_KEY', re: /\bAKIA[0-9A-Z]{16}\b/g },
  { type: 'AWS_SECRET', re: /\b[A-Za-z0-9/+=]{40}\b(?![A-Za-z0-9/+=])/g },
  { type: 'API_KEY_ASSIGNMENT', re: /\b(api[_ -]?key|secret[_ -]?key|access[_ -]?token|client[_ -]?secret)\b\s*[:=]\s*\S+/gi },
  { type: 'PASSWORD', re: /\b(password|passwd|pwd|passphrase)\b\s*[:=]\s*\S+/gi },
  { type: 'SSN', re: /\b\d{3}-\d{2}-\d{4}\b/g },
  { type: 'EMAIL', re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
  { type: 'PHONE', re: /\b\+?\d[\d\s().-]{7,}\d\b/g },
  { type: 'CREDIT_CARD', re: /\b(?:\d[ -]?){13,16}\b/g },
]

function maskPreview(value: string): string {
  if (value.length <= 4) return '****'
  return value.slice(0, 2) + '*'.repeat(Math.min(value.length - 4, 8)) + value.slice(-2)
}

export function redactSecrets(text: string, customTerms: string[] = []): {
  cleaned: string
  matches: RedactionMatch[]
} {
  let cleaned = text
  const matches: RedactionMatch[] = []

  for (const { type, re } of SECRET_PATTERNS) {
    cleaned = cleaned.replace(re, (value) => {
      matches.push({ type, maskedPreview: maskPreview(value) })
      return `[REDACTED:${type}]`
    })
  }

  for (const term of customTerms) {
    if (!term) continue
    const re = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
    cleaned = cleaned.replace(re, (value) => {
      matches.push({ type: 'CUSTOM_TERM', maskedPreview: maskPreview(value) })
      return '[REDACTED:CUSTOM_TERM]'
    })
  }

  return { cleaned, matches }
}

export function hasSecrets(text: string, customTerms: string[] = []): boolean {
  return redactSecrets(text, customTerms).matches.length > 0
}
