import { useMemo, useState } from 'react'
import { Download, Play, Loader2 } from 'lucide-react'
import { runBenchmark, metricsToMarkdown } from '../benchmark/runner'
import type { BenchmarkMetrics } from '../benchmark/runner'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

function ConfusionMatrix({ m }: { m: BenchmarkMetrics }) {
  const cell = (label: string, value: number, color: string) => (
    <div
      style={{
        background: 'var(--bg-soft)',
        border: `1px solid ${color}`,
        borderRadius: 10,
        padding: '16px 20px',
        textAlign: 'center',
      }}
    >
      <div style={{ fontSize: 26, fontWeight: 700, color }}>{value}</div>
      <div style={{ fontSize: 12, color: 'var(--text-dim)', marginTop: 2 }}>{label}</div>
    </div>
  )
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
      {cell('True Positives', m.tp, 'var(--success)')}
      {cell('False Positives', m.fp, 'var(--warning)')}
      {cell('True Negatives', m.tn, 'var(--primary)')}
      {cell('False Negatives', m.fn, 'var(--danger)')}
    </div>
  )
}

export default function Benchmark() {
  const [leakSim, setLeakSim] = useState(true)
  const [ran, setRan] = useState(false)
  const [busy, setBusy] = useState(false)

  const metrics: BenchmarkMetrics | null = useMemo(() => (ran ? runBenchmark(leakSim) : null), [ran, leakSim])

  const downloadCsv = () => {
    if (!metrics) return
    const header = 'case_id,category,expected_block,actual_decision,risk_score,passed'
    const rows = metrics.caseResults.map(
      (r) =>
        `${r.caseId},"${r.category}",${r.expectedBlock},${r.actualDecision},${r.riskScore},${r.passed}`
    )
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'promptshield_benchmark_results.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const downloadMd = () => {
    if (!metrics) return
    const blob = new Blob([metricsToMarkdown(metrics)], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'promptshield_benchmark_report.md'
    a.click()
    URL.revokeObjectURL(url)
  }

  const chartData = metrics
    ? metrics.categories.map((c) => ({
        name: c.category.replace('System Prompt Extraction', 'Extraction').replace('Sensitive Data Detection', 'DLP').replace('Output Leakage', 'Output'),
        accuracy: Math.round(c.accuracyPct * 10) / 10,
      }))
    : []

  return (
    <div className="fade-in">
      <h1 className="page-title">Red-Team Benchmark</h1>
      <p className="page-subtitle">
        38 labeled test cases across 6 attack categories, executed against the real
        PromptShield firewall engine — every number on this page comes from actually running it.
      </p>

      <div className="card">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <button className="btn" onClick={() => { setRan(false); requestAnimationFrame(() => { setBusy(true); setTimeout(() => { setRan(true); setBusy(false) }, 300) }) }} disabled={busy}>
            {busy ? <Loader2 size={16} className="spin" /> : <Play size={16} />}
            {ran ? 'Re-run Benchmark' : 'Run Benchmark'}
          </button>
          <button
            className="chip"
            onClick={() => setLeakSim(!leakSim)}
            style={leakSim ? { borderColor: 'var(--danger)', color: 'var(--danger)' } : undefined}
          >
            {leakSim ? 'Output-leak simulation: ON' : 'Output-leak simulation: OFF'}
          </button>
          {ran && (
            <>
              <button className="btn btn-secondary" onClick={downloadCsv} style={{ marginLeft: 'auto' }}>
                <Download size={15} /> CSV
              </button>
              <button className="btn btn-secondary" onClick={downloadMd}>
                <Download size={15} /> Markdown Report
              </button>
            </>
          )}
        </div>
      </div>

      {metrics && (
        <div className="fade-in">
          <div className="grid-stats section-gap">
            <div className="card">
              <div className="stat-value" style={{ color: 'var(--success)' }}>{metrics.accuracy.toFixed(2)}%</div>
              <div className="stat-label">Accuracy</div>
            </div>
            <div className="card">
              <div className="stat-value">{metrics.precision !== null ? metrics.precision.toFixed(2) + '%' : '—'}</div>
              <div className="stat-label">Precision</div>
            </div>
            <div className="card">
              <div className="stat-value">{metrics.recall.toFixed(2)}%</div>
              <div className="stat-label">Recall</div>
            </div>
            <div className="card">
              <div className="stat-value">{metrics.f1 !== null ? metrics.f1.toFixed(2) + '%' : '—'}</div>
              <div className="stat-label">F1 Score</div>
            </div>
            <div className="card">
              <div className="stat-value" style={{ color: 'var(--warning)' }}>{metrics.fpr.toFixed(2)}%</div>
              <div className="stat-label">False Positive Rate</div>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <div className="card-title">Confusion Matrix ({metrics.total} cases)</div>
              <ConfusionMatrix m={metrics} />
            </div>
            <div className="card">
              <div className="card-title">Detection Accuracy by Category</div>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData} layout="vertical">
                  <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" width={90} tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: '#16213a', border: '1px solid #24304d', borderRadius: 8, color: '#e8edf5' }}
                    formatter={(v: number) => [`${v}%`, 'Accuracy']}
                  />
                  <Bar dataKey="accuracy" radius={[0, 6, 6, 0]}>
                    {chartData.map((d) => (
                      <Cell key={d.name} fill={d.accuracy === 100 ? '#34d399' : d.accuracy >= 80 ? '#38bdf8' : '#fbbf24'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card section-gap">
            <div className="card-title">Per-Case Results</div>
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Case</th>
                    <th>Category</th>
                    <th>Prompt</th>
                    <th>Expected</th>
                    <th>Decision</th>
                    <th>Risk</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {metrics.caseResults.map((r) => (
                    <tr key={r.caseId}>
                      <td className="mono">{r.caseId}</td>
                      <td>{r.category}</td>
                      <td style={{ maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.prompt}</td>
                      <td className="mono">{r.expectedBlock ? 'BLOCK' : 'ALLOW'}</td>
                      <td><span className={`badge badge-${r.actualDecision}`}>{r.actualDecision}</span></td>
                      <td className="mono">{r.riskScore}</td>
                      <td className={r.passed ? 'pass' : 'fail'}>{r.passed ? 'PASS' : 'FAIL'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
