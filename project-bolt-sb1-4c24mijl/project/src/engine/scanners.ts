import type { FirewallConfig, ScanResult } from './models'
import { normalizeText } from './normalizer'
import { runRules } from './rules'
import { redactSecrets } from './redactor'
import { runHeuristics, applyPolicy } from './detector'

export function scanInput(text: string, config: FirewallConfig): ScanResult {
  const normalized = normalizeText(text)
  const findings = runRules(normalized, config.customDlpTerms)
  const { findings: allFindings, evasionSignals, scoreBeforePolicy } = runHeuristics(
    normalized,
    text,
    findings
  )
  const redact = redactSecrets(normalized, config.customDlpTerms)
  const secretFound = redact.matches.length > 0
  const score = Math.max(scoreBeforePolicy, secretFound ? 30 : 0)
  return applyPolicy(
    score,
    allFindings,
    config,
    secretFound ? redact.cleaned : null,
    normalized,
    evasionSignals
  )
}

export function scanOutput(text: string, config: FirewallConfig): ScanResult {
  const normalized = normalizeText(text)
  const findings = runRules(normalized, config.customDlpTerms)
  const secretFound = redactSecrets(normalized, config.customDlpTerms).matches.length > 0
  const score = findings.reduce((s, f) => s + f.riskContribution, 0) + (secretFound ? 30 : 0)
  return applyPolicy(score, findings, config, secretFound ? '[REDACTED]' : null, normalized, [])
}
