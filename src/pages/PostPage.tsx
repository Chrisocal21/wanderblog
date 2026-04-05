import { Link, useParams, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { useBasePath } from '../hooks/useBasePath'
import { useDataNamespace } from '../hooks/useDataNamespace'
import ContentRenderer from '../components/ContentRenderer'
import { ContentBlock } from '../components/ContentBuilder'
import SubscribeForm from '../components/SubscribeForm'
import PostReactions from '../components/PostReactions'
import { formatDate, getAdjacentTripPosts, getExcerpt, getPublishedPosts, getTripForPost, estimateReadTime } from '../lib/storage'
import { Post, Settings } from '../types'

export default function PostPage({ settings }: { settings: Settings }) {
  const basePath = useBasePath()
  const ns = useDataNamespace()
  const { slug } = useParams()
  const headerPos = settings.header_style === 'static' ? 'relative' : settings.header_style === 'fixed' ? 'fixed top-0 left-0 right-0' : 'sticky top-0'
  const contentPad = settings.header_style === 'fixed' ? 'pt-[65px]' : ''
  const maxW = { narrow: 'max-w-2xl', medium: 'max-w-3xl', wide: 'max-w-4xl', full: 'max-w-6xl' }[settings.content_max_width as string] ?? 'max-w-4xl'
  const navigate = useNavigate()
  const [post, setPost] = useState<Post | null>(null)
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([])
  const [relatedPosts, setRelatedPosts] = useState<Post[]>([])
  const [readingProgress, setReadingProgress] = useState(0)
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const url = window.location.href
    const title = post?.title ?? ''
    if (navigator.share) {
      try { await navigator.share({ title, url }) } catch { /* dismissed */ }
    } else {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }
  const sameTripPosts = useMemo(() => {
    if (!post) return []
    return relatedPosts.filter((candidate) => candidateTripScore(candidate, post) > 0).slice(0, 2)
  }, [post, relatedPosts])
  const trip = useMemo(() => {
    if (!post) return undefined
    return getTripForPost(post, ns)
  }, [post, ns])
  const adjacentTripPosts = useMemo(() => {
    if (!post) return {}
    return getAdjacentTripPosts(post, ns)
  }, [post, ns])

  useEffect(() => {
    const found = getPublishedPosts(ns).find((p: Post) => p.slug === slug)
    
    if (found) {
      setPost(found)
      document.title = `${found.title} — ${settings.blog_title}`
      const setMeta = (sel: string, val: string) => document.querySelector(sel)?.setAttribute('content', val)
      const postExcerpt = getExcerpt(found.contentJson, found.excerpt)
      const coverImg = found.coverImageUrl?.split('#')[0] || settings.og_image_url || ''
      setMeta('meta[property="og:title"]', `${found.title} — ${settings.blog_title}`)
      setMeta('meta[property="og:description"]', postExcerpt)
      setMeta('meta[property="og:image"]', coverImg)
      setMeta('meta[name="description"]', postExcerpt)
      const related = getPublishedPosts(ns)
        .filter((candidate) => candidate.id !== found.id)
        .sort((a, b) => {
          const tripMatchA = candidateTripScore(a, found)
          const tripMatchB = candidateTripScore(b, found)
          if (tripMatchB !== tripMatchA) return tripMatchB - tripMatchA
          return (b.publishedAt || b.createdAt) - (a.publishedAt || a.createdAt)
        })
        .slice(0, 3)
      setRelatedPosts(related)
      // Parse content blocks
      try {
        const parsed = JSON.parse(found.contentJson || '[]')
        setContentBlocks(parsed)
      } catch {
        setContentBlocks([])
      }
    } else {
      navigate(basePath)
    }
    return () => {
      document.title = settings.blog_title
      const setMeta = (sel: string, val: string) => document.querySelector(sel)?.setAttribute('content', val)
      setMeta('meta[property="og:title"]', settings.blog_title)
      setMeta('meta[property="og:description"]', settings.site_description || settings.tagline || '')
      setMeta('meta[property="og:image"]', settings.og_image_url || '')
      setMeta('meta[name="description"]', settings.site_description || settings.tagline || '')
    }
  }, [slug, navigate, ns])

  useEffect(() => {
    const updateProgress = () => {
      const scrollTop = window.scrollY
      const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight
      if (scrollableHeight <= 0) {
        setReadingProgress(0)
        return
      }

      setReadingProgress(Math.min(100, Math.max(0, (scrollTop / scrollableHeight) * 100)))
    }

    updateProgress()
    window.addEventListener('scroll', updateProgress, { passive: true })
    return () => window.removeEventListener('scroll', updateProgress)
  }, [])

  if (!post) {
    return <div className="min-h-screen bg-background flex items-center justify-center">
      <p className="text-muted">Loading...</p>
    </div>
  }

  const defaultImage = 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&h=800&fit=crop'
  
  // Extract position from URL if present
  const imageUrl = post.coverImageUrl?.split('#')[0] || defaultImage
  const imagePosition = post.coverImageUrl?.includes('#position=') 
    ? decodeURIComponent(post.coverImageUrl.split('#position=')[1])
    : 'center center'
  const excerpt = getExcerpt(post.contentJson, post.excerpt)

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
      <div className="fixed left-0 right-0 top-0 z-[60] h-1 bg-transparent">
        <div className="h-full bg-brand-primary transition-[width] duration-150" style={{ width: `${readingProgress}%` }} />
      </div>

      {/* Header */}
      <header className={`${headerPos} z-50 bg-background/80 backdrop-blur-md border-b border-border`}>
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to={basePath} className="text-xl font-semibold text-foreground hover:opacity-80 transition-opacity">
            {settings.blog_title}
          </Link>
          
          <nav className="flex items-center gap-6">
            <Link to={basePath} className="text-sm text-muted hover:text-foreground transition-colors">
              Posts
            </Link>
            <Link to={`${basePath}/trips`} className="text-sm text-muted hover:text-foreground transition-colors">
              Trips
            </Link>
            <Link to={`${basePath}/about`} className="text-sm text-muted hover:text-foreground transition-colors">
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

      {/* Hero Section */}
      <div className={`relative h-[60vh] overflow-hidden ${contentPad}`}>
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ 
            backgroundImage: `url(${imageUrl})`,
            backgroundPosition: imagePosition
          }}
        />
        
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
        
        <div className="relative max-w-4xl mx-auto px-4 h-full flex flex-col justify-end pb-12">
          {post.tripTag && (
            <div className="mb-4">
              {trip ? (
                <Link to={`${basePath}/trip/${trip.slug}`} className="inline-flex rounded-full bg-black/60 px-4 py-2 text-sm font-medium text-white backdrop-blur-sm transition-opacity hover:opacity-85">
                  {post.tripTag}
                </Link>
              ) : (
                <span className="bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium text-white">
                  {post.tripTag}
                </span>
              )}
            </div>
          )}
          
          <h1 className="text-5xl font-bold text-white leading-tight mb-6 drop-shadow-lg">
            {post.title}
          </h1>

          {excerpt && (
            <p className="mb-6 max-w-2xl text-base leading-relaxed text-gray-100 drop-shadow-lg">
              {excerpt}
            </p>
          )}
          
          <div className="flex items-center gap-4">
            <p className="text-sm text-gray-200 drop-shadow-lg">
              {formatDate(post.publishedAt || post.createdAt)} • {estimateReadTime(post.contentJson)} min read
            </p>
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm transition-opacity hover:opacity-80"
            >
              {copied ? (
                <>
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  Copied
                </>
              ) : (
                <>
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
                  Share
                </>
              )}
            </button>
          </div>
        </div>
      </div>
      
      {/* Article Content */}
      <div className={`${maxW} mx-auto px-4 py-12`}>
        <div className="mb-10 grid gap-4 md:grid-cols-[minmax(0,1.2fr)_300px]">
          <div className="rounded-3xl border border-border bg-card p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-primary">Story Snapshot</p>
            <p className="mt-4 text-base leading-7 text-foreground">
              {excerpt || 'A long-form dispatch from the road, written as part field note and part travel journal.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-muted">
              <span>{formatDate(post.publishedAt || post.createdAt)}</span>
              <span>{estimateReadTime(post.contentJson)} min read</span>
              {post.tripTag && <span>{post.tripTag}</span>}
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Trip Thread</p>
            <h2 className="mt-3 text-xl font-semibold text-foreground">
              {post.tripTag ? `More from ${post.tripTag}` : 'Keep following the journal'}
            </h2>

            {trip?.description && (
              <p className="mt-3 text-sm leading-6 text-muted">{trip.description}</p>
            )}

            <div className="mt-4 space-y-3">
              {trip && (
                <Link to={`${basePath}/trip/${trip.slug}`} className="block rounded-2xl border border-border bg-elevated/40 px-4 py-4 transition-colors hover:border-brand-primary">
                  <div className="text-sm font-medium text-foreground">View full {trip.name} journey</div>
                  <div className="mt-2 text-xs text-muted">Open the trip page and follow every dispatch in sequence.</div>
                </Link>
              )}

              {sameTripPosts.length > 0 ? sameTripPosts.map((relatedPost) => (
                <Link key={relatedPost.id} to={`${basePath}/post/${relatedPost.slug}`} className="block rounded-2xl border border-border bg-elevated/40 px-4 py-4 transition-colors hover:border-brand-primary">
                  <div className="text-sm font-medium text-foreground">{relatedPost.title}</div>
                  <div className="mt-2 text-xs text-muted">{formatDate(relatedPost.publishedAt || relatedPost.createdAt)}</div>
                </Link>
              )) : (
                <p className="text-sm leading-6 text-muted">
                  This dispatch currently stands alone, but the rest of the journal is linked below.
                </p>
              )}
            </div>
          </div>
        </div>

        <ContentRenderer blocks={contentBlocks} />

        {(adjacentTripPosts.previousPost || adjacentTripPosts.nextPost) && trip && (
          <div className="mt-12 rounded-3xl border border-border bg-card p-6">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Journey Navigation</p>
                <h2 className="mt-2 text-2xl font-semibold text-foreground">Continue through {trip.name}</h2>
              </div>
              <Link to={`${basePath}/trip/${trip.slug}`} className="text-sm text-muted transition-colors hover:text-foreground">
                View full trip
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {adjacentTripPosts.previousPost ? (
                <Link to={`${basePath}/post/${adjacentTripPosts.previousPost.slug}`} className="rounded-2xl border border-border bg-elevated/40 p-5 transition-colors hover:border-brand-primary">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Previous Dispatch</p>
                  <h3 className="mt-3 text-lg font-semibold text-foreground">{adjacentTripPosts.previousPost.title}</h3>
                  <p className="mt-2 text-sm text-muted">{formatDate(adjacentTripPosts.previousPost.publishedAt || adjacentTripPosts.previousPost.createdAt)}</p>
                </Link>
              ) : (
                <div className="rounded-2xl border border-dashed border-border bg-elevated/20 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Previous Dispatch</p>
                  <p className="mt-3 text-sm leading-6 text-muted">This is the first published stop in this trip thread.</p>
                </div>
              )}

              {adjacentTripPosts.nextPost ? (
                <Link to={`${basePath}/post/${adjacentTripPosts.nextPost.slug}`} className="rounded-2xl border border-border bg-elevated/40 p-5 transition-colors hover:border-brand-primary">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Next Dispatch</p>
                  <h3 className="mt-3 text-lg font-semibold text-foreground">{adjacentTripPosts.nextPost.title}</h3>
                  <p className="mt-2 text-sm text-muted">{formatDate(adjacentTripPosts.nextPost.publishedAt || adjacentTripPosts.nextPost.createdAt)}</p>
                </Link>
              ) : (
                <div className="rounded-2xl border border-dashed border-border bg-elevated/20 p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Next Dispatch</p>
                  <p className="mt-3 text-sm leading-6 text-muted">This is the latest published dispatch in this journey so far.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {relatedPosts.length > 0 && (
          <div className="mt-12 border-t border-border pt-8">
            <div className="mb-6">
              <p className="text-sm uppercase tracking-[0.18em] text-muted">Keep Reading</p>
              <h2 className="mt-2 text-2xl font-semibold text-foreground">Related posts</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {relatedPosts.map((relatedPost) => {
                const relatedExcerpt = getExcerpt(relatedPost.contentJson, relatedPost.excerpt, 120)

                return (
                  <Link key={relatedPost.id} to={`${basePath}/post/${relatedPost.slug}`} className="rounded-2xl border border-border bg-card p-5 transition-colors hover:border-brand-primary">
                    {relatedPost.tripTag && (
                      <div className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">{relatedPost.tripTag}</div>
                    )}
                    <h3 className="text-lg font-semibold text-foreground">{relatedPost.title}</h3>
                    {relatedExcerpt && <p className="mt-3 text-sm leading-6 text-muted">{relatedExcerpt}</p>}
                    <div className="mt-4 text-xs text-muted">{formatDate(relatedPost.publishedAt || relatedPost.createdAt)}</div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
        
        {/* Reactions */}
        {post.slug && <PostReactions slug={post.slug} />}

        {/* Subscribe CTA */}
        <div className="mt-12 border-t border-border pt-8 text-center">
          {ns === 'demo' ? (
            <>
              <p className="mb-2 text-foreground">Want a publication like this?</p>
              <p className="mb-6 text-sm text-muted">Wanderblog gives you everything you need to publish beautifully.</p>
              <Link to="/signup" className="inline-block rounded-full bg-brand-primary px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90">
                Start your publication →
              </Link>
            </>
          ) : (
            <>
              <p className="mb-2 text-foreground">Enjoyed this story?</p>
              <p className="mb-6 text-sm text-muted">Get an email when the next one goes live.</p>
              <SubscribeForm layout="stacked" />
            </>
          )}
        </div>
      </div>
      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-muted">
          <p>{settings.footer_text || `© ${new Date().getFullYear()} ${settings.blog_title}`}</p>
        </div>
      </footer>
    </div>
  )
}

function candidateTripScore(candidate: Post, currentPost: Post): number {
  if (!candidate.tripTag || !currentPost.tripTag) return 0
  return candidate.tripTag.toLowerCase() === currentPost.tripTag.toLowerCase() ? 1 : 0
}
