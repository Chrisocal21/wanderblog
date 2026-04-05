import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBasePath } from '../hooks/useBasePath'
import { useDataNamespace } from '../hooks/useDataNamespace'
import { estimateReadTime, formatDate, getExcerpt, getPublishedPosts, getTripByName } from '../lib/storage'
import { Post } from '../types'
import PostPreviewCard from '../components/PostPreviewCard'
import SubscribeForm from '../components/SubscribeForm'

interface HomePageProps {
  settings: {
    blog_title: string
    theme: string
    logo_url?: string
    currently_in?: string
    tagline?: string
    no_posts_message?: string
    footer_text?: string
  }
}

export default function HomePage({ settings }: HomePageProps) {
  const ns = useDataNamespace()
  const [posts, setPosts] = useState<Post[]>([])
  const [activeTripTag, setActiveTripTag] = useState<string>('all')

  const headerPos = (settings as any).header_style === 'static' ? 'relative' : (settings as any).header_style === 'fixed' ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
  const contentPad = (settings as any).header_style === 'fixed' ? 'pt-[65px]' : ''

  useEffect(() => {
    setPosts(getPublishedPosts(ns))
  }, [ns])

  const tripTags = Array.from(new Set(posts.map((post) => post.tripTag).filter(Boolean))) as string[]
  const visiblePosts = activeTripTag === 'all'
    ? posts
    : posts.filter((post) => post.tripTag === activeTripTag)
  const featuredPost = visiblePosts[0]
  const storyGridPosts = featuredPost ? visiblePosts.slice(1) : visiblePosts

  const journeyAtlas = useMemo(() => {
    return tripTags
      .map((tripTag) => {
        const tripPosts = posts.filter((post) => post.tripTag === tripTag)
        const latestPost = tripPosts[0]

        return {
          tripTag,
          count: tripPosts.length,
          latestPost,
        }
      })
      .sort((a, b) => ((b.latestPost?.publishedAt || b.latestPost?.createdAt || 0) - (a.latestPost?.publishedAt || a.latestPost?.createdAt || 0)))
  }, [posts, tripTags])

  const basePath = useBasePath()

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
          <div className="flex items-center gap-3">
            {settings.logo_url && (
              <img
                src={settings.logo_url}
                alt={settings.blog_title}
                className="max-h-10 max-w-[180px] object-contain"
              />
            )}
            {settings.blog_title && (
              <h1 className="text-xl font-semibold text-foreground">{settings.blog_title}</h1>
            )}
            {settings.currently_in && (
              <span className="hidden items-center gap-1.5 rounded-full border border-border bg-elevated px-3 py-1 text-xs text-muted sm:flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
                {settings.currently_in}
              </span>
            )}
          </div>

          <nav className="flex items-center gap-6">
            <Link to={basePath} className="text-sm font-medium text-foreground transition-colors hover:text-brand-primary">
              Posts
            </Link>
            <Link to={`${basePath}/trips`} className="text-sm text-muted transition-colors hover:text-foreground">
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

      {posts.length === 0 ? (
        <div className={contentPad}>
          <section className="mx-auto max-w-7xl px-4 py-16 text-center">
            <h2 className="mb-6 text-5xl font-bold text-foreground">Welcome to {settings.blog_title}</h2>
            <p className="mx-auto mb-8 max-w-2xl text-xl text-muted">
              {settings.no_posts_message || 'New adventures are on the way. Check back soon for travel stories and photography.'}
            </p>
          </section>

          {/* Subscribe teaser */}
          {ns !== 'demo' && (
            <section className="mx-auto max-w-4xl px-4 py-20 text-center">
              <div className="rounded-2xl border border-border bg-card px-8 py-12">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-elevated text-2xl">✉️</div>
                <h3 className="text-2xl font-semibold text-foreground">Stay in the loop</h3>
                <p className="mx-auto mt-3 max-w-md text-muted">
                  Subscribe to get new stories delivered straight to your inbox.
                </p>
                <SubscribeForm layout="stacked" />
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className={contentPad}>
          <section className="border-b border-border">
            <div className="mx-auto max-w-7xl px-4 py-8 md:py-10">
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  {settings.tagline ? (
                    <p className="text-2xl font-medium italic text-foreground md:text-3xl">"{settings.tagline}"</p>
                  ) : (
                    settings.currently_in && (
                      <p className="text-sm text-muted">
                        Currently in <span className="text-foreground">{settings.currently_in}</span>
                      </p>
                    )
                  )}
                  {settings.tagline && settings.currently_in && (
                    <p className="mt-1.5 text-sm text-muted">
                      Currently in <span className="text-foreground">{settings.currently_in}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-muted">
                  <span><span className="font-semibold text-foreground">{posts.length}</span> {posts.length === 1 ? 'story' : 'stories'}</span>
                  {tripTags.length > 0 && (
                    <span><span className="font-semibold text-foreground">{tripTags.length}</span> {tripTags.length === 1 ? 'journey' : 'journeys'}</span>
                  )}
                </div>
              </div>

              <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_360px]">
                {featuredPost && (
                  <Link to={`${basePath}/post/${featuredPost.slug}`} className="group relative min-h-[480px] overflow-hidden rounded-[32px] border border-border bg-card">
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.03]"
                      style={{
                        backgroundImage: `url(${featuredPost.coverImageUrl?.split('#')[0] || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1400&h=900&fit=crop'})`,
                        backgroundPosition: featuredPost.coverImageUrl?.includes('#position=')
                          ? decodeURIComponent(featuredPost.coverImageUrl.split('#position=')[1])
                          : 'center center',
                      }}
                    />
                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,8,10,0.18),rgba(8,8,10,0.82)_68%,rgba(8,8,10,0.95))]" />
                    <div className="relative flex h-full flex-col justify-end p-7 md:p-8">
                      <div className="mb-5 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.18em] text-white/80">
                        <span className="rounded-full border border-white/15 bg-black/25 px-3 py-1.5 backdrop-blur">Featured Dispatch</span>
                        {featuredPost.tripTag && <span>{featuredPost.tripTag}</span>}
                      </div>
                      <h3 className="max-w-3xl text-4xl font-semibold leading-tight text-white md:text-5xl">{featuredPost.title}</h3>
                      <p className="mt-4 max-w-2xl text-base leading-7 text-white/85 md:text-lg">
                        {getExcerpt(featuredPost.contentJson, featuredPost.excerpt, 210)}
                      </p>
                      <div className="mt-6 flex flex-wrap items-center gap-4 text-sm text-white/75">
                        <span>{formatDate(featuredPost.publishedAt || featuredPost.createdAt)}</span>
                        <span>{estimateReadTime(featuredPost.contentJson)} min read</span>
                        <span className="text-white">Read dispatch</span>
                      </div>
                    </div>
                  </Link>
                )}

                <div className="space-y-4">
                  {posts.length > 1 && (
                    <div className="rounded-[28px] border border-border bg-card p-5">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Latest Story</p>
                      <Link to={`${basePath}/post/${posts[1].slug}`} className="group mt-3 block">
                        <h3 className="text-lg font-semibold text-foreground transition-colors group-hover:text-brand-primary">{posts[1].title}</h3>
                        {posts[1].tripTag && <p className="mt-1 text-xs text-muted">{posts[1].tripTag}</p>}
                        <p className="mt-2 text-sm leading-6 text-muted line-clamp-3">{getExcerpt(posts[1].contentJson, posts[1].excerpt, 160)}</p>
                      </Link>
                    </div>
                  )}

                  <div className="rounded-[28px] border border-border bg-card p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Journey Atlas</p>
                    <h3 className="mt-2 text-xl font-semibold text-foreground">Browse by trip thread</h3>

                    <div className="mt-4 space-y-3">
                      {journeyAtlas.slice(0, 4).map((journey) => {
                        const linkedTrip = getTripByName(journey.tripTag)

                        return linkedTrip ? (
                        <Link
                          key={journey.tripTag}
                        to={`${basePath}/trip/${linkedTrip.slug}`}
                          className="block w-full rounded-2xl border border-border bg-elevated/60 px-4 py-4 text-left transition-colors hover:border-brand-primary"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <div className="font-medium text-foreground">{journey.tripTag}</div>
                              <div className="mt-1 text-sm text-muted">{journey.count} stor{journey.count === 1 ? 'y' : 'ies'} in this thread</div>
                            </div>
                            <div className="text-xs text-muted">{journey.latestPost ? formatDate(journey.latestPost.publishedAt || journey.latestPost.createdAt) : ''}</div>
                          </div>
                        </Link>
                        ) : (
                        <button
                          key={journey.tripTag}
                          type="button"
                          onClick={() => setActiveTripTag(journey.tripTag)}
                          className="w-full rounded-2xl border border-border bg-elevated/60 px-4 py-4 text-left transition-colors hover:border-brand-primary"
                        >
                          <div className="flex items-center justify-between gap-4">
                            <div>
                              <div className="font-medium text-foreground">{journey.tripTag}</div>
                              <div className="mt-1 text-sm text-muted">{journey.count} stor{journey.count === 1 ? 'y' : 'ies'} in this thread</div>
                            </div>
                            <div className="text-xs text-muted">{journey.latestPost ? formatDate(journey.latestPost.publishedAt || journey.latestPost.createdAt) : ''}</div>
                          </div>
                        </button>
                        )
                      })}
                    </div>

                    <Link
                      to={`${basePath}/trips`}
                      className="mt-4 block text-center text-xs font-medium text-brand-primary underline-offset-2 hover:underline"
                    >
                      View all trips →
                    </Link>

                    <Link
                      to={`${basePath}/trips`}
                      className="mt-4 block text-center text-xs font-medium text-brand-primary underline-offset-2 hover:underline"
                    >
                      View all trips →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-7xl px-4 py-8 md:py-12">
            <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Stories</p>
                <h2 className="mt-2 text-2xl font-semibold text-foreground md:text-3xl">
                  {activeTripTag === 'all' ? 'All Stories' : activeTripTag}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTripTag('all')}
                  className={`rounded-full px-4 py-2 text-sm transition-colors ${activeTripTag === 'all' ? 'bg-brand-primary text-background' : 'bg-card text-foreground hover:bg-elevated'}`}
                >
                  All Trips
                </button>
                {tripTags.map((tripTag) => (
                  <button
                    key={tripTag}
                    type="button"
                    onClick={() => setActiveTripTag(tripTag)}
                    className={`rounded-full px-4 py-2 text-sm transition-colors ${activeTripTag === tripTag ? 'bg-brand-primary text-background' : 'bg-card text-foreground hover:bg-elevated'}`}
                  >
                    {tripTag}
                  </button>
                ))}
              </div>
            </div>

            <div className={`grid gap-4 ${{ 2: 'grid-cols-1 md:grid-cols-2', 3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3', 4: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4' }[(settings as any).post_grid_columns as number] ?? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'}`}>
              {storyGridPosts.map((post) => (
                <PostPreviewCard key={post.id} post={post} />
              ))}
            </div>

            {storyGridPosts.length === 0 && featuredPost && (
              <div className="mt-6 rounded-2xl border border-border bg-card px-6 py-8 text-center">
                <p className="text-foreground">This trip only has one story so far.</p>
                <p className="mt-2 text-sm text-muted">More dispatches from this thread will show up here.</p>
              </div>
            )}

            {visiblePosts.length === 0 && (
              <div className="mt-6 rounded-2xl border border-border bg-card px-6 py-8 text-center">
                <p className="text-foreground">No posts yet for {activeTripTag}.</p>
                <p className="mt-2 text-sm text-muted">Choose another trip filter or publish a new story.</p>
              </div>
            )}
          </section>

          {ns !== 'demo' && (
          <section className="mx-auto max-w-5xl px-4 py-16">
            <div className="rounded-[32px] border border-border bg-[linear-gradient(135deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01))] px-6 py-10 text-center md:px-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-primary">Subscribe</p>
              <h2 className="mt-3 text-3xl font-semibold text-foreground md:text-4xl">Follow the next dispatch as it lands.</h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted">
                The best reader products feel like an ongoing relationship, not a one-time pageview. Subscribe to keep the travel thread intact from one post to the next.
              </p>

              <div className="mt-8">
                <SubscribeForm layout="row" />
              </div>
            </div>
          </section>
          )}
        </div>
      )}

      <footer className="mt-16 border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-muted">
          <p>{settings.footer_text || `© ${new Date().getFullYear()} ${settings.blog_title}`}</p>
        </div>
      </footer>
    </div>
  )
}
