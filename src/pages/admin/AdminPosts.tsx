import { useMemo, useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getPosts, deletePost, formatDate, isPostLive, getSettings } from '../../lib/storage'
import { Post } from '../../types'
import { ContentBlock, TEMPLATE_DEFINITIONS } from '../../components/ContentBuilder'

const ONBOARDING_KEY = 'wanderblog-onboarding-dismissed'

function OnboardingChecklist({ onDismiss }: { onDismiss: () => void }) {
  const settings = getSettings()
  const posts = getPosts()

  const steps = [
    {
      id: 'title',
      label: 'Name your publication',
      done: !!(settings.blog_title && settings.blog_title !== 'Wanderblog' && settings.blog_title !== 'My Blog'),
      action: { label: 'Go to Settings →', href: '/admin/settings' },
    },
    {
      id: 'logo',
      label: 'Add a logo or avatar',
      done: !!(settings.logo_url || settings.about_avatar_url),
      action: { label: 'Go to Settings →', href: '/admin/settings' },
    },
    {
      id: 'post',
      label: 'Write your first post',
      done: posts.length > 0,
      action: null, // handled by the "New Post" button already on this page
    },
    {
      id: 'site',
      label: 'Preview your site',
      done: typeof localStorage !== 'undefined' && localStorage.getItem('wanderblog-previewed-site') === 'true',
      action: { label: 'View site ↗', href: '/site', onClick: () => localStorage.setItem('wanderblog-previewed-site', 'true') },
    },
  ]

  const doneCount = steps.filter(s => s.done).length
  const allDone = doneCount === steps.length
  const pct = Math.round((doneCount / steps.length) * 100)

  return (
    <div className="mb-6 rounded-2xl border border-border bg-card overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-5 pt-5 pb-3">
        <div>
          <h3 className="text-base font-semibold text-foreground">Get your publication ready</h3>
          <p className="text-sm text-muted mt-0.5">{doneCount} of {steps.length} steps complete</p>
        </div>
        <button
          onClick={onDismiss}
          className="shrink-0 rounded-full p-1.5 text-muted hover:text-foreground hover:bg-elevated transition-colors"
          title="Dismiss"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Progress bar */}
      <div className="mx-5 mb-4 h-1.5 rounded-full bg-elevated overflow-hidden">
        <div
          className="h-full rounded-full bg-brand-primary transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      <div className="divide-y divide-border border-t border-border">
        {steps.map((step) => (
          <div key={step.id} className={`flex items-center gap-4 px-5 py-3.5 transition-colors ${step.done ? 'opacity-50' : ''}`}>
            <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
              step.done ? 'border-brand-primary bg-brand-primary' : 'border-border'
            }`}>
              {step.done && (
                <svg className="h-3 w-3 text-background" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
              )}
            </div>
            <span className={`flex-1 text-sm ${step.done ? 'line-through text-muted' : 'text-foreground'}`}>{step.label}</span>
            {!step.done && step.action && (
              step.action.onClick ? (
                <a
                  href={step.action.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={step.action.onClick}
                  className="text-xs text-brand-primary hover:underline shrink-0"
                >
                  {step.action.label}
                </a>
              ) : (
                <Link to={step.action.href} className="text-xs text-brand-primary hover:underline shrink-0">
                  {step.action.label}
                </Link>
              )
            )}
          </div>
        ))}
      </div>

      {allDone && (
        <div className="flex items-center justify-between gap-3 border-t border-border bg-brand-primary/5 px-5 py-3">
          <span className="text-sm text-brand-primary font-medium">🎉 You're all set! Your publication is ready to share.</span>
          <button onClick={onDismiss} className="text-xs text-brand-primary hover:underline shrink-0">Dismiss</button>
        </div>
      )}
    </div>
  )
}

const BLANK_TEMPLATE = {
  name: 'Blank',
  description: 'Start from scratch with an empty canvas.',
  blocks: [] as Partial<ContentBlock>[],
}

const ALL_TEMPLATES = [
  { key: 'blank', ...BLANK_TEMPLATE },
  ...Object.entries(TEMPLATE_DEFINITIONS).map(([key, t]) => ({ key, ...t })),
]

function TemplatePickerModal({ onConfirm, onClose }: { onConfirm: (key: string) => void; onClose: () => void }) {
  const [selected, setSelected] = useState('blank')
  const tpl = ALL_TEMPLATES.find(t => t.key === selected)!

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-3xl rounded-2xl border border-border bg-background shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Choose a template</h2>
            <p className="text-xs text-muted mt-0.5">Pick one to preview — you can always change it later.</p>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted hover:text-foreground hover:bg-elevated transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="grid grid-cols-[220px_minmax(0,1fr)] divide-x divide-border">
          {/* Left: template list */}
          <div className="space-y-1 p-3 overflow-y-auto max-h-[420px]">
            {ALL_TEMPLATES.map(t => (
              <button
                key={t.key}
                onClick={() => setSelected(t.key)}
                className={`w-full rounded-xl px-4 py-3 text-left transition-colors ${
                  selected === t.key ? 'bg-brand-primary/10 border border-brand-primary/30' : 'hover:bg-elevated border border-transparent'
                }`}
              >
                <div className={`text-sm font-medium ${selected === t.key ? 'text-brand-primary' : 'text-foreground'}`}>{t.name}</div>
                <div className="text-xs text-muted mt-0.5 leading-relaxed">{t.description}</div>
              </button>
            ))}
          </div>

          {/* Right: preview */}
          <div className="p-5 overflow-y-auto max-h-[420px]">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">What you'll start with</p>
            {tpl.blocks.length === 0 ? (
              <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted">
                Empty canvas — start writing
              </div>
            ) : (
              <div className="space-y-2">
                {tpl.blocks.map((block, i) => {
                  const typeLabels: Record<string, string> = {
                    heading: `Heading ${(block as any).level === 1 ? '(Title)' : '(Section)'}`,
                    text: 'Paragraph',
                    quote: 'Pull Quote',
                    image: 'Image placeholder — swap in your photo',
                    split: 'Image + Text side by side',
                    list: (block as any).listType === 'numbered' ? 'Numbered list' : 'Bullet list',
                    code: 'Code block',
                    divider: 'Divider',
                  }
                  const label = typeLabels[block.type ?? ''] ?? block.type

                  return (
                    <div key={i} className={`rounded-lg border bg-card overflow-hidden ${
                      block.type === 'quote' ? 'border-l-2 border-l-brand-primary border-border' : 'border-border'
                    }`}>
                      {/* Type label */}
                      <div className="flex items-center gap-1.5 border-b border-border/50 bg-elevated/60 px-3 py-1.5">
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted">{label}</span>
                      </div>
                      {/* Content preview */}
                      <div className="px-3 py-2 text-sm">
                        {block.type === 'image' || block.type === 'split' ? (
                          <div className="flex items-center gap-2 text-xs text-muted italic">
                            <svg className="h-4 w-4 shrink-0 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                            {block.type === 'split'
                              ? (block.content as string)?.slice(0, 70) || 'Your text appears here alongside the photo'
                              : 'Your photo goes here'}
                          </div>
                        ) : block.type === 'divider' ? (
                          <div className="h-px bg-border my-1" />
                        ) : block.type === 'list' ? (
                          <div className="space-y-0.5">
                            {((block as any).items as string[] ?? []).map((item: string, j: number) => (
                              <div key={j} className="text-xs text-muted flex gap-1.5">
                                <span className="opacity-50">{(block as any).listType === 'numbered' ? `${j + 1}.` : '•'}</span>
                                <span>{item}</span>
                              </div>
                            ))}
                          </div>
                        ) : block.type === 'code' ? (
                          <div className="font-mono text-xs text-muted bg-elevated rounded px-2 py-1">// your code here</div>
                        ) : (
                          <span className={`${
                            block.type === 'heading' && (block as any).level === 1 ? 'text-sm font-semibold text-foreground' :
                            block.type === 'heading' ? 'text-sm font-medium text-foreground' :
                            block.type === 'quote' ? 'text-xs text-muted italic' : 'text-xs text-muted'
                          }`}>
                            {(block.content as string)?.slice(0, 80) || <span className="opacity-30">—</span>}
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
          <button onClick={onClose} className="rounded-full border border-border px-5 py-2 text-sm text-muted hover:text-foreground transition-colors">Cancel</button>
          <button
            onClick={() => onConfirm(selected)}
            className="rounded-full bg-brand-primary px-6 py-2 text-sm font-medium text-background hover:opacity-90 transition-opacity"
          >
            Use {tpl.name} →
          </button>
        </div>
      </div>
    </div>
  )
}

function blocksToMarkdown(contentJson: string): string {
  try {
    const blocks: ContentBlock[] = JSON.parse(contentJson || '[]')
    return blocks.map((block) => {
      switch (block.type) {
        case 'heading': return `${'#'.repeat((block as any).level ?? 2)} ${block.content}\n`
        case 'text': return `${block.content}\n`
        case 'quote': return `> ${block.content}\n`
        case 'image': return `![${(block as any).caption || ''}](${block.content})\n`
        case 'divider': return `---\n`
        case 'list': {
          const items: string[] = (block as any).items ?? []
          const bullet = (block as any).listType === 'numbered' ? (i: number) => `${i + 1}.` : () => '-'
          return items.map((item, i) => `${bullet(i)} ${item}`).join('\n') + '\n'
        }
        case 'table': {
          const headers: string[] = (block as any).tableHeaders ?? []
          const rows: string[][] = (block as any).tableRows ?? []
          if (!headers.length) return ''
          const head = `| ${headers.join(' | ')} |`
          const sep = `| ${headers.map(() => '---').join(' | ')} |`
          const body = rows.map((r) => `| ${r.join(' | ')} |`).join('\n')
          return `${head}\n${sep}\n${body}\n`
        }
        case 'video': return `[Video](${block.content})\n`
        default: return block.content ? `${block.content}\n` : ''
      }
    }).join('\n')
  } catch {
    return ''
  }
}

function exportPost(post: Post) {
  const frontmatter = [
    '---',
    `title: "${post.title.replace(/"/g, '\\"')}"`,
    `slug: "${post.slug}"`,
    post.tripTag ? `trip: "${post.tripTag}"` : null,
    `status: ${post.status}`,
    `date: "${new Date(post.publishedAt || post.createdAt).toISOString()}"`,
    post.excerpt ? `excerpt: "${post.excerpt.replace(/"/g, '\\"')}"` : null,
    '---',
  ].filter(Boolean).join('\n')

  const body = blocksToMarkdown(post.contentJson)
  const markdown = `${frontmatter}\n\n# ${post.title}\n\n${body}`
  const blob = new Blob([markdown], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${post.slug}.md`
  a.click()
  URL.revokeObjectURL(url)
}

export default function AdminPosts() {
  const [searchParams] = useSearchParams()
  const [posts, setPosts] = useState<Post[]>([])
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') ?? '')
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'published' | 'drafts'>('newest')
  const [showTemplatePicker, setShowTemplatePicker] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(() => {
    if (typeof localStorage === 'undefined') return false
    if (localStorage.getItem(ONBOARDING_KEY) === 'true') return false
    const settings = getSettings()
    const hasPosts = getPosts().length > 0
    // Hide if they have posts AND have named their blog — looks like an active user
    if (hasPosts && settings.blog_title && settings.blog_title !== 'My Blog') return false
    return true
  })
  const navigate = useNavigate()

  const handleDismissOnboarding = () => {
    localStorage.setItem(ONBOARDING_KEY, 'true')
    setShowOnboarding(false)
  }

  const handleNewPost = (templateKey: string) => {
    setShowTemplatePicker(false)
    if (templateKey === 'blank') {
      navigate('/admin/posts/new')
    } else {
      navigate(`/admin/posts/new?template=${templateKey}`)
    }
  }

  useEffect(() => {
    setPosts(getPosts())
  }, [])

  const filteredPosts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase()
    let result = normalizedQuery
      ? posts.filter((post) => (
          post.title.toLowerCase().includes(normalizedQuery)
          || (post.tripTag || '').toLowerCase().includes(normalizedQuery)
          || post.status.toLowerCase().includes(normalizedQuery)
        ))
      : [...posts]

    if (sortBy === 'newest') result.sort((a, b) => (b.publishedAt || b.createdAt) - (a.publishedAt || a.createdAt))
    else if (sortBy === 'oldest') result.sort((a, b) => (a.publishedAt || a.createdAt) - (b.publishedAt || b.createdAt))
    else if (sortBy === 'published') result = result.filter(p => p.status === 'published').concat(result.filter(p => p.status !== 'published'))
    else if (sortBy === 'drafts') result = result.filter(p => p.status === 'draft').concat(result.filter(p => p.status !== 'draft'))

    return result
  }, [posts, searchQuery, sortBy])

  const handleDelete = (id: string) => {
    if (confirm('Delete this post? This cannot be undone.')) {
      deletePost(id)
      setPosts(getPosts())
    }
  }

  if (posts.length === 0) {
    return (
      <div>
        {showTemplatePicker && <TemplatePickerModal onConfirm={handleNewPost} onClose={() => setShowTemplatePicker(false)} />}
        {showOnboarding && <OnboardingChecklist onDismiss={handleDismissOnboarding} />}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-foreground">Your Posts</h2>
          <button
            onClick={() => setShowTemplatePicker(true)}
            className="px-4 py-2 rounded-full bg-brand-primary text-background font-medium hover:opacity-90 transition-opacity"
          >
            + New Post
          </button>
        </div>
        
        <div className="p-12 text-center bg-card rounded-xl border border-border">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-xl font-semibold text-foreground mb-2">
            No posts yet
          </h3>
          <p className="text-muted mb-6">
            Create your first travel story to get started
          </p>
          <button
            onClick={() => setShowTemplatePicker(true)}
            className="inline-block px-6 py-3 rounded-full bg-brand-primary text-background font-medium hover:opacity-90 transition-opacity"
          >
            Create First Post
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      {showTemplatePicker && <TemplatePickerModal onConfirm={handleNewPost} onClose={() => setShowTemplatePicker(false)} />}
      {showOnboarding && <OnboardingChecklist onDismiss={handleDismissOnboarding} />}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Your Posts</h2>
          <p className="mt-1 text-sm text-muted">Search drafts and published stories by title, trip, or status.</p>
        </div>
        <button
          onClick={() => setShowTemplatePicker(true)}
          className="px-4 py-2 rounded-full bg-brand-primary text-background font-medium hover:opacity-90 transition-opacity"
        >
          + New Post
        </button>
      </div>

      <div className="mb-4 rounded-xl border border-border bg-card p-4">
        <div className="flex gap-3">
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search posts"
            className="min-w-0 flex-1 rounded-lg border border-border bg-elevated px-4 py-3 text-foreground outline-none transition-colors focus:border-brand-primary"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-lg border border-border bg-elevated px-3 py-3 text-sm text-foreground outline-none transition-colors focus:border-brand-primary [color-scheme:dark]"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="published">Published first</option>
            <option value="drafts">Drafts first</option>
          </select>
        </div>
      </div>
      
      <div className="space-y-2">
        {filteredPosts.length === 0 && (
          <div className="rounded-xl border border-border bg-card px-6 py-10 text-center text-sm text-muted">
            No posts match this search.
          </div>
        )}

        {filteredPosts.map(post => (
          <div 
            key={post.id}
            className="p-4 bg-card rounded-lg border border-border hover:border-brand-primary transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-foreground">
                  {post.title}
                </h3>
                <p className="text-sm text-muted">
                  {post.status === 'published'
                    ? isPostLive(post)
                      ? `Published ${formatDate(post.publishedAt!)}`
                      : `Scheduled for ${formatDate(post.publishedAt || post.scheduledFor || post.createdAt)}`
                    : post.scheduledFor
                      ? `Draft • Scheduled for ${formatDate(post.scheduledFor)}`
                      : `Draft • Created ${formatDate(post.createdAt)}`
                  }
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                {post.status === 'published' && isPostLive(post) && (
                  <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-500 text-xs font-medium">
                    Live
                  </span>
                )}
                {post.status === 'published' && !isPostLive(post) && (
                  <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-medium">
                    Scheduled
                  </span>
                )}
                {post.status === 'draft' && (
                  <span className="px-3 py-1 rounded-full bg-muted/20 text-muted text-xs font-medium">
                    Draft
                  </span>
                )}
                
                <Link 
                  to={`/admin/posts/${post.id}/edit`}
                  className="px-4 py-2 text-sm text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-colors"
                >
                  Edit
                </Link>

                <Link
                  to={`/preview/${post.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 text-sm text-foreground hover:bg-elevated rounded-lg transition-colors"
                >
                  Preview
                </Link>

                <button
                  onClick={() => exportPost(post)}
                  className="px-4 py-2 text-sm text-foreground hover:bg-elevated rounded-lg transition-colors"
                  title="Download as Markdown"
                >
                  Export .md
                </button>
                
                <button
                  onClick={() => handleDelete(post.id)}
                  className="px-4 py-2 text-sm text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
