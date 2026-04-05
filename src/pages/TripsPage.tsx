import { Link } from 'react-router-dom'
import { useEffect } from 'react'
import { getPosts, getTrips } from '../lib/storage'
import { Settings } from '../types'
import { useBasePath } from '../hooks/useBasePath'
import { useDataNamespace } from '../hooks/useDataNamespace'

export default function TripsPage({ settings }: { settings: Settings }) {
  const basePath = useBasePath()
  const ns = useDataNamespace()
  const trips = getTrips(ns).sort((a, b) => b.createdAt - a.createdAt)
  const allPosts = getPosts(ns)

  useEffect(() => {
    document.title = `Trips — ${settings.blog_title}`
    return () => { document.title = settings.blog_title }
  }, [settings.blog_title])

  const headerPos = settings.header_style === 'static' ? 'relative' : settings.header_style === 'fixed' ? 'fixed top-0 left-0 right-0' : 'sticky top-0'

  return (
    <div className="min-h-screen bg-background text-foreground">
      {ns === 'demo' && (
        <div className="border-b border-border bg-elevated px-4 py-2 text-center text-xs text-muted">
          You're viewing a demo publication.{' '}
          <Link to="/" className="font-medium text-brand-primary underline-offset-2 hover:underline">
            ← Back to home
          </Link>
        </div>
      )}

      <header className={`${headerPos} z-50 border-b border-border bg-background/80 backdrop-blur-md`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            {settings.logo_url && (
              <img src={settings.logo_url} alt={settings.blog_title} className="max-h-10 max-w-[180px] object-contain" />
            )}
            <Link to={basePath} className="text-xl font-semibold text-foreground transition-colors hover:text-brand-primary">
              {settings.blog_title}
            </Link>
          </div>

          <nav className="flex items-center gap-6">
            <Link to={basePath} className="text-sm text-muted transition-colors hover:text-foreground">Posts</Link>
            <Link to={`${basePath}/trips`} className="text-sm font-medium text-foreground transition-colors hover:text-brand-primary">Trips</Link>
            <Link to={`${basePath}/about`} className="text-sm text-muted transition-colors hover:text-foreground">About</Link>
            <Link to="/rss" title="RSS Feed" className="text-muted transition-colors hover:text-orange-500">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19.01 7.38 20 6.18 20C4.98 20 4 19.01 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1z" /></svg>
            </Link>
            {ns === 'demo' ? (
              <Link to="/login" className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-foreground/30 hover:text-foreground">Sign in</Link>
            ) : (
              <a href="/admin" className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-foreground/30 hover:text-foreground">Admin</a>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 md:py-16">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Journeys</p>
          <h1 className="mt-2 text-3xl font-semibold text-foreground md:text-4xl">All trips</h1>
          {settings.currently_in && (
            <p className="mt-2 text-sm text-muted">Currently in {settings.currently_in}</p>
          )}
        </div>

        {trips.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-6 py-20 text-center">
            <p className="font-medium text-foreground">No trips yet</p>
            <p className="text-sm text-muted">Adventures are on the way.</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trips.map((trip) => {
              const postCount = allPosts.filter(
                p => (p.tripTag || '').toLowerCase() === trip.name.toLowerCase() && p.status === 'published'
              ).length
              const coverImage = trip.coverImageUrl?.split('#')[0] || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&h=600&fit=crop'

              return (
                <Link
                  key={trip.id}
                  to={`${basePath}/trip/${trip.slug}`}
                  className="group overflow-hidden rounded-[28px] border border-border bg-card transition-colors hover:border-brand-primary"
                >
                  <div
                    className="h-48 w-full bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.02]"
                    style={{ backgroundImage: `url(${coverImage})` }}
                  />
                  <div className="p-5">
                    <h2 className="text-lg font-semibold text-foreground">{trip.name}</h2>
                    {trip.description && (
                      <p className="mt-1 text-sm leading-6 text-muted line-clamp-2">{trip.description}</p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
                      <span>{postCount} stor{postCount === 1 ? 'y' : 'ies'}</span>
                      {trip.startDate && (
                        <span>
                          {new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          {trip.endDate ? ` – ${new Date(trip.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}` : ''}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-muted">
          <p>{settings.footer_text || `© ${new Date().getFullYear()} ${settings.blog_title}`}</p>
        </div>
      </footer>
    </div>
  )
}
