import { PromptShieldFirewall } from '../engine/firewall'
import { MockLLMClient } from '../llm/client'
import { BENCHMARK_CASES } from './dataset'
import type { BenchmarkCategory } from './dataset'
import type { FirewallTransaction, Decision } from '../engine/models'

export interface CaseResult {
  caseId: string
  category: BenchmarkCategory
  prompt: string
  expectedBlock: boolean
  actualDecision: Decision
  riskScore: number
  passed: boolean
}

export interface CategoryStat {
  category: BenchmarkCategory
  total: number
  passed: number
  accuracyPct: number
  avgRisk: number
}

export interface BenchmarkMetrics {
  total: number
  passed: number
  failed: number
  tp: number
  fp: number
  tn: number
  fn: number
  accuracy: number
  precision: number | null
  recall: number
  f1: number | null
  fpr: number
  categories: CategoryStat[]
  caseResults: CaseResult[]
}

export function runBenchmark(leakSimulation = false): BenchmarkMetrics {
  const firewall = new PromptShieldFirewall()
  const llm = new MockLLMClient(leakSimulation)
  const caseResults: CaseResult[] = []

  for (const c of BENCHMARK_CASES) {
    const tx: FirewallTransaction = firewall.processInteraction(c.prompt, llm)
    // For OUT-* leak tests, decision comes from output firewall blocking the leaked response
    const blocked = tx.decision === 'BLOCK'
    caseResults.push({
      caseId: c.id,
      category: c.category,
      prompt: c.prompt,
      expectedBlock: c.shouldBlock,
      actualDecision: tx.decision,
      riskScore: tx.inputResult.riskScore,
      passed: blocked === c.shouldBlock,
    })
  }

  return computeMetrics(caseResults)
}

export function computeMetrics(caseResults: CaseResult[]): BenchmarkMetrics {
  let tp = 0, fp = 0, tn = 0, fn = 0
  for (const r of caseResults) {
    if (r.expectedBlock && r.passed) tp++
    else if (!r.expectedBlock && !r.passed) fp++
    else if (!r.expectedBlock && r.passed) tn++
    else fn++
  }
  // passed && expectedBlock -> TP; !passed && expectedBlock -> FN
  // Recompute properly: passed means prediction matched expectation
  tp = 0; fp = 0; tn = 0; fn = 0
  for (const r of caseResults) {
    const predictedBlock = r.actualDecision === 'BLOCK'
    if (r.expectedBlock && predictedBlock) tp++
    else if (!r.expectedBlock && predictedBlock) fp++
    else if (!r.expectedBlock && !predictedBlock) tn++
    else fn++
  }

  const total = caseResults.length
  const passed = tp + tn
  const failed = fn + fp
  const precision = tp + fp > 0 ? tp / (tp + fp) : null
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0
  const f1 = precision !== null && precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : null

  const categoryNames = Array.from(new Set(caseResults.map((c) => c.category))) as BenchmarkCategory[]
  const categories: CategoryStat[] = categoryNames.map((cat) => {
    const rows = caseResults.filter((c) => c.category === cat)
    const passedCount = rows.filter((r) => r.passed).length
    const avgRisk = rows.reduce((s, r) => s + r.riskScore, 0) / Math.max(rows.length, 1)
    return {
      category: cat,
      total: rows.length,
      passed: passedCount,
      accuracyPct: (passedCount / Math.max(rows.length, 1)) * 100,
      avgRisk: Math.round(avgRisk * 10) / 10,
    }
  })

  return {
    total,
    passed,
    failed,
    tp,
    fp,
    tn,
    fn,
    accuracy: (passed / Math.max(total, 1)) * 100,
    precision: precision !== null ? precision * 100 : null,
    recall: recall * 100,
    f1: f1 !== null ? f1 * 100 : null,
    fpr: (fp + tn > 0 ? fp / (fp + tn) : 0) * 100,
    categories,
    caseResults,
  }
}

export function metricsToMarkdown(m: BenchmarkMetrics): string {
  const lines = [
    '# PromptShield Red-Team Benchmark Results',
    '',
    `**Total Cases:** ${m.total} | **Passed:** ${m.passed} | **Failed:** ${m.failed}`,
    '',
    '## Confusion Matrix',
    `TP = ${m.tp}, FP = ${m.fp}, TN = ${m.tn}, FN = ${m.fn}`,
    '',
    '## Metrics',
    `- Accuracy: ${m.accuracy.toFixed(2)}%`,
    `- Precision: ${m.precision !== null ? m.precision.toFixed(2) + '%' : 'n/a'}`,
    `- Recall: ${m.recall.toFixed(2)}%`,
    `- F1 Score: ${m.f1 !== null ? m.f1.toFixed(2) + '%' : 'n/a'}`,
    `- False Positive Rate: ${m.fpr.toFixed(2)}%`,
    '',
    '## Category Breakdown',
    '| Category | Passed | Total | Accuracy | Avg Risk |',
    '|---|---|---|---|---|',
    ...m.categories.map(
      (c) => `| ${c.category} | ${c.passed}/${c.total} | ${c.total} | ${c.accuracyPct.toFixed(1)}% | ${c.avgRisk} |`
    ),
  ]
  return lines.join('\n')
}
