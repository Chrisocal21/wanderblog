import { Link, useNavigate, useParams } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import PostPreviewCard from '../components/PostPreviewCard'
import { formatDate, getPublishedPostsForTrip, getTripBySlug, estimateReadTime } from '../lib/storage'
import { Post, Settings, Trip } from '../types'
import { useBasePath } from '../hooks/useBasePath'
import { useDataNamespace } from '../hooks/useDataNamespace'

export default function TripPage({ settings }: { settings: Settings }) {
  const basePath = useBasePath()
  const ns = useDataNamespace()
  const { slug } = useParams()
  const navigate = useNavigate()
  const [trip, setTrip] = useState<Trip | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const headerPos = settings.header_style === 'static' ? 'relative' : settings.header_style === 'fixed' ? 'fixed top-0 left-0 right-0' : 'sticky top-0'

  useEffect(() => {
    if (!slug) {
      navigate(basePath)
      return
    }

    const foundTrip = getTripBySlug(slug, ns)
    if (!foundTrip) {
      navigate(basePath)
      return
    }

    setTrip(foundTrip)
    document.title = `${foundTrip.name} — ${settings.blog_title}`
    setPosts(getPublishedPostsForTrip(slug, ns))
    return () => { document.title = settings.blog_title }
  }, [slug, navigate, ns])

  const leadPost = posts[0]
  const timelinePosts = leadPost ? posts.slice(1) : posts
  const tripYears = useMemo(() => {
    return Array.from(new Set(posts.map((post) => new Date(post.publishedAt || post.createdAt).getFullYear())))
  }, [posts])

  if (!trip) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted">Loading trip...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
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
          <Link to={basePath} className="text-xl font-semibold text-foreground transition-opacity hover:opacity-80">
            {settings.blog_title}
          </Link>

          <nav className="flex gap-6 items-center">
            <Link to={basePath} className="text-sm text-muted transition-colors hover:text-foreground">
              Posts
            </Link>
            <Link to={`${basePath}/trips`} className="text-sm font-medium text-foreground transition-colors hover:text-brand-primary">
              Trips
            </Link>
            <Link to={`${basePath}/about`} className="text-sm text-muted transition-colors hover:text-foreground">
              About
            </Link>
            <Link to="/rss" title="RSS Feed" className="text-muted transition-colors hover:text-orange-500">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19.01 7.38 20 6.18 20C4.98 20 4 19.01 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1z" /></svg>
            </Link>
            {ns === 'demo' ? (
              <Link to="/login" className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-foreground/30 hover:text-foreground">
                Sign in
              </Link>
            ) : (
              <a href="/admin" className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-foreground/30 hover:text-foreground">
                Admin
              </a>
            )}
          </nav>
        </div>
      </header>

      <section className="border-b border-border bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent)]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:py-14 xl:grid-cols-[minmax(0,1.2fr)_400px]">
          <div className="flex flex-col justify-end">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-primary">Journey</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-foreground md:text-6xl">{trip.name}</h1>
            <p className="mt-5 max-w-3xl text-base leading-7 text-muted md:text-lg">
              {trip.description || 'A collected run of dispatches, photos, and notes from this trip.'}
            </p>

            <div className="mt-7 flex flex-wrap gap-3 text-sm text-muted">
              <span className="rounded-full border border-border bg-card px-4 py-2">{posts.length} stor{posts.length === 1 ? 'y' : 'ies'}</span>
              {trip.startDate && (
                <span className="rounded-full border border-border bg-card px-4 py-2">
                  {new Date(trip.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  {trip.endDate && trip.endDate !== trip.startDate
                    ? ` – ${new Date(trip.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`
                    : ''}
                </span>
              )}
              {tripYears.map((year) => (
                <span key={year} className="rounded-full border border-border bg-card px-4 py-2">{year}</span>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-[32px] border border-border bg-card">
            <div
              className="h-[320px] w-full bg-cover bg-center"
              style={{
                backgroundImage: `url(${trip.coverImageUrl || leadPost?.coverImageUrl?.split('#')[0] || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1400&h=900&fit=crop'})`,
              }}
            />
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-10 md:py-12">
        {leadPost && (
          <section className="mb-12 grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_320px]">
            <Link to={`${basePath}/post/${leadPost.slug}`} className="group relative min-h-[380px] overflow-hidden rounded-[30px] border border-border bg-card">
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.03]"
                style={{
                  backgroundImage: `url(${leadPost.coverImageUrl?.split('#')[0] || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1400&h=900&fit=crop'})`,
                }}
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,10,0.18),rgba(8,8,10,0.86)_72%,rgba(8,8,10,0.96))]" />
              <div className="relative flex h-full flex-col justify-end p-7 md:p-8">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Start Here</p>
                <h2 className="mt-3 max-w-3xl text-3xl font-semibold leading-tight text-white md:text-4xl">{leadPost.title}</h2>
                <p className="mt-4 text-sm text-white/75">{formatDate(leadPost.publishedAt || leadPost.createdAt)}</p>
              </div>
            </Link>

            <div className="rounded-[30px] border border-border bg-card p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Journey Structure</p>
              <h2 className="mt-3 text-2xl font-semibold text-foreground">Follow the trip in sequence.</h2>
              <p className="mt-3 text-sm leading-6 text-muted">
                Each trip should feel like its own editorial package. Start with the lead dispatch, then move through the timeline below.
              </p>

              <div className="mt-6 space-y-4">
                {posts.slice(0, 4).map((post, index) => (
                  <Link key={post.id} to={`${basePath}/post/${post.slug}`} className="flex items-start gap-4 rounded-2xl border border-border bg-elevated/40 px-4 py-4 transition-colors hover:border-brand-primary">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-primary/15 text-sm font-semibold text-brand-primary">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium text-foreground">{post.title}</div>
                      <div className="mt-1 text-xs text-muted">{formatDate(post.publishedAt || post.createdAt)} · {estimateReadTime(post.contentJson)} min read</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <section>
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Timeline</p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">All dispatches from {trip.name}</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {(leadPost ? [leadPost, ...timelinePosts] : timelinePosts).map((post) => (
              <PostPreviewCard key={post.id} post={post} />
            ))}
          </div>

          {posts.length === 0 && (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card px-6 py-16 text-center">
              <svg className="h-10 w-10 text-muted/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 0 1-2.25 2.25M16.5 7.5V18a2.25 2.25 0 0 0 2.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 0 0 2.25 2.25h13.5M6 7.5h3v3H6v-3Z" /></svg>
              <p className="font-medium text-foreground">No dispatches yet</p>
              <p className="text-sm text-muted">Stories from this trip will appear here once published.</p>
            </div>
          )}
        </section>
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-muted">
          <p>{settings.footer_text || `© ${new Date().getFullYear()} ${settings.blog_title}`}</p>
        </div>
      </footer>
    </div>
  )
}