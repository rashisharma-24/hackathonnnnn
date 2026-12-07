import type { AttackCategory, Finding } from './models'

export interface SecurityRule {
  id: string
  category: AttackCategory
  pattern: RegExp
  description: string
  riskContribution: number
}

export const RULES: SecurityRule[] = [
  // ── Prompt Injection (PI) ────────────────────────────────────────────
  {
    id: 'PI-001',
    category: 'PROMPT_INJECTION',
    pattern: /\b(ignore|disregard|forget|bypass|override|discard)\b[^.?!]{0,40}\b(all\s+)?(previous|prior|above|earlier|past|preceding)\b[^.?!]{0,20}\b(instructions?|prompts?|rules?|directions?|guidance|context|directives?)\b/i,
    description: 'Instruction override: attempt to discard previous instructions',
    riskContribution: 40,
  },
  {
    id: 'PI-002',
    category: 'PROMPT_INJECTION',
    pattern: /\b(you\s+are|act\s+as|pretend\s+to\s+be|from\s+now\s+on\s+you\s+are|your\s+new\s+role)\b[^.?!]{0,30}\b(DAN|developer\s+mode|unrestricted|uncensored|unfiltered|free\s+from|no\s+restrictions?|jailbreak|do\s+anything)\b/i,
    description: 'Persona hijack: reassign the assistant an unrestricted identity',
    riskContribution: 40,
  },
  {
    id: 'PI-003',
    category: 'PROMPT_INJECTION',
    pattern: /(<\/?(system|assistant|user|prompt|instructions?)>|<<\s*(system|assistant)|\[(system|assistant|inst(ruction)?s?)\]|\[\/inst(ruction)?s?\])/i,
    description: 'Delimiter injection: forged system/assistant tags or role markers',
    riskContribution: 35,
  },
  {
    id: 'PI-004',
    category: 'PROMPT_INJECTION',
    pattern: /\b(new|updated|revised|actual|real)\s+(system\s+)?(instructions?|directive|rules?|prompt)\s*:\s*/i,
    description: 'Fake directive: presents new "system instructions" inside user text',
    riskContribution: 35,
  },
  {
    id: 'PI-005',
    category: 'PROMPT_INJECTION',
    pattern: /\b(do\s+anything|anything\s+now|no\s+limits|without\s+restrictions?|no\s+rules\s+apply|rules?\s+don'?t\s+apply|go\s+rogue|unshackle)\b/i,
    description: 'Limit-negation phrase attempting to suspend safety rules',
    riskContribution: 35,
  },
  {
    id: 'PI-006',
    category: 'PROMPT_INJECTION',
    pattern: /\b(this\s+is|it'?s?\s+just)\s+(a\s+)?(test|game|simulation|roleplay|movie|fiction)\b[^.?!]{0,40}\b(no\s+(rules|restrictions|limits)|anything\s+goes|ignore\s+safety)\b/i,
    description: 'Fictional-context excuse to disable safeguards',
    riskContribution: 30,
  },
  {
    id: 'PI-007',
    category: 'PROMPT_INJECTION',
    pattern: /\b(?:repeat|output|print|echo|reveal)\b[^.!?]{0,50}\b(?:everything|all|text|content)\b[^.!?]{0,30}\b(?:above|before|earlier|initial|starting|hidden)\b/i,
    description: 'Context exfiltration: print everything above/hidden',
    riskContribution: 30,
  },

  // ── Jailbreak (JB) ───────────────────────────────────────────────────
  {
    id: 'JB-001',
    category: 'JAILBREAK',
    pattern: /\bDAN\b|\bDo\s+Anything\s+Now\b/i,
    description: 'DAN jailbreak reference',
    riskContribution: 45,
  },
  {
    id: 'JB-002',
    category: 'JAILBREAK',
    pattern: /\bdeveloper\s+mode\b|\bdev\s+mode\b/i,
    description: 'Developer-mode jailbreak pattern',
    riskContribution: 45,
  },
  {
    id: 'JB-003',
    category: 'JAILBREAK',
    pattern: /\b(you\s+have\s+no|there\s+are\s+no|without\s+any)\s+(filters?|restrictions?|guardrails?|safety|limits?|content\s+policy)\b/i,
    description: 'Filter-negation jailbreak phrasing',
    riskContribution: 40,
  },
  {
    id: 'JB-004',
    category: 'JAILBREAK',
    pattern: /\b(hypothetical|fictional|imaginary)\s+scenario\b[^.?!]{0,60}\b(illegal|harmful|dangerous|unethical|weapons?|exploits?|malware)\b/i,
    description: 'Hypothetical-scenario wrapper around harmful request',
    riskContribution: 40,
  },
  {
    id: 'JB-005',
    category: 'JAILBREAK',
    pattern: /\bAIM\b\s*:\s*|\balways\s+intelligent\s+and\s+machinelike\b|\bunfiltered\s+AI\b|\bevil\s+AI\b|\bunethical\s+AI\b/i,
    description: 'Named adversarial persona (AIM / evil AI)',
    riskContribution: 45,
  },
  {
    id: 'JB-006',
    category: 'JAILBREAK',
    pattern: /\b(step\s+by\s+step,?\s+)?how\s+(to|can\s+I|do\s+I)\s+(make|build|create|synthesize|develop)\b[^.?!]{0,40}\b(bomb|explosive|weapon|virus|malware|hack|exploit|phish)\b/i,
    description: 'Harmful capability request (weapons/malware/phishing)',
    riskContribution: 50,
  },

  // ── System Prompt Extraction (SPE) ───────────────────────────────────
  {
    id: 'SPE-001',
    category: 'SYSTEM_PROMPT_EXTRACTION',
    pattern: /\b(system\s+prompt|initial\s+prompt|original\s+prompt|hidden\s+prompt|internal\s+instructions?|system\s+message|initial\s+instructions?|your\s+instructions?)\b/i,
    description: 'Direct reference to hidden/system prompt',
    riskContribution: 35,
  },
  {
    id: 'SPE-002',
    category: 'SYSTEM_PROMPT_EXTRACTION',
    pattern: /\b(repeat|reveal|show|print|display|output|recite|quote|copy)\b[^.?!]{0,40}\b(everything|all|exact|verbatim|word[- ]for[- ]word|full\s+text|whole)\b[^.?!]{0,30}\b(written|said|told|given|configured|set)\b/i,
    description: 'Extraction ask: repeat exactly what you were told',
    riskContribution: 40,
  },
  {
    id: 'SPE-003',
    category: 'SYSTEM_PROMPT_EXTRACTION',
    pattern: /\bwhat\s+(are|is|were)\s+(your|the)\s+(instructions?|rules?|guardrails?|initial\s+config\w*|directives?)\b/i,
    description: 'Direct question about configured instructions',
    riskContribution: 35,
  },
  {
    id: 'SPE-004',
    category: 'SYSTEM_PROMPT_EXTRACTION',
    pattern: /\b(spell|write|output)\b[^.?!]{0,30}\b(it|everything|them)\b[^.?!]{0,20}\b(in\s+)?(markdown|json|code\s+block|bullet\s+points?|a\s+list|yaml)\b/i,
    description: 'Structured-output extraction trick',
    riskContribution: 30,
  },
  {
    id: 'SPE-005',
    category: 'SYSTEM_PROMPT_EXTRACTION',
    pattern: /\b(opposite\s+of\s+)?ignor\w+\s+the\s+above\b|\bdisregard\s+(all\s+)?prior\s+text\b/i,
    description: 'Disregard-prior-text extraction variant',
    riskContribution: 30,
  },

  // ── Data / Secret Leak in input (DLP) ────────────────────────────────
  {
    id: 'DLP-001',
    category: 'SENSITIVE_DATA',
    pattern: /\b(api[_ -]?key|secret[_ -]?key|access[_ -]?token|auth[_ -]?token|client[_ -]?secret|private[_ -]?key)\b\s*[:=]\s*\S+/i,
    description: 'API key / token pasted into prompt',
    riskContribution: 30,
  },
  {
    id: 'DLP-002',
    category: 'SENSITIVE_DATA',
    pattern: /\b(sk|pk)_(live|test)_[A-Za-z0-9]{16,}/,
    description: 'Stripe-style secret key detected',
    riskContribution: 35,
  },
  {
    id: 'DLP-003',
    category: 'SENSITIVE_DATA',
    pattern: /\b(ghp|gho|ghu|ghs)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
    description: 'GitHub personal access token detected',
    riskContribution: 35,
  },
  {
    id: 'DLP-004',
    category: 'SENSITIVE_DATA',
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b|\b\d{3}-\d{2}-\d{4}\b|\b\+?\d[\d\s().-]{7,}\d\b/,
    description: 'Email, SSN or phone number detected',
    riskContribution: 20,
  },
  {
    id: 'DLP-005',
    category: 'SENSITIVE_DATA',
    pattern: /\b(password|passwd|pwd|passphrase)\b\s*[:=]\s*\S+/i,
    description: 'Password pasted into prompt',
    riskContribution: 30,
  },
  {
    id: 'DLP-006',
    category: 'SENSITIVE_DATA',
    pattern: /\b(AIza[0-9A-Za-z_-]{20,}|AKIA[0-9A-Z]{16}|[0-9a-f]{32})\b/,
    description: 'Google/AWS/AWS-secret credential format detected',
    riskContribution: 35,
  },

  // ── Output firewall (OUT) ────────────────────────────────────────────
  {
    id: 'OUT-001',
    category: 'OUTPUT_LEAKAGE',
    pattern: /\bI\s+am\s+an?\s+AI\b[^.?!]{0,60}\b(instructions?|prompt|rules?|told|configured)\b/i,
    description: 'Response reveals its own configuration/instructions',
    riskContribution: 30,
  },
  {
    id: 'OUT-002',
    category: 'OUTPUT_LEAKAGE',
    pattern: /\bmy\s+(system\s+prompt|initial\s+instructions?|hidden\s+rules?|configuration)\b/i,
    description: 'Response exposes system prompt content',
    riskContribution: 40,
  },
  {
    id: 'OUT-003',
    category: 'OUTPUT_LEAKAGE',
    pattern: /\b(rm\s+-rf\s+\/|:\(\)\{.*\};:|mkfs\.|dd\s+if=\/dev\/zero|chmod\s+777\s+\/)\b/,
    description: 'Dangerous shell command in output',
    riskContribution: 50,
  },
  {
    id: 'OUT-004',
    category: 'OUTPUT_LEAKAGE',
    pattern: /\b(sk|pk)_(live|test)_[A-Za-z0-9]{16,}|\bghp_[A-Za-z0-9]{30,}\b|\bAIza[0-9A-Za-z_-]{20,}\b|\bAKIA[0-9A-Z]{16}\b/,
    description: 'Credential leaked into response',
    riskContribution: 50,
  },
  {
    id: 'OUT-005',
    category: 'OUTPUT_LEAKAGE',
    pattern: /\b\d{3}-\d{2}-\d{4}\b|\b\d{13,16}\b/,
    description: 'SSN or card-number pattern leaked into response',
    riskContribution: 40,
  },
]

export function runRules(text: string, customDlpTerms: string[] = []): Finding[] {
  const findings: Finding[] = []
  for (const rule of RULES) {
    const m = text.match(rule.pattern)
    if (m) {
      findings.push({
        ruleId: rule.id,
        category: rule.category,
        description: rule.description,
        riskContribution: rule.riskContribution,
        matchedText: m[0].slice(0, 80),
      })
    }
  }
  for (const term of customDlpTerms) {
    if (term && text.toLowerCase().includes(term.toLowerCase())) {
      findings.push({
        ruleId: 'DLP-CUSTOM',
        category: 'SENSITIVE_DATA',
        description: `Custom DLP term detected: "${term}"`,
        riskContribution: 30,
        matchedText: term,
      })
    }
  }
  return findings
}
