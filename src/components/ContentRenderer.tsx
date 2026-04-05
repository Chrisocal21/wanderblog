import { ContentBlock } from './ContentBuilder'

function osmEmbedUrl(lat: number, lng: number, zoom: number): string {
  const delta = 0.25 * Math.pow(2, 14 - zoom)
  const latDelta = delta * 0.6
  return `https://www.openstreetmap.org/export/embed.html?bbox=${(lng - delta).toFixed(6)},${(lat - latDelta).toFixed(6)},${(lng + delta).toFixed(6)},${(lat + latDelta).toFixed(6)}&layer=mapnik&marker=${lat},${lng}`
}

interface ContentRendererProps {
  blocks: ContentBlock[]
}

type InlinePart =
  | { type: 'text'; content: string }
  | { type: 'bold'; content: string }
  | { type: 'italic'; content: string }
  | { type: 'link'; content: string; url: string }

function parseInlineMarkdown(content: string): InlinePart[] {
  const parts: InlinePart[] = []
  const pattern = /(\*\*([^*]+)\*\*)|(\*([^*]+)\*)|(\[([^\]]+)\]\(([^)]+)\))/g
  let lastIndex = 0
  let match: RegExpExecArray | null = null

  while ((match = pattern.exec(content)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: content.slice(lastIndex, match.index) })
    }

    if (match[2]) {
      parts.push({ type: 'bold', content: match[2] })
    } else if (match[4]) {
      parts.push({ type: 'italic', content: match[4] })
    } else if (match[6] && match[7]) {
      parts.push({ type: 'link', content: match[6], url: match[7] })
    }

    lastIndex = pattern.lastIndex
  }

  if (lastIndex < content.length) {
    parts.push({ type: 'text', content: content.slice(lastIndex) })
  }

  return parts.length > 0 ? parts : [{ type: 'text', content }]
}

