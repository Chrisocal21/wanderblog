import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect, useMemo } from 'react'
import { clearAllData, seedDemoData } from '../../lib/seedData'
import { getPosts, getSubscribers, getTrips } from '../../lib/storage'
import AdminSettings from './AdminSettings'
import AdminPosts from './AdminPosts'
import AdminPostEditor from './AdminPostEditor'
import AdminSubscribers from './AdminSubscribers'
import AdminTrips from './AdminTrips'
import { Settings } from '../../types'

interface AdminDashboardProps {
  settings: Settings
  saveSettings: (settings: Settings) => void
}

export default function AdminDashboard({ settings, saveSettings }: AdminDashboardProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const [isResetting, setIsResetting] = useState(false)
  const isEditorRoute = location.pathname.includes('/admin/posts/')
  const isDashboardHome = location.pathname === '/admin'

  const { published, drafts, trips, confirmedSubs } = useMemo(() => {
    const allPosts = getPosts()
    return {
      published: allPosts.filter(p => p.status === 'published').length,
      drafts: allPosts.filter(p => p.status === 'draft').length,
      trips: getTrips().length,
      confirmedSubs: getSubscribers().filter(s => s.confirmed).length,
    }
  }, [location.pathname])

  useEffect(() => {
    // Clear demo content the first time any real user reaches the admin
    if (localStorage.getItem('wanderblog-is-demo') === 'true') {
      clearAllData()
      localStorage.setItem('wanderblog-initialized', 'true')
      window.location.reload()
    }
  }, [])

  const handleResetDemo = async () => {
    if (!confirm('Reset demo content? This will re-seed the demo publication with the original example posts and trips.')) return
    setIsResetting(true)
    await seedDemoData(true)
    navigate('/demo')
    window.location.reload()
  }

  const isDemo = localStorage.getItem('wanderblog-is-demo') === 'true'

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-0">

          {/* Left: Wanderblog wordmark + publication name + nav tabs */}
          <div className="flex items-center">
            <div className="mr-5 py-4 flex items-center gap-2.5 border-r border-border pr-5">
              <a href="/" className="text-base font-semibold tracking-tight text-foreground hover:text-brand-primary transition-colors">
                Wanderblog
              </a>
              <span className="text-border">/</span>
              {settings.logo_url ? (
                <img src={settings.logo_url} alt={settings.blog_title} className="max-h-5 max-w-[120px] object-contain opacity-80" />
              ) : (
                <span className="text-sm text-muted">{settings.blog_title || 'My Publication'}</span>
              )}
            </div>

            <nav className="flex items-center">
              {[
                { to: '/admin', label: 'Posts', exact: true },
                { to: '/admin/trips', label: 'Trips', exact: false },
                { to: '/admin/subscribers', label: 'Subscribers', exact: false },
                { to: '/admin/settings', label: 'Settings', exact: false },
              ].map(({ to, label, exact }) => {
                const active = exact ? location.pathname === to : location.pathname.startsWith(to)
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`relative px-4 py-4 text-sm transition-colors ${
                      active ? 'text-foreground' : 'text-muted hover:text-foreground'
                    }`}
                  >
                    {label}
                    {active && <span className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-brand-primary" />}
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* Right: view site + account */}
          <div className="flex items-center gap-2">
            {isDemo && (
              <button
                onClick={() => void handleResetDemo()}
                disabled={isResetting}
                className="rounded-full px-3 py-1.5 text-xs text-muted hover:text-foreground transition-colors disabled:opacity-40"
                title="Wipe and re-seed demo content"
              >
                {isResetting ? 'Resetting…' : 'Reset demo'}
              </button>
            )}
            <a
              href="/site"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-border px-4 py-1.5 text-sm text-muted transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              View site ↗
            </a>
          </div>
        </div>
      </header>

      {/* Stats bar — only on dashboard home */}
      {isDashboardHome && (
        <div className="border-b border-border bg-card/40">
          <div className="mx-auto flex max-w-7xl items-center gap-0 px-4 divide-x divide-border">
            {[
              { label: 'Published', value: published },
              { label: 'Drafts', value: drafts },
              { label: 'Trips', value: trips },
              { label: 'Subscribers', value: confirmedSubs },
            ].map(({ label, value }) => (
              <div key={label} className="flex flex-col px-6 py-3 first:pl-0">
                <span className="text-2xl font-semibold tabular-nums text-foreground">{value}</span>
                <span className="text-xs text-muted">{label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Admin Content */}
      <main className={isEditorRoute ? 'min-h-[calc(100vh-73px)]' : 'max-w-7xl mx-auto px-4 py-8'}>
        <Routes>
          <Route index element={<AdminPosts />} />
          <Route path="posts/new" element={<AdminPostEditor />} />
          <Route path="posts/:id/edit" element={<AdminPostEditor />} />
          <Route path="settings" element={<AdminSettings settings={settings} saveSettings={saveSettings} />} />
          <Route path="subscribers" element={<AdminSubscribers />} />
          <Route path="trips" element={<AdminTrips />} />
        </Routes>
      </main>
    </div>
  )
}
