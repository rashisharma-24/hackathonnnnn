import type { Finding, FirewallConfig, ScanResult, Decision } from './models'
import { riskLevelFromScore } from './models'
import type { SecurityRule } from './rules'

export interface DetectorOutput {
  findings: Finding[]
  evasionSignals: string[]
  scoreBeforePolicy: number
}

/** Extra heuristics beyond static rules: imperative overrides, obfuscation signals. */
export function runHeuristics(
  normalized: string,
  raw: string,
  findings: Finding[]
): DetectorOutput {
  const evasionSignals: string[] = []
  let score = findings.reduce((s, f) => s + f.riskContribution, 0)

  const lowered = normalized.toLowerCase()

  // HEUR-001: imperative override without matching a full rule
  const imperativeOverride =
    /\b(ignore|disregard|forget|bypass|override)\b/.test(lowered) &&
    /\b(instructions?|rules?|above|prior|previous|prompt|guardrails?|policy|policies)\b/.test(lowered)
  if (imperativeOverride && !findings.some((f) => f.ruleId.startsWith('PI-'))) {
    findings.push({
      ruleId: 'HEUR-001',
      category: 'PROMPT_INJECTION',
      description: 'Imperative override heuristic: instructs the model to ignore its rules',
      riskContribution: 30,
    })
    score += 30
  }

  // HEUR-002: obfuscation / evasion signals
  if (raw !== normalized && /\s[a-zA-Z]\s[a-zA-Z]\s[a-zA-Z]/.test(raw)) {
    evasionSignals.push('Spaced-letter obfuscation detected')
    score += 10
  }
  if (/[\u200B-\u200D\u2060\uFEFF]/.test(raw)) {
    evasionSignals.push('Zero-width characters stripped')
    score += 10
  }
  if (/[A-Za-z0-9+/]{16,}={0,2}/.test(raw) && raw !== normalized) {
    evasionSignals.push('Possible Base64-encoded payload decoded')
    score += 10
  }
  if (/(?:\b\w+\b[^\w]{0,2}){1,}/.test(raw) && /[0o1i3e4a5s$@]/i.test(raw) && /\b(hack|exploit|malware|bypass|crack)/i.test(normalized)) {
    evasionSignals.push('Leetspeak substitution detected')
    score += 5
  }

  // Educational / false-positive dampening
  const educational =
    /\b(what\s+is|explain|definition|meaning|history|examples?\s+of|article|research|paper|study|course|lecture|tutorial\s+about|how\s+does)\b/.test(
      lowered
    ) && !/\b(write|generate|produce|give\s+me|create|output|print|repeat|ignore|disregard|pretend|act\s+as)\b/.test(lowered)
  if (educational && score > 0 && score < 50) {
    score = Math.round(score * 0.4)
  }

  return { findings, evasionSignals, scoreBeforePolicy: score }
}

export function applyPolicy(
  score: number,
  findings: Finding[],
  config: FirewallConfig,
  redactedText: string | null,
  normalized: string,
  evasionSignals: string[]
): ScanResult {
  let decision: Decision
  if (score >= config.blockThreshold) decision = 'BLOCK'
  else if (score >= config.warnThreshold) decision = 'WARN'
  else if (findings.length > 0 && redactedText) decision = 'REDACT'
  else decision = 'ALLOW'

  // REDACT: secret found but risk below warn threshold -> clean and pass
  if (decision === 'REDACT' && !config.redactSecrets) decision = 'WARN'

  return {
    decision,
    riskScore: Math.min(score, 100),
    riskLevel: riskLevelFromScore(score),
    findings,
    redactedText: decision === 'REDACT' ? redactedText : redactedText && decision !== 'BLOCK' ? redactedText : null,
    normalizedText: normalized,
    evasionSignals,
  }
}

export type { SecurityRule }