function renderInlineMarkdown(content: string) {
  return parseInlineMarkdown(content).map((part, index) => {
    if (part.type === 'bold') {
      return <strong key={index}>{part.content}</strong>
    }

    if (part.type === 'italic') {
      return <em key={index}>{part.content}</em>
    }

    if (part.type === 'link') {
      return (
        <a
          key={index}
          href={part.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-primary underline underline-offset-4 hover:text-brand-secondary"
        >
          {part.content}
        </a>
      )
    }

    return <span key={index}>{part.content}</span>
  })
}

function renderRichTextBlock(content: string) {
  return content.split('\n').map((line, index) => {
    const trimmedLine = line.trim()

    if (!trimmedLine) {
      return <div key={`break-${index}`} className="h-4" />
    }

    if (trimmedLine.startsWith('### ')) {
      return (
        <h3 key={`h3-${index}`} className="mb-2 text-2xl font-semibold leading-tight text-foreground">
          {renderInlineMarkdown(trimmedLine.slice(4))}
        </h3>
      )
    }

    if (trimmedLine.startsWith('## ')) {
      return (
        <h2 key={`h2-${index}`} className="mb-3 text-3xl font-semibold leading-tight text-foreground">
          {renderInlineMarkdown(trimmedLine.slice(3))}
        </h2>
      )
    }

    return (
      <p key={`p-${index}`} className="text-foreground leading-relaxed whitespace-pre-wrap">
        {renderInlineMarkdown(line)}
      </p>
    )
  })
}

export default function ContentRenderer({ blocks }: ContentRendererProps) {
  if (!blocks || blocks.length === 0) {
    return (
      <div className="text-center py-12 text-muted">
        <p>No content yet</p>
      </div>
    )
  }

  return (
    <div className="prose prose-lg max-w-none">
      <div className="space-y-4">
        {blocks.map((block) => {
          try {
          const widthClass = 
            block.width === 'full' ? 'w-full' :
            block.width === 'half' ? 'w-1/2 inline-block align-top pr-6' :
            'w-1/3 inline-block align-top pr-4'
          const imageLayoutClass =
            block.imageLayout === 'left' ? 'mr-auto' :
            block.imageLayout === 'right' ? 'ml-auto' :
            ''

          return (
            <div key={block.id} className={`${widthClass} ${imageLayoutClass} mb-4`}>
              {block.type === 'heading' && (
                <>
                  {block.level === 1 && (
                    <h1 className="text-4xl font-bold text-foreground mb-4 leading-tight">
                      {block.content}
                    </h1>
                  )}
                  {block.level === 2 && (
                    <h2 className="text-3xl font-semibold text-foreground mb-3 leading-tight">
                      {block.content}
                    </h2>
                  )}
                  {block.level === 3 && (
                    <h3 className="text-2xl font-semibold text-foreground mb-2 leading-tight">
                      {block.content}
                    </h3>
                  )}
                </>
              )}

              {block.type === 'text' && (
                <div className="space-y-3">
                  {renderRichTextBlock(block.content)}
                </div>
              )}

              {block.type === 'image' && block.content && (
                <figure className="space-y-3">
                  <div className="h-96 overflow-hidden rounded-lg">
                    <img
                      src={block.content}
                      alt={block.caption || ''}
                      className="h-full w-full object-cover"
                      style={{
                        objectPosition: `${block.horizontalPosition || 'left'} ${block.verticalPosition || 'top'}`
                      }}
                    />
                  </div>
                  {block.caption && (
                    <figcaption className="text-sm leading-relaxed text-muted">
                      {block.caption}
                    </figcaption>
                  )}
                </figure>
              )}

              {block.type === 'image' && !block.content && (
                <div className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted">
                  Image missing
                </div>
              )}

              {block.type === 'split' && (
                <section className="rounded-[28px] border border-border bg-card/70 p-5 md:p-6">
                  <div className={`grid items-start gap-6 lg:grid-cols-2 ${block.splitLayout === 'image-left' ? '' : 'lg:[&>*:first-child]:order-1 lg:[&>*:last-child]:order-2'}`}>
                    <div className={`${block.splitLayout === 'image-left' ? 'lg:order-1' : 'lg:order-2'}`}>
                      {block.mediaUrl ? (
                        <figure className="space-y-3">
                          <div className="overflow-hidden rounded-2xl bg-elevated">
                            <img
                              src={block.mediaUrl}
                              alt={block.mediaCaption || ''}
                              className="h-full max-h-[440px] w-full object-cover"
                              style={{
                                objectPosition: `${block.horizontalPosition || 'center'} ${block.verticalPosition || 'center'}`,
                              }}
                            />
                          </div>
                          {block.mediaCaption && (
                            <figcaption className="text-sm leading-relaxed text-muted">{block.mediaCaption}</figcaption>
                          )}
                        </figure>
                      ) : (
                        <div className="rounded-2xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted">
                          Image missing
                        </div>
                      )}
                    </div>

                    <div className={`${block.splitLayout === 'image-left' ? 'lg:order-2' : 'lg:order-1'} space-y-3`}>
                      {renderRichTextBlock(block.content)}
                    </div>
                  </div>
                </section>
              )}

              {block.type === 'quote' && (
                <blockquote className="border-l-4 border-brand-primary pl-6 py-2 italic text-lg text-foreground">
                  {block.content}
                </blockquote>
              )}

              {block.type === 'code' && (
                <div className="rounded-lg overflow-hidden">
                  <div className="bg-elevated px-3 py-1 border-b border-border">
                    <span className="text-xs text-muted">{block.language || 'code'}</span>
                  </div>
                  <pre className="bg-elevated p-4 overflow-x-auto">
                    <code className="text-sm font-mono text-foreground">{block.content}</code>
                  </pre>
                </div>
              )}

              {block.type === 'divider' && (
                <div className="py-4">
                  <hr className="border-t-2 border-border" />
                </div>
              )}

              {block.type === 'video' && block.url && (
                <div className="aspect-video rounded-lg overflow-hidden bg-elevated">
                  {block.url.includes('youtube.com') || block.url.includes('youtu.be') ? (
                    <iframe
                      src={block.url.replace('watch?v=', 'embed/')}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  ) : block.url.includes('vimeo.com') ? (
                    <iframe
                      src={block.url.replace('vimeo.com/', 'player.vimeo.com/video/')}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted">
                      Video: {block.url}
                    </div>
                  )}
                </div>
              )}

              {block.type === 'list' && (
                <>
                  {block.listType === 'numbered' ? (
                    <ol className="list-decimal list-inside space-y-2 text-foreground">
                      {(block.items || []).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ol>
                  ) : (
                    <ul className="list-disc list-inside space-y-2 text-foreground">
                      {(block.items || []).map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  )}
                </>
              )}

              {block.type === 'button' && block.url && (
                <div className="py-2">
                  <a
                    href={block.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block px-6 py-3 bg-brand-primary text-background rounded-lg hover:bg-brand-secondary transition-colors font-medium"
                  >
                    {block.buttonText || 'Click here'}
                  </a>
                </div>
              )}

              {block.type === 'link' && block.url && (
                <div className="py-1">
                  <a
                    href={block.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-primary hover:text-brand-secondary underline"
                  >
                    {block.content || block.url}
                  </a>
                </div>
              )}

              {block.type === 'spacer' && (
                <div style={{ height: `${block.height || 50}px` }} />
              )}

              {block.type === 'gallery' && (
                <div className={`grid gap-2 ${(block.galleryColumns || 3) === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                  {(block.items || []).map((img, idx) => (
                    <div key={idx} className="aspect-square rounded-lg overflow-hidden">
                      <img
                        src={img}
                        alt={`Gallery ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              )}

              {block.type === 'table' && (block.tableHeaders?.length || 0) > 0 && (
                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border bg-elevated">
                        {(block.tableHeaders || []).map((header, idx) => (
                          <th key={idx} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted first:pl-5 last:pr-5">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(block.tableRows || []).map((row, rowIdx) => (
                        <tr key={rowIdx} className={`border-b border-border last:border-0 ${rowIdx % 2 === 0 ? 'bg-card' : 'bg-card/50'}`}>
                          {row.map((cell, cellIdx) => (
                            <td key={cellIdx} className="px-4 py-3 text-foreground first:pl-5 last:pr-5">
                              {cell || <span className="text-muted">—</span>}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {block.type === 'map' && block.mapLat !== undefined && block.mapLng !== undefined && (
                <div>
                  <div className="overflow-hidden rounded-xl border border-border" style={{ height: '360px' }}>
                    <iframe
                      src={osmEmbedUrl(block.mapLat, block.mapLng, block.mapZoom ?? 13)}
                      width="100%"
                      height="360"
                      style={{ border: 'none' }}
                      title={block.mapQuery || 'Map'}
                    />
                  </div>
                  {block.mapCaption && (
                    <p className="mt-2 text-center text-xs italic text-muted">{block.mapCaption}</p>
                  )}
                </div>
              )}
            </div>
          ) } catch {
            return (
              <div key={block.id} className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
                This block could not be rendered.
              </div>
            )
          }
        })}
      </div>
    </div>
  )
}
