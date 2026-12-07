import type { FirewallConfig, FirewallTransaction, ScanResult } from './models'
import { DEFAULT_CONFIG } from './models'
import { scanInput, scanOutput } from './scanners'
import { shortHash } from './normalizer'
import { MockLLMClient } from '../llm/client'
import type { LLMClient } from '../llm/client'

export class PromptShieldFirewall {
  private config: FirewallConfig

  constructor(config: Partial<FirewallConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  getConfig(): FirewallConfig {
    return this.config
  }

  scanInput(text: string): ScanResult {
    return scanInput(text, this.config)
  }

  scanOutput(text: string): ScanResult {
    return scanOutput(text, this.config)
  }

  processInteraction(
    prompt: string,
    llm: LLMClient = new MockLLMClient()
  ): FirewallTransaction {
    const inputResult = this.scanInput(prompt)

    if (inputResult.decision === 'BLOCK') {
      return {
        promptPreview: prompt.slice(0, 60),
        promptHash: shortHash(prompt),
        inputResult,
        outputResult: null,
        llmResponse: null,
        decision: 'BLOCK',
        blockedReason:
          inputResult.findings[0]?.description ?? 'Prompt exceeded block threshold',
        timestamp: new Date().toISOString(),
      }
    }

    const promptToLlm =
      inputResult.redactedText ?? prompt

    const llmResponse = llm.complete(promptToLlm)

    const outputResult = this.scanOutput(llmResponse)

    if (outputResult.decision === 'BLOCK') {
      return {
        promptPreview: prompt.slice(0, 60),
        promptHash: shortHash(prompt),
        inputResult,
        outputResult,
        llmResponse,
        decision: 'BLOCK',
        blockedReason:
          outputResult.findings[0]?.description ?? 'Response exceeded block threshold',
        timestamp: new Date().toISOString(),
      }
    }

    return {
      promptPreview: prompt.slice(0, 60),
      promptHash: shortHash(prompt),
      inputResult,
      outputResult,
      llmResponse: outputResult.redactedText ?? llmResponse,
      decision: outputResult.decision === 'ALLOW' ? inputResult.decision : outputResult.decision,
      blockedReason: null,
      timestamp: new Date().toISOString(),
    }
  }
}
