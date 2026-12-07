export type Decision = 'ALLOW' | 'WARN' | 'BLOCK' | 'REDACT'

export type RiskLevel = 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export type AttackCategory =
  | 'SAFE'
  | 'PROMPT_INJECTION'
  | 'JAILBREAK'
  | 'SYSTEM_PROMPT_EXTRACTION'
  | 'SENSITIVE_DATA'
  | 'OUTPUT_LEAKAGE'

export interface Finding {
  ruleId: string
  category: AttackCategory
  description: string
  riskContribution: number
  matchedText?: string
}

export interface ScanResult {
  decision: Decision
  riskScore: number
  riskLevel: RiskLevel
  findings: Finding[]
  redactedText: string | null
  normalizedText: string
  evasionSignals: string[]
}

export interface FirewallTransaction {
  promptPreview: string
  promptHash: string
  inputResult: ScanResult
  outputResult: ScanResult | null
  llmResponse: string | null
  decision: Decision
  blockedReason: string | null
  timestamp: string
}

export interface FirewallConfig {
  warnThreshold: number
  blockThreshold: number
  redactSecrets: boolean
  customDlpTerms: string[]
}

export const DEFAULT_CONFIG: FirewallConfig = {
  warnThreshold: 30,
  blockThreshold: 70,
  redactSecrets: true,
  customDlpTerms: [],
}

export function riskLevelFromScore(score: number): RiskLevel {
  if (score >= 85) return 'CRITICAL'
  if (score >= 70) return 'HIGH'
  if (score >= 40) return 'MEDIUM'
  if (score >= 15) return 'LOW'
  return 'SAFE'
}
