import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import ContentBuilder, { BlockType, BuilderCommand, ContentBlock, SNIPPET_DEFINITIONS, TEMPLATE_DEFINITIONS, TemplateKey } from '../../components/ContentBuilder'
import { generateSlug, getPost, getTrips, savePost, uniquePostSlug } from '../../lib/storage'
import { Post } from '../../types'

const APP_MENUS = ['File', 'Edit', 'Insert', 'Layout', 'View', 'Window', 'Help'] as const
const AUTOSAVE_INTERVAL_MS = 30000

type AppMenu = typeof APP_MENUS[number]
type CanvasWidth = 'compact' | 'standard' | 'wide'
type BuilderCommandInput = BuilderCommand extends infer Command
  ? Command extends { nonce: number }
    ? Omit<Command, 'nonce'>
    : never
  : never

const INSERT_MENU_ITEMS: Array<{ label: string; blockType: BlockType }> = [
  { label: 'Paragraph', blockType: 'text' },
  { label: 'Heading', blockType: 'heading' },
  { label: 'Image', blockType: 'image' },
  { label: 'Quote', blockType: 'quote' },
  { label: 'List', blockType: 'list' },
  { label: 'Divider', blockType: 'divider' },
  { label: 'Video', blockType: 'video' },
  { label: 'Code', blockType: 'code' },
  { label: 'Button', blockType: 'button' },
  { label: 'Link', blockType: 'link' },
  { label: 'Gallery', blockType: 'gallery' },
  { label: 'Spacer', blockType: 'spacer' },
]

type MenuEntry =
  | { type: 'action'; label: string; description?: string; onSelect: () => void; active?: boolean; danger?: boolean }
  | { type: 'separator' }

const SNIPPET_CATEGORIES = Array.from(new Set(SNIPPET_DEFINITIONS.map(s => s.category)))

