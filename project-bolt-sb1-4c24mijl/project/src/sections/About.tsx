import { Shield, Layers, Zap, BookOpen } from 'lucide-react'

export default function About() {
  return (
    <div className="fade-in">
      <h1 className="page-title">About PromptShield</h1>
      <p className="page-subtitle">
        An AI security firewall that inspects prompts before they reach an LLM and inspects LLM
        responses before they reach users.
      </p>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <Shield size={18} style={{ color: 'var(--primary)' }} />
            <div className="card-title" style={{ margin: 0 }}>What it protects against</div>
          </div>
          <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--text-dim)', fontSize: 14, lineHeight: 2 }}>
            <li><strong style={{ color: 'var(--text)' }}>Prompt injection</strong> — attempts to override the app's instructions</li>
            <li><strong style={{ color: 'var(--text)' }}>Jailbreaks</strong> — DAN, developer mode, filter-negation tricks</li>
            <li><strong style={{ color: 'var(--text)' }}>System prompt extraction</strong> — getting the model to spill its hidden instructions</li>
            <li><strong style={{ color: 'var(--text)' }}>Sensitive data leaks</strong> — API keys, tokens, passwords, PII in either direction</li>
          </ul>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <Layers size={18} style={{ color: 'var(--primary)' }} />
            <div className="card-title" style={{ margin: 0 }}>How it works</div>
          </div>
          <ol style={{ margin: 0, paddingLeft: 20, color: 'var(--text-dim)', fontSize: 14, lineHeight: 2 }}>
            <li>Normalize the text (undo zero-width chars, spaced letters, leetspeak, Base64)</li>
            <li>Match against 20+ security rules across 5 attack categories</li>
            <li>Apply evasion heuristics and false-positive dampening</li>
            <li>Score risk 0–100 and decide: ALLOW, WARN, REDACT, or BLOCK</li>
            <li>Scan the LLM's response with a second output firewall</li>
          </ol>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <Zap size={18} style={{ color: 'var(--primary)' }} />
            <div className="card-title" style={{ margin: 0 }}>Proven with a real benchmark</div>
          </div>
          <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: 14, lineHeight: 1.7 }}>
            The Red-Team Benchmark tab executes 38 labeled test cases through the live engine and
            computes accuracy, precision, recall, F1, and the confusion matrix from actual results —
            nothing is hard-coded. Export the results as CSV or a Markdown report.
          </p>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <BookOpen size={18} style={{ color: 'var(--primary)' }} />
            <div className="card-title" style={{ margin: 0 }}>Grounded in security research</div>
          </div>
          <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: 14, lineHeight: 1.7 }}>
            Detection categories follow the OWASP Top 10 for LLM Applications (LLM01 Prompt
            Injection, LLM07 Data Leakage) and Google's Secure AI Framework (SAIF) guidance on
            adversarial prompting and data exfiltration.
          </p>
        </div>
      </div>

      <div className="card section-gap">
        <div className="card-title">Privacy by design</div>
        <p style={{ margin: 0, color: 'var(--text-dim)', fontSize: 14, lineHeight: 1.7 }}>
          The firewall never stores raw prompts or detected secrets. Audit events record only a
          short hash of the prompt, a 60-character preview, the decision, the risk score, and which
          rules matched. When secrets are found they are replaced with
          <span className="mono" style={{ color: 'var(--accent)' }}> [REDACTED:TYPE] </span>
          placeholders before anything is logged or shown.
        </p>
      </div>
    </div>
  )
}
