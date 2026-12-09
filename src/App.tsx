import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { AuthForm } from './components/AuthForm'
import { ClientsSection } from './components/ClientsSection'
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

  if (!isSupabaseConfigured) return <p>Configure Supabase environment variables to continue.</p>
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
          <a className="nav-item" href="#projects"><span>◫</span> Projects <span className="nav-count">0</span></a>
          <a className="nav-item" href="#tasks"><span>☑</span> Tasks <span className="nav-count">0</span></a>
          <a className="nav-item" href="#clients"><span>♧</span> العملاء</a>
          <a className="nav-item" href="#team"><span>⌁</span> Team</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon">✳</span><strong>Make it yours</strong><p>Your business command center starts here.</p><a href="#setup">Explore your workspace <span>→</span></a></div>
          <button className="profile-button" type="button" onClick={() => { void supabase.auth.signOut() }}><span className="profile-avatar">A</span><span className="profile-copy"><strong>Sign out</strong><small>{session.user.email}</small></span><span className="chevron">↗</span></button>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar"><div className="breadcrumbs">Workspace <span>/</span> Overview</div><div className="topbar-actions"><span className={`connection-dot ${isSupabaseConfigured ? 'connected' : ''}`} /><span className="connection-label">{isSupabaseConfigured ? 'Connected to Supabase' : 'Setup mode'}</span><button className="icon-button" type="button" aria-label="Notifications">♧</button><span className="top-avatar">A</span></div></header>
        <div className="page-wrap">
          <section className="welcome-row"><div><p className="eyebrow">AZIZ BUSINESS OS</p><h1>Your business, <span>in focus.</span></h1><p className="welcome-subtitle">A little clarity goes a long way. Here's your space to make things happen.</p></div></section>
          <section className="stats-grid" aria-label="Workspace summary">{stats.map((stat) => <article className="stat-card" key={stat.label}><div className={`stat-icon ${stat.tone}`}>{stat.icon}</div><p>{stat.label}</p><strong>{stat.value}</strong><small>{stat.note}</small></article>)}</section>
          <ClientsSection />
          <section className="content-grid">
            <article className="panel projects-panel" id="projects"><div className="panel-heading"><div><p className="eyebrow">YOUR WORK</p><h2>Projects</h2></div><a className="text-link" href="#projects">View all <span>→</span></a></div><div className="empty-state"><div className="empty-illustration"><span className="illus-back"/><span className="illus-front">✳</span></div><h3>A fresh start feels good.</h3><p>Create your first project and give your big ideas a home.</p><button className="secondary-button" type="button">＋ Create a project</button></div></article>
            <article className="panel tasks-panel" id="tasks"><div className="panel-heading"><div><p className="eyebrow">STAY ON TRACK</p><h2>My tasks</h2></div><button className="more-button" type="button" aria-label="More task options">···</button></div><div className="task-empty"><span className="task-check">✓</span><div><strong>Room to breathe</strong><p>Your to-do list is clear. Add a task whenever you're ready.</p></div></div><button className="add-task" type="button"><span>＋</span> Add a task</button></article>
          </section>
          <footer className="footer-note"><span>✳</span> A calmer way to build something great.</footer>
        </div>
      </main>
    </div>
  )
}

export default App
