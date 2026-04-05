import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ContentRenderer from '../components/ContentRenderer'
import { ContentBlock } from '../components/ContentBuilder'
import { formatDate, getExcerpt, getPost, estimateReadTime } from '../lib/storage'
import { Post, Settings } from '../types'

export default function PreviewPostPage({ settings }: { settings: Settings }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [post, setPost] = useState<Post | null>(null)
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([])

  useEffect(() => {
    if (!id) {
      navigate('/admin')
      return
    }

    const foundPost = getPost(id)
    if (!foundPost) {
      navigate('/admin')
      return
    }

    setPost(foundPost)

    try {
      setContentBlocks(JSON.parse(foundPost.contentJson || '[]'))
    } catch {
      setContentBlocks([])
    }
  }, [id, navigate])

  if (!post) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted">Loading preview...</p>
      </div>
    )
  }

  const imageUrl = post.coverImageUrl?.split('#')[0]
  const imagePosition = post.coverImageUrl?.includes('#position=')
    ? decodeURIComponent(post.coverImageUrl.split('#position=')[1])
    : 'center center'
  const excerpt = getExcerpt(post.contentJson, post.excerpt)

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-background/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-primary">Preview</div>
            <div className="mt-1 text-sm text-muted">This draft is only visible in your local admin flow.</div>
          </div>
          <div className="flex gap-3">
            <Link to={post.status === 'published' ? `/demo/post/${post.slug}` : `/admin/posts/${post.id}/edit`} className="rounded-full border border-border px-4 py-2 text-sm text-foreground transition-colors hover:bg-elevated">
              {post.status === 'published' ? 'View Live' : 'Back to Editor'}
            </Link>
            <Link to="/admin" className="rounded-full bg-brand-primary px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90">
              Admin
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-8 rounded-2xl border border-border bg-card p-6">
          <p className="text-sm text-muted">{settings.blog_title}</p>
          <h1 className="mt-2 text-4xl font-semibold text-foreground">{post.title}</h1>
          {excerpt && <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted">{excerpt}</p>}
          <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted">
            <span>{post.status === 'published' ? 'Published preview' : 'Draft preview'}</span>
            <span>•</span>
            <span>{formatDate(post.publishedAt || post.createdAt)}</span>
            <span>•</span>
            <span>{estimateReadTime(post.contentJson)} min read</span>
            {post.tripTag && (
              <>
                <span>•</span>
                <span>{post.tripTag}</span>
              </>
            )}
          </div>
        </div>

        {imageUrl && (
          <div className="mb-10 overflow-hidden rounded-3xl border border-border">
            <div className="h-[420px] w-full bg-cover bg-center" style={{ backgroundImage: `url(${imageUrl})`, backgroundPosition: imagePosition }} />
          </div>
        )}

        <div className="rounded-2xl border border-border bg-card p-6 md:p-10">
          <ContentRenderer blocks={contentBlocks} />
        </div>
      </main>
    </div>
  )
}