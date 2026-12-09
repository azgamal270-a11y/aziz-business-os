import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AuthForm } from './components/AuthForm'
import { ClientsSection } from './components/ClientsSection'
import { FinanceSection } from './components/FinanceSection'
import { InvoicesSection } from './components/InvoicesSection'
import { TasksSection } from './components/TasksSection'
import { isSupabaseConfigured, supabase } from './lib/supabase'

const stats = [
  { label: 'Active projects', value: '—', note: 'Your work, in one place', icon: '◫', tone: 'lavender' },
  { label: 'Tasks in progress', value: '—', note: 'Keep momentum going', icon: '✓', tone: 'mint' },
  { label: 'This month', value: '—', note: 'Your business at a glance', icon: '↗', tone: 'peach' },
]

function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setCheckingSession(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      setCheckingSession(false)
    })
    return () => subscription.unsubscribe()
  }, [])

  if (!isSupabaseConfigured) return <main className="auth-page"><p className="client-empty">Configure Supabase environment variables to continue.</p></main>
  if (checkingSession) return <main className="auth-page"><p className="client-empty">جارٍ التحقق من تسجيل الدخول…</p></main>
  if (!session) return <AuthForm />

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" aria-label="AZIZ Business OS home"><span className="brand-mark">a.</span><span>aziz<span className="brand-light">/os</span></span></a>
        <div className="workspace-switcher"><span className="workspace-avatar">A</span><span className="workspace-copy"><strong>My workspace</strong><small>{session.user.email}</small></span><span className="chevron">⌄</span></div>
        <p className="nav-label">WORKSPACE</p>
        <nav className="navigation" aria-label="Main navigation">
          <a className="nav-item active" href="#overview"><span>▦</span> Overview</a>
          <a className="nav-item" href="#projects"><span>◫</span> Projects</a>
          <a className="nav-item" href="#tasks"><span>☑</span> المهام</a>
          <a className="nav-item" href="#clients"><span>♧</span> العملاء</a>
          <a className="nav-item" href="#finance"><span>↗</span> المالية</a>
          <a className="nav-item" href="#invoices"><span>▤</span> الفواتير</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon">✳</span><strong>Make it yours</strong><p>Your business command center starts here.</p><a href="#setup">Explore your workspace <span>→</span></a></div>
          <button className="profile-button" type="button" onClick={() => { void supabase.auth.signOut() }}><span className="profile-avatar">A</span><span className="profile-copy"><strong>تسجيل الخروج</strong><small>{session.user.email}</small></span><span className="chevron">↗</span></button>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> Overview</div><div className="topbar-actions"><span className="connection-dot connected" /><span className="connection-label">Connected to Supabase</span><span className="top-avatar">A</span></div></header>
        <div className="page-wrap">
          <section className="welcome-row"><div><p className="eyebrow">AZIZ BUSINESS OS</p><h1>Your business, <span>in focus.</span></h1><p className="welcome-subtitle">A little clarity goes a long way. Here's your space to make things happen.</p></div></section>
          <section className="stats-grid" aria-label="Workspace summary">{stats.map((stat) => <article className="stat-card" key={stat.label}><div className={`stat-icon ${stat.tone}`}>{stat.icon}</div><p>{stat.label}</p><strong>{stat.value}</strong><small>{stat.note}</small></article>)}</section>
          <FinanceSection />
          <InvoicesSection />
          <div className="business-grid"><ClientsSection /><TasksSection /></div>
          <footer className="footer-note"><span>✳</span> A calmer way to build something great.</footer>
        </div>
      </main>
    </div>
  )
}

export default App
