import { useEffect, useState } from 'react'
import { getPublishedPosts, getSettings } from '../lib/storage'
import { Post, Settings } from '../types'

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function buildRssXml(posts: Post[], settings: Settings, baseUrl: string): string {
  const feedTitle = escapeXml(settings.blog_title || 'Wanderblog')
  const feedLink = `${baseUrl}/demo`
  const feedDescription = escapeXml(`${settings.blog_title || 'Wanderblog'} — travel journal`)
  const now = new Date().toUTCString()

  const items = posts
    .slice(0, 20)
    .map((post) => {
      const postUrl = `${baseUrl}/demo/post/${post.slug}`
      const pubDate = new Date(post.publishedAt || post.createdAt).toUTCString()
      const title = escapeXml(post.title)
      const description = escapeXml(post.excerpt || '')
      const category = post.tripTag ? `<category>${escapeXml(post.tripTag)}</category>` : ''
      const cover = post.coverImageUrl && !post.coverImageUrl.startsWith('data:')
        ? `<enclosure url="${escapeXml(post.coverImageUrl.split('#')[0])}" type="image/jpeg" length="0" />`
        : ''

      return `    <item>
      <title>${title}</title>
      <link>${postUrl}</link>
      <guid isPermaLink="true">${postUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${description}</description>
      ${category}
      ${cover}
    </item>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${feedTitle}</title>
    <link>${feedLink}</link>
    <description>${feedDescription}</description>
    <language>en</language>
    <lastBuildDate>${now}</lastBuildDate>
    <atom:link href="${baseUrl}/rss" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>`
}

export default function RssPage() {
  const [xml, setXml] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const posts = getPublishedPosts()
    const settings = getSettings()
    const baseUrl = window.location.origin
    setXml(buildRssXml(posts, settings, baseUrl))
  }, [])

  const handleCopy = async () => {
    await navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDownload = () => {
    const blob = new Blob([xml], { type: 'application/rss+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'feed.xml'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="mb-8 flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-500">
            <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19.01 7.38 20 6.18 20C4.98 20 4 19.01 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-foreground">RSS Feed</h1>
            <p className="mt-1 text-sm text-muted">
              Subscribe to this blog in any RSS reader by copying the URL below.
            </p>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-3">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-85"
          >
            {copied ? (
              <>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                Copied!
              </>
            ) : (
              <>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
                Copy feed URL
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-brand-primary"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Download feed.xml
          </button>
        </div>

        <div className="rounded-2xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <span className="text-xs font-mono text-muted">{window.location.href}</span>
            <span className="text-xs text-muted">application/rss+xml</span>
          </div>
          <pre className="overflow-x-auto p-5 text-xs leading-relaxed text-muted">
            <code>{xml}</code>
          </pre>
        </div>
      </div>
    </div>
  )
}