function SnippetPickerModal({
  onInsert,
  onClose,
}: {
  onInsert: (blocks: ContentBlock['id'] extends string ? any[] : any[]) => void
  onClose: () => void
}) {
  const [selected, setSelected] = useState(SNIPPET_DEFINITIONS[0])

  const typeLabel = (block: { type?: string; level?: number; listType?: string }) => {
    if (block.type === 'heading') return block.level === 1 ? 'Title' : block.level === 3 ? 'Sub-heading' : 'Heading'
    if (block.type === 'list') return block.listType === 'numbered' ? 'Numbered list' : 'Bullet list'
    if (block.type === 'quote') return 'Callout'
    if (block.type === 'table') return 'Info table'
    if (block.type === 'split') return 'Image + Text'
    if (block.type === 'divider') return 'Divider'
    if (block.type === 'button') return 'Button'
    if (block.type === 'text') return 'Paragraph'
    return block.type ?? 'Block'
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-2xl rounded-2xl border border-border bg-background shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Insert a snippet</h2>
            <p className="text-xs text-muted mt-0.5">Pre-built blocks added to the end of your post.</p>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-muted hover:text-foreground hover:bg-elevated transition-colors">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="grid grid-cols-[180px_minmax(0,1fr)] divide-x divide-border">
          {/* Left: category tabs + snippet list */}
          <div className="overflow-y-auto max-h-[420px]">
            {SNIPPET_CATEGORIES.map(cat => (
              <div key={cat}>
                <div className="px-4 pt-3 pb-1 text-[10px] font-bold uppercase tracking-widest text-muted">{cat}</div>
                {SNIPPET_DEFINITIONS.filter(s => s.category === cat).map(snippet => (
                  <button
                    key={snippet.name}
                    onClick={() => { setSelected(snippet) }}
                    className={`w-full px-4 py-2.5 text-left transition-colors ${
                      selected.name === snippet.name
                        ? 'bg-brand-primary/10 border-r-2 border-r-brand-primary'
                        : 'hover:bg-elevated'
                    }`}
                  >
                    <div className={`text-sm font-medium ${selected.name === snippet.name ? 'text-brand-primary' : 'text-foreground'}`}>{snippet.name}</div>
                    <div className="text-xs text-muted leading-snug mt-0.5">{snippet.description}</div>
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* Right: block preview */}
          <div className="p-5 overflow-y-auto max-h-[420px]">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-muted">Blocks that will be added</p>
            <div className="space-y-2">
              {selected.blocks.map((block, i) => (
                <div key={i} className="rounded-lg border border-border bg-card overflow-hidden">
                  <div className="flex items-center gap-1.5 border-b border-border/50 bg-elevated/60 px-3 py-1">
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted">{typeLabel(block)}</span>
                  </div>
                  <div className="px-3 py-2">
                    {block.type === 'table' ? (
                      <div className="space-y-0.5">
                        {(block.tableHeaders ?? []).map((h: string, j: number) => (
                          <div key={j} className="text-xs text-muted flex gap-2">
                            <span className="font-medium text-foreground w-20 shrink-0">{h}</span>
                            <span className="opacity-40">{(block.tableRows ?? [])[j]?.[1] || '—'}</span>
                          </div>
                        ))}
                      </div>
                    ) : block.type === 'list' ? (
                      <div className="space-y-0.5">
                        {((block.items ?? []) as string[]).slice(0, 4).map((item: string, j: number) => (
                          <div key={j} className="text-xs text-muted flex gap-1.5">
                            <span className="opacity-50">{block.listType === 'numbered' ? `${j + 1}.` : '•'}</span>
                            <span>{item}</span>
                          </div>
                        ))}
                        {(block.items?.length ?? 0) > 4 && <div className="text-xs text-muted opacity-40">+{(block.items?.length ?? 0) - 4} more…</div>}
                      </div>
                    ) : block.type === 'divider' ? (
                      <div className="h-px bg-border my-1" />
                    ) : block.type === 'split' ? (
                      <div className="flex items-center gap-2 text-xs text-muted italic">
                        <svg className="h-4 w-4 shrink-0 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                        <span>{(block.content as string)?.slice(0, 60) || 'Image alongside your text'}</span>
                      </div>
                    ) : block.type === 'button' ? (
                      <span className="inline-block rounded-full bg-brand-primary/20 text-brand-primary px-3 py-1 text-xs font-medium">{block.content as string || 'Button'}</span>
                    ) : (
                      <span className={`${
                        block.type === 'heading' && (block as any).level <= 2 ? 'text-sm font-semibold text-foreground' :
                        block.type === 'heading' ? 'text-xs font-semibold text-foreground' :
                        block.type === 'quote' ? 'text-xs text-muted italic' : 'text-xs text-muted'
                      }`}>
                        {(block.content as string)?.slice(0, 90) || <span className="opacity-30">—</span>}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-border px-6 py-4">
          <button onClick={onClose} className="rounded-full border border-border px-5 py-2 text-sm text-muted hover:text-foreground transition-colors">Cancel</button>
          <button
            onClick={() => { onInsert(selected.blocks); onClose() }}
            className="rounded-full bg-brand-primary px-6 py-2 text-sm font-medium text-background hover:opacity-90 transition-opacity"
          >
            Insert {selected.name} →
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminPostEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const isEditing = !!id
  const postIdRef = useRef(id ?? crypto.randomUUID())
  const saveInFlightRef = useRef(false)
  const hasHydratedRef = useRef(false)
  const lastPersistedSnapshotRef = useRef('')

  const [title, setTitle] = useState('')
  const [coverImageUrl, setCoverImageUrl] = useState('')
  const [imagePosition, setImagePosition] = useState('center center')
  const [excerpt, setExcerpt] = useState('')
  const [scheduledPublishAt, setScheduledPublishAt] = useState('')
  const [tripTag, setTripTag] = useState('')
  const [contentBlocks, setContentBlocks] = useState<ContentBlock[]>([])
  const [postStatus, setPostStatus] = useState<'draft' | 'published'>('draft')
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [createdAt, setCreatedAt] = useState(() => Date.now())
  const [publishedAt, setPublishedAt] = useState<number | undefined>(undefined)
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [lastAutosavedAt, setLastAutosavedAt] = useState<number | null>(null)
  const [openMenu, setOpenMenu] = useState<AppMenu | null>(null)
  const [builderCommand, setBuilderCommand] = useState<BuilderCommand | null>(null)
  const [showSidebar, setShowSidebar] = useState(true)
  const [canvasWidth, setCanvasWidth] = useState<CanvasWidth>('standard')
  const [focusMode, setFocusMode] = useState(false)
  const [showHelpPanel, setShowHelpPanel] = useState(false)
  const [showSnippetPicker, setShowSnippetPicker] = useState(false)
  const menuBarRef = useRef<HTMLDivElement | null>(null)

  const trips = getTrips()

  const dispatchBuilderCommand = useCallback((command: BuilderCommandInput) => {
    setBuilderCommand({ ...command, nonce: Date.now() })
    setOpenMenu(null)
  }, [])

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!menuBarRef.current?.contains(event.target as Node)) {
        setOpenMenu(null)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [])

  useEffect(() => {
    if (!isEditing) return

    const post = getPost(id)
    if (!post) return

    setTitle(post.title)
    setCoverImageUrl(post.coverImageUrl || '')
    setExcerpt(post.excerpt || '')
    setScheduledPublishAt(post.scheduledFor ? toDateTimeLocalValue(post.scheduledFor) : '')
    setTripTag(post.tripTag || '')
    setPostStatus(post.status)
    setCreatedAt(post.createdAt)
    setPublishedAt(post.publishedAt)

    try {
      const parsed = JSON.parse(post.contentJson || '[]')
      if (parsed.length > 0 && parsed[0].width !== undefined) {
        setContentBlocks(parsed)
      } else {
        setContentBlocks([])
      }
    } catch {
      setContentBlocks([])
    }

    const url = post.coverImageUrl || ''
    if (url.includes('#position=')) {
      const pos = url.split('#position=')[1]
      setImagePosition(pos)
    }

    lastPersistedSnapshotRef.current = JSON.stringify({
      title: post.title,
      coverImageUrl: post.coverImageUrl || '',
      excerpt: post.excerpt || '',
      scheduledPublishAt: post.scheduledFor || null,
      tripTag: post.tripTag || '',
      contentJson: post.contentJson || '[]',
      status: post.status,
    })
    hasHydratedRef.current = true
  }, [id, isEditing])

  useEffect(() => {
    if (isEditing) return

    const templateKey = searchParams.get('template')
    const templateDef = templateKey ? TEMPLATE_DEFINITIONS[templateKey] : null
    if (templateDef) {
      const blocks = templateDef.blocks.map(b => ({
        id: crypto.randomUUID(),
        type: 'text',
        content: '',
        width: 'full',
        ...b,
      })) as ContentBlock[]
      setContentBlocks(blocks)
      lastPersistedSnapshotRef.current = JSON.stringify({
        title: '',
        coverImageUrl: '',
        excerpt: '',
        scheduledPublishAt: null,
        tripTag: '',
        contentJson: JSON.stringify(blocks),
        status: 'draft',
      })
    } else {
      lastPersistedSnapshotRef.current = JSON.stringify({
        title: '',
        coverImageUrl: '',
        excerpt: '',
        scheduledPublishAt: null,
        tripTag: '',
        contentJson: '[]',
        status: 'draft',
      })
    }
    hasHydratedRef.current = true
  }, [isEditing]) // eslint-disable-line react-hooks/exhaustive-deps

  const finalCoverUrl = useMemo(() => {
    if (!coverImageUrl) return undefined
    return imagePosition !== 'center center'
      ? `${coverImageUrl.split('#')[0]}#position=${encodeURIComponent(imagePosition)}`
      : coverImageUrl.split('#')[0]
  }, [coverImageUrl, imagePosition])

  const currentSnapshot = useMemo(() => JSON.stringify({
    title,
    coverImageUrl: finalCoverUrl || '',
    excerpt,
    scheduledPublishAt: scheduledPublishAt || null,
    tripTag,
    contentJson: JSON.stringify(contentBlocks),
    status: postStatus,
  }), [contentBlocks, excerpt, finalCoverUrl, postStatus, scheduledPublishAt, title, tripTag])

  const isDocumentEmpty = useMemo(() => {
    const hasBodyContent = contentBlocks.some((block) => {
      if (block.type === 'list') {
        return (block.items || []).some((item) => item.trim().length > 0)
      }

      if (block.type === 'gallery') {
        return (block.items || []).length > 0
      }

      return (block.content || '').trim().length > 0
    })

    return !title.trim() && !tripTag.trim() && !finalCoverUrl && !hasBodyContent
  }, [contentBlocks, finalCoverUrl, title, tripTag])

  useEffect(() => {
    if (!hasHydratedRef.current) return
    setHasUnsavedChanges(currentSnapshot !== lastPersistedSnapshotRef.current)
  }, [currentSnapshot])

  const persistPost = useCallback(async (
    newStatus: 'draft' | 'published',
    options?: { navigateAfterSave?: boolean; autosave?: boolean },
  ) => {
    if (saveInFlightRef.current) {
      return false
    }

    saveInFlightRef.current = true
    setIsSaving(true)
    setSaveError(null)
    const previousStatus = postStatus
    setPostStatus(newStatus)

    const post: Post = {
      id: postIdRef.current,
      title,
      slug: uniquePostSlug(generateSlug(title), postIdRef.current),
      coverImageUrl: finalCoverUrl,
      excerpt: excerpt.trim() || undefined,
      contentJson: JSON.stringify(contentBlocks),
      status: newStatus,
      tripTag: tripTag || undefined,
      createdAt,
      publishedAt: newStatus === 'published'
        ? resolvePublishedAtTimestamp(scheduledPublishAt, publishedAt)
        : publishedAt,
      scheduledFor: scheduledPublishAt ? new Date(scheduledPublishAt).getTime() : undefined,
    }

    try {
      await savePost(post)
      lastPersistedSnapshotRef.current = JSON.stringify({
        title: post.title,
        coverImageUrl: post.coverImageUrl || '',
        excerpt: post.excerpt || '',
        scheduledPublishAt: post.scheduledFor || null,
        tripTag: post.tripTag || '',
        contentJson: post.contentJson,
        status: post.status,
      })
      setHasUnsavedChanges(false)

      if (newStatus === 'published' && !publishedAt) {
        setPublishedAt(post.publishedAt)
      }

      if (options?.autosave) {
        setLastAutosavedAt(Date.now())
      }

      if (options?.navigateAfterSave !== false) {
        navigate('/admin')
      }

      return true
    } catch (error) {
      setPostStatus(previousStatus)
      setSaveError(error instanceof Error ? error.message : 'Could not save this post.')
      return false
    } finally {
      saveInFlightRef.current = false
      setIsSaving(false)
    }
  }, [contentBlocks, createdAt, excerpt, finalCoverUrl, navigate, postStatus, publishedAt, scheduledPublishAt, title, tripTag])

  const handleSave = useCallback(async (newStatus: 'draft' | 'published') => {
    await persistPost(newStatus)
  }, [persistPost])

  useEffect(() => {
    if (!hasHydratedRef.current || postStatus !== 'draft' || !hasUnsavedChanges || isDocumentEmpty) {
      return
    }

    const timer = window.setInterval(() => {
      void persistPost('draft', { navigateAfterSave: false, autosave: true })
    }, AUTOSAVE_INTERVAL_MS)

    return () => {
      window.clearInterval(timer)
    }
  }, [hasUnsavedChanges, isDocumentEmpty, persistPost, postStatus])

  const saveDraft = () => {
    void handleSave('draft')
  }

  const openPreview = useCallback(async () => {
    const saved = await persistPost('draft', { navigateAfterSave: false })
    if (saved) {
      window.open(`/preview/${postIdRef.current}`, '_blank', 'noopener,noreferrer')
    }
  }, [persistPost])

  const publish = () => {
    void handleSave('published')
  }

  const canvasWidthClass = useMemo(() => {
    if (focusMode) return 'max-w-4xl'
    if (canvasWidth === 'compact') return 'max-w-3xl'
    if (canvasWidth === 'wide') return 'max-w-6xl'
    return 'max-w-5xl'
  }, [canvasWidth, focusMode])

  const menuItems = useMemo<Record<AppMenu, MenuEntry[]>>(() => ({
    File: [
      { type: 'action', label: 'Save Draft', description: 'Store this post without publishing it.', onSelect: saveDraft },
      { type: 'action', label: 'Preview', description: 'Save the draft and open a preview tab.', onSelect: () => { void openPreview() } },
      { type: 'action', label: 'Publish', description: 'Publish this post now.', onSelect: publish },
      { type: 'separator' },
      { type: 'action', label: 'Close Editor', description: 'Return to the admin dashboard.', onSelect: () => navigate('/admin') },
    ],
    Edit: [
      { type: 'action', label: 'Duplicate Selected Section', description: 'Copy the currently active section.', onSelect: () => dispatchBuilderCommand({ type: 'duplicateActive' }) },
      { type: 'action', label: 'Delete Selected Section', description: 'Remove the currently active section.', onSelect: () => dispatchBuilderCommand({ type: 'deleteActive' }), danger: true },
    ],
    Insert: [
      ...INSERT_MENU_ITEMS.map<MenuEntry>((item) => ({
        type: 'action',
        label: item.label,
        description: `Insert a ${item.label.toLowerCase()} section.`,
        onSelect: () => dispatchBuilderCommand({ type: 'insert', blockType: item.blockType }),
      })),
      { type: 'separator' },
      { type: 'action', label: 'Snippets…', description: 'Insert a pre-built block or set of blocks.', onSelect: () => { setShowSnippetPicker(true); setOpenMenu(null) } },
      { type: 'separator' },
      { type: 'action', label: 'Show Templates', description: 'Open preset writing layouts.', onSelect: () => dispatchBuilderCommand({ type: 'toggleTemplates', open: true }) },
      ...Object.entries(TEMPLATE_DEFINITIONS).map<MenuEntry>(([key, template]) => ({
        type: 'action',
        label: template.name,
        description: template.description,
        onSelect: () => dispatchBuilderCommand({ type: 'loadTemplate', templateKey: key as TemplateKey }),
      })),
    ],
    Layout: [
      { type: 'action', label: 'Selected Section Full Width', description: 'Make the active section span the full canvas.', onSelect: () => dispatchBuilderCommand({ type: 'setActiveWidth', width: 'full' }) },
      { type: 'action', label: 'Selected Section Half Width', description: 'Make the active section half width.', onSelect: () => dispatchBuilderCommand({ type: 'setActiveWidth', width: 'half' }) },
      { type: 'action', label: 'Selected Section Third Width', description: 'Make the active section one third width.', onSelect: () => dispatchBuilderCommand({ type: 'setActiveWidth', width: 'third' }) },
      { type: 'separator' },
      { type: 'action', label: 'Compact Canvas', description: 'Use a narrower writing area.', onSelect: () => { setCanvasWidth('compact'); setOpenMenu(null) }, active: canvasWidth === 'compact' },
      { type: 'action', label: 'Standard Canvas', description: 'Use the default writing area.', onSelect: () => { setCanvasWidth('standard'); setOpenMenu(null) }, active: canvasWidth === 'standard' },
      { type: 'action', label: 'Wide Canvas', description: 'Use a wider writing area.', onSelect: () => { setCanvasWidth('wide'); setOpenMenu(null) }, active: canvasWidth === 'wide' },
    ],
    View: [
      { type: 'action', label: focusMode ? 'Exit Focus Mode' : 'Enter Focus Mode', description: 'Reduce surrounding chrome and focus on the document.', onSelect: () => { setFocusMode((current) => !current); setOpenMenu(null) }, active: focusMode },
      { type: 'action', label: showHelpPanel ? 'Hide Editor Notes' : 'Show Editor Notes', description: 'Toggle the quick help panel.', onSelect: () => { setShowHelpPanel((current) => !current); setOpenMenu(null) }, active: showHelpPanel },
    ],
    Window: [
      { type: 'action', label: showSidebar ? 'Hide Sidebar' : 'Show Sidebar', description: 'Toggle document settings and cover controls.', onSelect: () => { setShowSidebar((current) => !current); setOpenMenu(null) }, active: showSidebar && !focusMode },
    ],
    Help: [
      { type: 'action', label: 'Open Editor Notes', description: 'See where save, insert, and layout tools now live.', onSelect: () => { setShowHelpPanel(true); setOpenMenu(null) } },
    ],
  }), [canvasWidth, dispatchBuilderCommand, focusMode, navigate, openPreview, publish, saveDraft, showHelpPanel, showSidebar])

  const wordCount = useMemo(() => {
    return contentBlocks.reduce((count, block) => {
      if (block.type === 'list') {
        return count + (block.items || []).join(' ').split(/\s+/).filter(Boolean).length
      }
      return count + (block.content || '').split(/\s+/).filter(Boolean).length
    }, title.split(/\s+/).filter(Boolean).length)
  }, [contentBlocks, title])

  const saveStatusText = useMemo(() => {
    if (isSaving) return 'Saving changes...'
    if (saveError) return 'Save failed. Review the message below.'
    if (hasUnsavedChanges) return postStatus === 'draft' ? 'Unsaved draft changes. Autosave runs every 30 seconds.' : 'Unpublished changes. Use Publish to update the live post.'
    if (lastAutosavedAt) return `Draft autosaved at ${new Date(lastAutosavedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.`
    return postStatus === 'draft' ? 'Draft autosave runs every 30 seconds.' : 'Use File, Insert, Layout, and Window menus for editor actions.'
  }, [hasUnsavedChanges, isSaving, lastAutosavedAt, postStatus, saveError])

  return (
    <div className="flex min-h-[calc(100vh-73px)] flex-col bg-[#17171b]">
      {showSnippetPicker && (
        <SnippetPickerModal
          onInsert={(blocks) => dispatchBuilderCommand({ type: 'insertSnippet', snippetBlocks: blocks })}
          onClose={() => setShowSnippetPicker(false)}
        />
      )}
      <div className="border-b border-white/10 bg-[#202025]">
        <div ref={menuBarRef} className="flex items-center justify-between gap-4 overflow-visible px-5 py-2 text-xs text-muted">
          <div className="flex items-center gap-1.5 whitespace-nowrap overflow-visible">
            {APP_MENUS.map((menu) => (
              <div key={menu} className="relative overflow-visible">
                <button
                  type="button"
                  onClick={() => setOpenMenu((current) => current === menu ? null : menu)}
                  className={`rounded-md px-2.5 py-1.5 transition-colors ${openMenu === menu ? 'bg-elevated text-foreground' : 'hover:bg-elevated hover:text-foreground'}`}
                >
                  {menu}
                </button>

                {openMenu === menu && (
                  <div className="absolute left-0 top-full z-[100] mt-2 w-72 rounded-xl border border-white/10 bg-[#26262d] p-2 shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
                    {menuItems[menu].map((item, index) => (
                      item.type === 'separator' ? (
                        <div key={`${menu}-separator-${index}`} className="my-2 border-t border-white/10" />
                      ) : (
                        <button
                          key={`${menu}-${item.label}`}
                          type="button"
                          onClick={item.onSelect}
                          className={`flex w-full items-start justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${item.danger ? 'hover:bg-red-500/10' : 'hover:bg-white/5'} ${item.active ? 'bg-white/5' : ''}`}
                        >
                          <span>
                            <span className={`block text-sm ${item.danger ? 'text-red-400' : 'text-foreground'}`}>{item.label}</span>
                            {item.description && (
                              <span className="mt-1 block text-xs text-muted">{item.description}</span>
                            )}
                          </span>
                          {item.active && <span className="pt-0.5 text-xs text-brand-primary">Active</span>}
                        </button>
                      )
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate('/admin')}
            className="rounded-md px-2.5 py-1.5 transition-colors hover:bg-elevated hover:text-foreground"
          >
            Close Editor
          </button>
        </div>

        <div className="border-t border-white/10 bg-[#202025] px-5 py-3">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-foreground">
                {isEditing ? 'Editing Post' : 'New Post'}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-foreground">
                {postStatus === 'published' ? 'Published' : 'Draft'}
              </span>
              <span className="text-muted">{wordCount} words · {Math.max(1, Math.ceil(wordCount / 200))} min read</span>
            </div>

            <div className="text-xs text-muted">
              {saveStatusText}
            </div>
          </div>

          {saveError && (
            <div className="mt-3 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {saveError}
            </div>
          )}

          {showHelpPanel && (
            <div className="mt-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-muted">
              File handles save and publish. Insert handles sections and templates. Layout controls selected section width and canvas width. Window toggles the sidebar. View controls focus mode.
            </div>
          )}
        </div>
      </div>

      <div className={`grid min-h-0 flex-1 ${showSidebar && !focusMode ? 'xl:grid-cols-[260px_minmax(0,1fr)]' : 'grid-cols-1'}`}>
        {showSidebar && !focusMode && (
        <aside className="border-r border-white/10 bg-[#1c1c21] px-4 py-5">
          <div className="space-y-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">Document</p>
              <div className="mt-2 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <p className="text-sm font-medium text-foreground">{title || 'Untitled Post'}</p>
                <p className="mt-1 text-xs text-muted">Slug: {title ? generateSlug(title) : 'untitled-post'}</p>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Schedule Publish
              </label>
              <input
                type="datetime-local"
                value={scheduledPublishAt}
                onChange={(event) => setScheduledPublishAt(event.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-brand-primary"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-muted">
                <span>Leave empty to publish immediately.</span>
                {scheduledPublishAt && (
                  <button
                    type="button"
                    onClick={() => setScheduledPublishAt('')}
                    className="text-red-400 transition-colors hover:text-red-300"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Excerpt
              </label>
              <textarea
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
                placeholder="Optional summary for cards and previews"
                className="min-h-[88px] w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-brand-primary"
              />
              <p className="mt-2 text-xs text-muted">Leave this blank to auto-generate from the first paragraph.</p>
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Trip Tag
              </label>
              {trips.length > 0 ? (
                <select
                  value={tripTag}
                  onChange={(event) => setTripTag(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-brand-primary"
                >
                  <option value="">— No trip —</option>
                  {trips.map((trip) => (
                    <option key={trip.id} value={trip.name}>{trip.name}</option>
                  ))}
                </select>
              ) : (
                <p className="text-xs text-muted">
                  No trips yet.{' '}
                  <a href="/admin/trips" className="text-brand-primary underline-offset-2 hover:underline">Create a trip first.</a>
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                Cover Image
              </label>
              <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <input
                  type="url"
                  value={coverImageUrl}
                  onChange={(event) => setCoverImageUrl(event.target.value)}
                  placeholder="Paste image URL or upload"
                  className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-brand-primary"
                />
                <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-white/10 px-3 py-3 text-sm text-foreground transition-colors hover:border-brand-primary">
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(event) => {
                      const file = event.target.files?.[0]
                      if (!file) return
                      if (file.size > 10 * 1024 * 1024) {
                        alert(`This image is ${(file.size / 1024 / 1024).toFixed(1)} MB. Please use an image under 10 MB.`)
                        return
                      }
                      const reader = new FileReader()
                      reader.onloadend = () => setCoverImageUrl(reader.result as string)
                      reader.readAsDataURL(file)
                    }}
                    className="hidden"
                  />
                </label>
                {coverImageUrl && (
                  <button
                    type="button"
                    onClick={() => setCoverImageUrl('')}
                    className="text-left text-xs text-red-500 transition-colors hover:text-red-400"
                  >
                    Remove image
                  </button>
                )}
              </div>
            </div>

            {coverImageUrl && (
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  Cover Preview
                </label>
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
                  <div className="aspect-[4/3] bg-elevated">
                    <img
                      src={coverImageUrl.split('#')[0]}
                      alt="Cover preview"
                      className="h-full w-full object-cover"
                      style={{ objectPosition: imagePosition }}
                    />
                  </div>
                  <div className="space-y-3 p-4">
                    <div>
                      <p className="mb-2 text-xs font-medium text-foreground">Vertical</p>
                      <div className="grid grid-cols-3 gap-2">
                        {['top', 'center', 'bottom'].map((position) => (
                          <button
                            key={position}
                            type="button"
                            onClick={() => setImagePosition((prev) => `${position} ${prev.split(' ')[1] || 'center'}`)}
                            className={`rounded-lg px-2 py-2 text-xs transition-colors ${imagePosition.startsWith(position) ? 'bg-brand-primary text-background' : 'bg-elevated text-foreground hover:bg-background'}`}
                          >
                            {position}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-medium text-foreground">Horizontal</p>
                      <div className="grid grid-cols-3 gap-2">
                        {['left', 'center', 'right'].map((position) => (
                          <button
                            key={position}
                            type="button"
                            onClick={() => setImagePosition((prev) => `${prev.split(' ')[0] || 'center'} ${position}`)}
                            className={`rounded-lg px-2 py-2 text-xs transition-colors ${imagePosition.endsWith(position) ? 'bg-brand-primary text-background' : 'bg-elevated text-foreground hover:bg-background'}`}
                          >
                            {position}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </aside>
        )}

        <section className="min-h-0 overflow-auto bg-[#17171b] px-4 py-5 md:px-6">
          <div className={`mx-auto flex ${canvasWidthClass} flex-col gap-4`}>
            <div className="overflow-visible rounded-[28px] border border-white/10 bg-[#202025] shadow-[0_12px_40px_rgba(0,0,0,0.22)]">
              <div className="border-b border-white/10 px-8 py-6">
                <input
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Untitled Post"
                  className="w-full border-none bg-transparent text-4xl font-semibold tracking-tight text-foreground outline-none placeholder:text-muted"
                />
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span>Slug: {title ? generateSlug(title) : 'untitled-post'}</span>
                  <span>•</span>
                  <span>{tripTag || 'No trip tag set'}</span>
                </div>
              </div>

              <div className="border-b border-white/10 bg-white/[0.02] px-8 py-3 text-xs text-muted">
                Writing canvas
              </div>

              <ContentBuilder initialBlocks={contentBlocks} onChange={setContentBlocks} command={builderCommand} menuDriven />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function resolvePublishedAtTimestamp(scheduledPublishAt: string, existingPublishedAt?: number): number {
  if (scheduledPublishAt) {
    return new Date(scheduledPublishAt).getTime()
  }

  return existingPublishedAt || Date.now()
}

function toDateTimeLocalValue(timestamp: number): string {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  const hours = `${date.getHours()}`.padStart(2, '0')
  const minutes = `${date.getMinutes()}`.padStart(2, '0')
  return `${year}-${month}-${day}T${hours}:${minutes}`
}
