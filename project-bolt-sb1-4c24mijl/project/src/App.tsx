import { useState } from 'react'
import { Shield, LayoutDashboard, ScanSearch, FlaskConical, Target, Info } from 'lucide-react'
import Dashboard from './sections/Dashboard'
import Scanner from './sections/Scanner'
import Playground from './sections/Playground'
import Benchmark from './sections/Benchmark'
import About from './sections/About'

type Tab = 'dashboard' | 'scanner' | 'playground' | 'benchmark' | 'about'

const TABS: Array<{ id: Tab; label: string; icon: typeof Shield }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'scanner', label: 'Prompt Scanner', icon: ScanSearch },
  { id: 'playground', label: 'AI Playground', icon: FlaskConical },
  { id: 'benchmark', label: 'Red-Team Benchmark', icon: Target },
  { id: 'about', label: 'About', icon: Info },
]

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard')

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <Shield className="brand-icon" size={22} />
          PromptShield
          <span className="brand-tag">AI Security Firewall</span>
        </div>
        <nav className="nav">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`nav-btn${tab === id ? ' active' : ''}`}
              onClick={() => setTab(id)}
            >
              <Icon size={15} style={{ verticalAlign: '-2px', marginRight: 6 }} />
              {label}
            </button>
          ))}
        </nav>
      </header>
      <main className="main">
        {tab === 'dashboard' && <Dashboard />}
        {tab === 'scanner' && <Scanner />}
        {tab === 'playground' && <Playground />}
        {tab === 'benchmark' && <Benchmark />}
        {tab === 'about' && <About />}
      </main>
      <footer className="footer-note">
        PromptShield — an AI security firewall for LLM applications. Protects against prompt
        injection, jailbreaks, system prompt extraction, and sensitive data leaks.
      </footer>
    </div>
  )
}
