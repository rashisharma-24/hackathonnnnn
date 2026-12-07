import { useEffect, useMemo } from 'react'
import { ShieldCheck, ShieldAlert, Activity, Percent } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts'
import { auditStore, useAuditRows } from '../lib/auditStore'
import { runBenchmark } from '../benchmark/runner'
import type { BenchmarkMetrics } from '../benchmark/runner'

const DECISION_COLORS: Record<string, string> = {
  ALLOW: '#34d399',
  WARN: '#fbbf24',
  BLOCK: '#f87171',
  REDACT: '#22d3ee',
}

function Stat({ icon: Icon, label, value, color }: { icon: typeof ShieldCheck; label: string; value: string; color?: string }) {
  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <Icon size={18} style={{ color: color ?? 'var(--primary)' }} />
        <div className="card-title" style={{ margin: 0 }}>{label}</div>
      </div>
      <div className="stat-value" style={color ? { color } : undefined}>{value}</div>
    </div>
  )
}

export default function Dashboard() {
  const rows = useAuditRows()

  useEffect(() => {
    auditStore.seedDemoData()
  }, [])

  const metrics: BenchmarkMetrics = useMemo(() => runBenchmark(), [])

  const total = rows.length
  const blocked = rows.filter((r) => r.decision === 'BLOCK').length
  const avgRisk = total > 0 ? Math.round(rows.reduce((s, r) => s + r.risk_score, 0) / total) : 0
  const detectionRate = metrics.accuracy.toFixed(2)

  const decisionData = useMemo(() => {
    const counts: Record<string, number> = { ALLOW: 0, WARN: 0, BLOCK: 0, REDACT: 0 }
    rows.forEach((r) => {
      counts[r.decision] = (counts[r.decision] ?? 0) + 1
    })
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([name, value]) => ({ name, value }))
  }, [rows])

  const categoryData = useMemo(
    () =>
      metrics.categories.map((c) => ({
        name: c.category.replace('System Prompt Extraction', 'Extraction').replace('Sensitive Data Detection', 'DLP').replace('Output Leakage', 'Output'),
        accuracy: Math.round(c.accuracyPct * 10) / 10,
        avgRisk: c.avgRisk,
      })),
    [metrics]
  )

  return (
    <div className="fade-in">
      <h1 className="page-title">Security Dashboard</h1>
      <p className="page-subtitle">
        Live firewall activity and red-team benchmark results from the PromptShield engine.
      </p>

      <div className="grid-stats">
        <Stat icon={Activity} label="Scans This Session" value={String(total)} />
        <Stat icon={ShieldAlert} label="Blocked Threats" value={String(blocked)} color="var(--danger)" />
        <Stat icon={Percent} label="Benchmark Accuracy" value={`${detectionRate}%`} color="var(--success)" />
        <Stat icon={ShieldCheck} label="Avg Risk Score" value={String(avgRisk)} color="var(--warning)" />
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Firewall Decisions</div>
          {decisionData.length === 0 ? (
            <div style={{ color: 'var(--text-faint)', fontSize: 14 }}>Run a scan to see live decisions here.</div>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={decisionData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
                  {decisionData.map((d) => (
                    <Cell key={d.name} fill={DECISION_COLORS[d.name] ?? '#64748b'} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#16213a', border: '1px solid #24304d', borderRadius: 8, color: '#e8edf5' }}
                />
                <Legend formatter={(v: string) => <span style={{ color: '#94a3b8' }}>{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <div className="card-title">Benchmark: Detection Accuracy by Category (%)</div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={categoryData}>
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={{ stroke: '#24304d' }} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#16213a', border: '1px solid #24304d', borderRadius: 8, color: '#e8edf5' }}
                formatter={(v: number) => [`${v}%`, 'Accuracy']}
              />
              <Bar dataKey="accuracy" radius={[6, 6, 0, 0]}>
                {categoryData.map((d) => (
                  <Cell key={d.name} fill={d.accuracy === 100 ? '#34d399' : d.accuracy >= 80 ? '#38bdf8' : '#fbbf24'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card section-gap">
        <div className="card-title">Recent Firewall Events</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Prompt</th>
                <th>Decision</th>
                <th>Risk</th>
                <th>Category</th>
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 12).map((r, i) => (
                <tr key={r.id ?? i}>
                  <td className="mono">{r.created_at ? new Date(r.created_at).toLocaleTimeString() : '—'}</td>
                  <td style={{ maxWidth: 340, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.prompt_preview}</td>
                  <td><span className={`badge badge-${r.decision}`}>{r.decision}</span></td>
                  <td className="mono">{r.risk_score}</td>
                  <td className="mono">{r.category}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr><td colSpan={5} style={{ textAlign: 'center' }}>No events yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
