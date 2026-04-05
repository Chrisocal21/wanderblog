import { useEffect, useRef, useState } from 'react'

export type BlockType = 'text' | 'image' | 'heading' | 'quote' | 'code' | 'divider' | 'video' | 'list' | 'button' | 'spacer' | 'gallery' | 'link' | 'split' | 'table' | 'map'
export type BlockWidth = 'full' | 'half' | 'third'

export interface ContentBlock {
  id: string
  type: BlockType
  width: BlockWidth
  content: string
  level?: number
  listType?: 'bulleted' | 'numbered'
  items?: string[]
  url?: string
  buttonText?: string
  language?: string
  height?: number
  verticalPosition?: 'top' | 'center' | 'bottom'
  horizontalPosition?: 'left' | 'center' | 'right'
  caption?: string
  imageLayout?: 'left' | 'right' | 'full'
  galleryColumns?: 2 | 3
  mediaUrl?: string
  mediaCaption?: string
  splitLayout?: 'image-left' | 'image-right'
  tableHeaders?: string[]
  tableRows?: string[][]
  mapQuery?: string
  mapLat?: number
  mapLng?: number
  mapZoom?: number
  mapCaption?: string
}

interface ContentBuilderProps {
  initialBlocks?: ContentBlock[]
  onChange: (blocks: ContentBlock[]) => void
  command?: BuilderCommand | null
  menuDriven?: boolean
}

export type BuilderCommand =
  | { type: 'insert'; blockType: BlockType; nonce: number }
  | { type: 'toggleTemplates'; open?: boolean; nonce: number }
  | { type: 'loadTemplate'; templateKey: TemplateKey; nonce: number }
  | { type: 'insertSnippet'; snippetBlocks: Partial<ContentBlock>[]; nonce: number }
  | { type: 'duplicateActive'; nonce: number }
  | { type: 'deleteActive'; nonce: number }
  | { type: 'setActiveWidth'; width: BlockWidth; nonce: number }

const BLOCK_META: Record<BlockType, { label: string; icon: string; description: string }> = {
  heading: { label: 'Heading', icon: 'H', description: 'Titles and section headings' },
  text: { label: 'Text', icon: 'T', description: 'Paragraphs and writing' },
  image: { label: 'Image', icon: 'IMG', description: 'Single image or hero visual' },
  quote: { label: 'Quote', icon: 'Q', description: 'Pull quote or callout' },
  code: { label: 'Code', icon: '</>', description: 'Code or config block' },
  divider: { label: 'Divider', icon: '-', description: 'Section separator' },
  video: { label: 'Video', icon: 'VID', description: 'Embedded video link' },
  list: { label: 'List', icon: 'L', description: 'Bulleted or numbered list' },
  button: { label: 'Button', icon: 'BTN', description: 'Call to action button' },
  spacer: { label: 'Spacer', icon: 'SP', description: 'Extra vertical space' },
  gallery: { label: 'Gallery', icon: 'GAL', description: 'Multi-image gallery' },
  link: { label: 'Link', icon: 'URL', description: 'Simple linked text' },
  split: { label: 'Split', icon: 'SPL', description: 'Side-by-side text and image' },
  table: { label: 'Table', icon: 'TBL', description: 'Rows and columns for structured data' },
  map: { label: 'Map', icon: 'MAP', description: 'Embed a location on OpenStreetMap' },
}

const QUICK_INSERT_TYPES: BlockType[] = ['text', 'heading', 'image', 'split', 'quote']

const BLOCK_GROUPS: { label: string; types: BlockType[] }[] = [
  { label: 'Content', types: ['text', 'heading', 'quote', 'list', 'divider'] },
  { label: 'Media', types: ['image', 'gallery', 'video', 'map'] },
  { label: 'Layout', types: ['split', 'spacer'] },
  { label: 'Structured', types: ['table', 'code'] },
  { label: 'Interactive', types: ['button', 'link'] },
]

const CODE_PRESETS: Array<{ label: string; language: string; code: string }> = [
  // Travel & Data
  { label: 'Trip info object', language: 'javascript', code: `const trip = {\n  destination: 'Kyoto, Japan',\n  startDate: '2026-03-15',\n  endDate: '2026-03-22',\n  duration: 7, // days\n  budget: { currency: 'JPY', total: 150000 },\n  accommodation: 'Gion district guesthouse',\n}` },
  { label: 'Itinerary array', language: 'javascript', code: `const itinerary = [\n  { day: 1, location: 'Arrival', notes: 'Check in, explore the area' },\n  { day: 2, location: 'Old Town', notes: 'Market in the morning, museum in the afternoon' },\n  { day: 3, location: 'Day trip', notes: 'Hire a local guide' },\n]` },
  { label: 'Places JSON', language: 'json', code: `[\n  {\n    "name": "Place Name",\n    "type": "restaurant",\n    "address": "123 Main Street",\n    "rating": 4.5,\n    "notes": "Best outside a big city"\n  }\n]` },
  // Web / HTML
  { label: 'Booking link button', language: 'html', code: `<a href="https://your-booking-link.com" target="_blank" rel="noopener">\n  Book Now\n</a>` },
  { label: 'Embedded map iframe', language: 'html', code: `<iframe\n  src="https://www.openstreetmap.org/export/embed.html?bbox=135.7,34.9,135.8,35.1&layer=mapnik"\n  width="100%"\n  height="400"\n  style="border:none;border-radius:12px"\n  loading="lazy"\n></iframe>` },
  { label: 'Photo gallery grid', language: 'html', code: `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">\n  <img src="photo1.jpg" alt="Caption 1" />\n  <img src="photo2.jpg" alt="Caption 2" />\n  <img src="photo3.jpg" alt="Caption 3" />\n</div>` },
  // Utilities
  { label: 'Currency converter fn', language: 'javascript', code: `function convert(amount, fromRate, toRate) {\n  return ((amount / fromRate) * toRate).toFixed(2)\n}\n\n// Example: USD to JPY\nconsole.log(convert(100, 1, 149.5)) // ~14950 JPY` },
  { label: 'Date formatter', language: 'javascript', code: `function formatDate(dateStr) {\n  return new Date(dateStr).toLocaleDateString('en-US', {\n    year: 'numeric',\n    month: 'long',\n    day: 'numeric',\n  })\n}\n\nconsole.log(formatDate('2026-03-15')) // March 15, 2026` },
  { label: 'Fetch API call', language: 'javascript', code: `const response = await fetch('https://api.example.com/data')\nconst data = await response.json()\nconsole.log(data)` },
  { label: 'Bash: image resize loop', language: 'bash', code: `# Resize all JPEGs in current folder to max 1400px wide\nfor f in *.jpg; do\n  convert "$f" -resize 1400x \\> "resized_$f"\ndone` },
  { label: 'Python: parse CSV', language: 'python', code: `import csv\n\nwith open('data.csv', newline='') as f:\n    reader = csv.DictReader(f)\n    for row in reader:\n        print(row['destination'], row['date'])` },
]

const CODE_PRESET_GROUPS = [
  { label: 'Travel & Data', presets: CODE_PRESETS.slice(0, 3) },
  { label: 'Web / HTML', presets: CODE_PRESETS.slice(3, 6) },
  { label: 'Utilities', presets: CODE_PRESETS.slice(6) },
]

export const TEMPLATE_DEFINITIONS: Record<string, { name: string; description: string; blocks: Partial<ContentBlock>[] }> = {
  simpleBlog: {
    name: 'Simple Blog Post',
    description: 'Classic intro, sections, and wrap-up.',
    blocks: [
      { type: 'heading', width: 'full', content: 'Your Story Begins Here', level: 1 },
      { type: 'text', width: 'full', content: 'Start with a strong opening paragraph that sets context.' },
      { type: 'heading', width: 'full', content: 'Main Section', level: 2 },
      { type: 'text', width: 'full', content: 'Add your core story, details, and reflections here.' },
      { type: 'heading', width: 'full', content: 'Key Takeaways', level: 2 },
      { type: 'text', width: 'full', content: 'Wrap up the piece with the main point you want readers to leave with.' },
    ],
  },
  travelJournal: {
    name: 'Travel Journal',
    description: 'A familiar travel-story structure with image and tips.',
    blocks: [
      { type: 'heading', width: 'full', content: 'My Adventure in [Place]', level: 1 },
      { type: 'text', width: 'full', content: 'Open with the feeling of arrival and what made the place memorable.' },
      { type: 'image', width: 'full', content: '', verticalPosition: 'center', horizontalPosition: 'center' },
      { type: 'heading', width: 'full', content: 'What Happened', level: 2 },
      { type: 'split', width: 'full', content: 'Tell the story of the experience in a few clean paragraphs. Pair the narrative with one strong visual rather than stacking another full-width image.', mediaUrl: '', mediaCaption: '', splitLayout: 'image-right', verticalPosition: 'center', horizontalPosition: 'center' },
      { type: 'quote', width: 'full', content: 'A short line that captures the mood of the trip.' },
      { type: 'heading', width: 'full', content: 'Travel Tips', level: 2 },
      { type: 'list', width: 'full', content: '', listType: 'bulleted', items: ['Best time to visit', 'What to pack', 'Where to stay'] },
    ],
  },
  photoStory: {
    name: 'Photo Story',
    description: 'Large visuals with captions and commentary.',
    blocks: [
      { type: 'heading', width: 'full', content: 'A Visual Story', level: 1 },
      { type: 'text', width: 'full', content: 'Introduce the images and what readers are about to see.' },
      { type: 'image', width: 'full', content: '', verticalPosition: 'center', horizontalPosition: 'center' },
      { type: 'text', width: 'full', content: 'Describe the moment shown above.' },
      { type: 'image', width: 'half', content: '', verticalPosition: 'center', horizontalPosition: 'center' },
      { type: 'image', width: 'half', content: '', verticalPosition: 'center', horizontalPosition: 'center' },
      { type: 'quote', width: 'full', content: 'Use a short caption or reflection to tie the visuals together.' },
    ],
  },
  guide: {
    name: 'Guide or Tutorial',
    description: 'Step-by-step content with list and code support.',
    blocks: [
      { type: 'heading', width: 'full', content: 'How To Guide', level: 1 },
      { type: 'text', width: 'full', content: 'Explain what the reader will learn and why it matters.' },
      { type: 'heading', width: 'full', content: 'What You Need', level: 2 },
      { type: 'list', width: 'full', content: '', listType: 'bulleted', items: ['Requirement 1', 'Requirement 2', 'Requirement 3'] },
      { type: 'heading', width: 'full', content: 'Steps', level: 2 },
      { type: 'list', width: 'full', content: '', listType: 'numbered', items: ['Step one', 'Step two', 'Step three'] },
      { type: 'code', width: 'full', content: '// Example code\nconsole.log("Hello world")', language: 'javascript' },
    ],
  },
}

export type TemplateKey = keyof typeof TEMPLATE_DEFINITIONS

export const SNIPPET_DEFINITIONS: Array<{
  category: string
  name: string
  description: string
  blocks: Partial<ContentBlock>[]
}> = [
  {
    category: 'Travel',
    name: 'Trip Info Card',
    description: 'A quick-reference table with the key facts about your trip.',
    blocks: [
      { type: 'heading', width: 'full', content: 'Trip at a Glance', level: 2 },
      { type: 'table', width: 'full', content: '', tableHeaders: ['Detail', 'Info'], tableRows: [['Destination', ''], ['Dates', ''], ['Duration', ''], ['Budget', ''], ['Accommodation', '']] },
    ],
  },
  {
    category: 'Travel',
    name: 'Day Itinerary',
    description: 'A numbered day-by-day breakdown with a section for notes.',
    blocks: [
      { type: 'heading', width: 'full', content: 'Day 1 — [Place]', level: 2 },
      { type: 'list', width: 'full', content: '', listType: 'numbered', items: ['Morning: arrival and getting settled', 'Afternoon: explore the main area', 'Evening: dinner at a local spot'] },
      { type: 'quote', width: 'full', content: 'One thing that stood out about this day.' },
    ],
  },
  {
    category: 'Travel',
    name: 'Place Recommendation',
    description: 'Highlight a hotel, restaurant, café, or attraction.',
    blocks: [
      { type: 'heading', width: 'full', content: '[Place Name]', level: 2 },
      { type: 'split', width: 'full', content: 'Describe what makes this place worth visiting — the atmosphere, what to order, what to expect.', mediaUrl: '', splitLayout: 'image-right', verticalPosition: 'center', horizontalPosition: 'center' },
      { type: 'list', width: 'full', content: '', listType: 'bulleted', items: ['Best for: ...', 'Price range: ...', 'Address / how to find it: ...'] },
    ],
  },
  {
    category: 'Travel',
    name: 'Before You Go',
    description: 'A checklist of things to sort out before departure.',
    blocks: [
      { type: 'heading', width: 'full', content: 'Before You Go', level: 2 },
      { type: 'list', width: 'full', content: '', listType: 'bulleted', items: ['Check visa requirements', 'Book accommodation in advance', 'Get travel insurance', 'Notify your bank', 'Download offline maps', 'Pack adaptors for local outlets'] },
    ],
  },
  {
    category: 'Travel',
    name: 'Packing List',
    description: 'Essentials organised by category.',
    blocks: [
      { type: 'heading', width: 'full', content: 'Packing List', level: 2 },
      { type: 'heading', width: 'full', content: 'Documents', level: 3 },
      { type: 'list', width: 'full', content: '', listType: 'bulleted', items: ['Passport', 'Travel insurance', 'Booking confirmations'] },
      { type: 'heading', width: 'full', content: 'Clothing', level: 3 },
      { type: 'list', width: 'full', content: '', listType: 'bulleted', items: ['Lightweight layers', 'Comfortable walking shoes', 'Rain jacket'] },
      { type: 'heading', width: 'full', content: 'Gear', level: 3 },
      { type: 'list', width: 'full', content: '', listType: 'bulleted', items: ['Universal power adapter', 'Portable charger', 'Camera or phone mount'] },
    ],
  },
  {
    category: 'Callouts',
    name: 'Pro Tip',
    description: 'A highlighted tip or piece of insider advice.',
    blocks: [
      { type: 'quote', width: 'full', content: '💡 Pro tip: Write your insider tip here — something most guides miss.' },
    ],
  },
  {
    category: 'Callouts',
    name: 'Heads Up',
    description: 'A warning or important thing to watch out for.',
    blocks: [
      { type: 'quote', width: 'full', content: '⚠️ Heads up: Write your warning here — something travellers get caught out by.' },
    ],
  },
  {
    category: 'Callouts',
    name: 'Key Takeaways',
    description: 'A summary of the most important points from your post.',
    blocks: [
      { type: 'heading', width: 'full', content: 'Key Takeaways', level: 2 },
      { type: 'list', width: 'full', content: '', listType: 'bulleted', items: ['First main point', 'Second main point', 'Third main point'] },
    ],
  },
  {
    category: 'Writing',
    name: 'Pros & Cons',
    description: 'A side-by-side comparison of positives and negatives.',
    blocks: [
      { type: 'heading', width: 'full', content: 'The Good', level: 3 },
      { type: 'list', width: 'half', content: '', listType: 'bulleted', items: ['Pro 1', 'Pro 2', 'Pro 3'] },
      { type: 'list', width: 'half', content: '', listType: 'bulleted', items: ['Con 1', 'Con 2', 'Con 3'] },
    ],
  },
  {
    category: 'Writing',
    name: 'Resources & Links',
    description: 'A curated list of useful links for further reading.',
    blocks: [
      { type: 'heading', width: 'full', content: 'Useful Resources', level: 2 },
      { type: 'list', width: 'full', content: '', listType: 'bulleted', items: ['Link or resource 1', 'Link or resource 2', 'Link or resource 3'] },
    ],
  },
  {
    category: 'Writing',
    name: 'Call to Action',
    description: 'Invite readers to subscribe, follow, or get in touch.',
    blocks: [
      { type: 'divider', width: 'full', content: '' },
      { type: 'text', width: 'full', content: 'Enjoyed this post? Share it with someone who loves to travel, or subscribe below so you never miss a story.' },
      { type: 'button', width: 'full', content: 'Subscribe for more →', url: '#subscribe' },
    ],
  },
]

function createBlock(type: BlockType): ContentBlock {
  return {
    id: crypto.randomUUID(),
    type,
    width: 'full',
    content:
      type === 'heading' ? 'New Heading' :
      type === 'text' ? 'Start typing...' :
      type === 'quote' ? 'Enter your quote...' :
      type === 'code' ? '// Your code here' :
      type === 'button' ? 'Click Here' :
      type === 'split' ? 'Write the text that should sit beside the image...' :
      type === 'link' ? 'Link Text' :
      '',
    level: type === 'heading' ? 2 : undefined,
    listType: type === 'list' ? 'bulleted' : undefined,
    items: type === 'list' ? ['Item 1'] : type === 'gallery' ? [] : undefined,
    url: type === 'video' || type === 'link' ? '' : undefined,
    buttonText: type === 'button' ? 'Click Here' : undefined,
    language: type === 'code' ? 'javascript' : undefined,
    height: type === 'spacer' ? 40 : undefined,
    verticalPosition: type === 'image' ? 'top' : undefined,
    horizontalPosition: type === 'image' ? 'left' : undefined,
    caption: type === 'image' ? '' : undefined,
    imageLayout: type === 'image' ? 'full' : undefined,
    galleryColumns: type === 'gallery' ? 3 : undefined,
    mediaUrl: type === 'split' ? '' : undefined,
    mediaCaption: type === 'split' ? '' : undefined,
    splitLayout: type === 'split' ? 'image-right' : undefined,
    tableHeaders: type === 'table' ? ['Column 1', 'Column 2', 'Column 3'] : undefined,
    tableRows: type === 'table' ? [['', '', ''], ['', '', '']] : undefined,
    mapLat: type === 'map' ? 35.0116 : undefined,
    mapLng: type === 'map' ? 135.7681 : undefined,
    mapZoom: type === 'map' ? 13 : undefined,
    mapQuery: type === 'map' ? 'Kyoto, Japan' : undefined,
    mapCaption: type === 'map' ? '' : undefined,
  }
}

function summarizeBlock(block: ContentBlock): string {
  if (block.type === 'image') return block.content ? (block.caption ? `Image: ${block.caption}` : 'Image added') : 'No image yet'
  if (block.type === 'gallery') return `${block.items?.length || 0} images • ${block.galleryColumns || 3} columns`
  if (block.type === 'split') return block.mediaUrl ? 'Split layout ready' : 'Add an image and narrative'
  if (block.type === 'list') return `${block.items?.length || 0} list items`
  if (block.type === 'video') return block.url ? 'Video link added' : 'No video link yet'
  if (block.type === 'spacer') return `${block.height || 40}px spacing`
  if (block.type === 'table') return `${block.tableRows?.length || 0} rows × ${block.tableHeaders?.length || 0} columns`
  if (block.type === 'map') return block.mapQuery ? `Map: ${block.mapQuery}` : 'No location set'

  const preview = block.buttonText || block.content || ''
  return preview.length > 56 ? `${preview.slice(0, 56)}...` : preview || 'Ready to edit'
}

function replaceTextSelection(
  textarea: HTMLTextAreaElement,
  block: ContentBlock,
  updateBlock: (id: string, updates: Partial<ContentBlock>) => void,
  nextValue: string,
  selectionStart: number,
  selectionEnd: number,
) {
  updateBlock(block.id, { content: nextValue })

  window.requestAnimationFrame(() => {
    textarea.focus()
    textarea.setSelectionRange(selectionStart, selectionEnd)
  })
}

function wrapSelection(
  textarea: HTMLTextAreaElement,
  block: ContentBlock,
  updateBlock: (id: string, updates: Partial<ContentBlock>) => void,
  wrapper: string,
) {
  const value = block.content || ''
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = value.slice(start, end) || 'text'
  const replacement = `${wrapper}${selectedText}${wrapper}`
  const nextValue = `${value.slice(0, start)}${replacement}${value.slice(end)}`
  const nextStart = start + wrapper.length
  const nextEnd = nextStart + selectedText.length

  replaceTextSelection(textarea, block, updateBlock, nextValue, nextStart, nextEnd)
}

function prefixSelectedLines(
  textarea: HTMLTextAreaElement,
  block: ContentBlock,
  updateBlock: (id: string, updates: Partial<ContentBlock>) => void,
  prefix: string,
) {
  const value = block.content || ''
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const lineStart = value.lastIndexOf('\n', Math.max(0, start - 1)) + 1
  const lineEndIndex = value.indexOf('\n', end)
  const lineEnd = lineEndIndex === -1 ? value.length : lineEndIndex
  const selectedLines = value.slice(lineStart, lineEnd)
  const nextLines = selectedLines
    .split('\n')
    .map((line) => line.replace(/^(##\s+|###\s+)?/, prefix))
    .join('\n')
  const nextValue = `${value.slice(0, lineStart)}${nextLines}${value.slice(lineEnd)}`

  replaceTextSelection(textarea, block, updateBlock, nextValue, lineStart, lineStart + nextLines.length)
}

function insertLink(
  textarea: HTMLTextAreaElement,
  block: ContentBlock,
  updateBlock: (id: string, updates: Partial<ContentBlock>) => void,
) {
  const url = window.prompt('Link URL')?.trim()
  if (!url) return

  const value = block.content || ''
  const start = textarea.selectionStart
  const end = textarea.selectionEnd
  const selectedText = value.slice(start, end) || 'link text'
  const replacement = `[${selectedText}](${url})`
  const nextValue = `${value.slice(0, start)}${replacement}${value.slice(end)}`
  const nextStart = start + 1
  const nextEnd = nextStart + selectedText.length

  replaceTextSelection(textarea, block, updateBlock, nextValue, nextStart, nextEnd)
}

function osmEmbedUrl(lat: number, lng: number, zoom: number): string {
  const delta = 0.25 * Math.pow(2, 14 - zoom)
  const latDelta = delta * 0.6
  return `https://www.openstreetmap.org/export/embed.html?bbox=${(lng - delta).toFixed(6)},${(lat - latDelta).toFixed(6)},${(lng + delta).toFixed(6)},${(lat + latDelta).toFixed(6)}&layer=mapnik&marker=${lat},${lng}`
}

function MapBlockEditor({ block, onUpdate }: {
  block: ContentBlock
  onUpdate: (changes: Partial<ContentBlock>) => void
}) {
  const [searchText, setSearchText] = useState(block.mapQuery || '')
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

  const cPanel = 'rounded-xl border border-white/10 bg-white/[0.03]'
  const cInput = 'w-full rounded-lg border border-white/10 bg-black/10 px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-brand-primary'

  const handleSearch = async () => {
    if (!searchText.trim()) return
    setIsSearching(true)
    setSearchError('')
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchText.trim())}&limit=1`,
        { headers: { 'Accept': 'application/json' } },
      )
      const data = await res.json() as Array<{ lat: string; lon: string; display_name: string }>
      if (data.length === 0) {
        setSearchError('Location not found. Try a more specific name.')
      } else {
        const name = data[0].display_name.split(',').slice(0, 2).join(',').trim()
        onUpdate({ mapLat: parseFloat(data[0].lat), mapLng: parseFloat(data[0].lon), mapQuery: name })
        setSearchText(name)
      }
    } catch {
      setSearchError('Search failed. Check your internet connection.')
    } finally {
      setIsSearching(false)
    }
  }

  const hasLocation = block.mapLat !== undefined && block.mapLng !== undefined
  const embedUrl = hasLocation ? osmEmbedUrl(block.mapLat!, block.mapLng!, block.mapZoom ?? 13) : null

  return (
    <div className={cPanel}>
      <div className="border-b border-white/10 px-3 py-2 text-xs text-muted">Map embed · OpenStreetMap</div>
      <div className="space-y-3 p-3">
        <div className="flex gap-2">
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); void handleSearch() } }}
            className={`${cInput} flex-1`}
            placeholder="Search for a place, city, or landmark..."
          />
          <button
            onClick={() => void handleSearch()}
            disabled={isSearching}
            className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-brand-primary transition-colors hover:border-brand-primary disabled:opacity-50"
          >
            {isSearching ? '...' : 'Search'}
          </button>
        </div>
        {searchError && <p className="text-xs text-red-400">{searchError}</p>}
        {hasLocation && (
          <div className="flex items-center gap-3">
            <span className="shrink-0 text-xs text-muted">Zoom</span>
            <input
              type="range"
              min={5}
              max={18}
              value={block.mapZoom ?? 13}
              onChange={(e) => onUpdate({ mapZoom: parseInt(e.target.value) })}
              className="flex-1 accent-brand-primary"
            />
            <span className="w-6 text-right text-xs text-muted">{block.mapZoom ?? 13}</span>
          </div>
        )}
        <input
          type="text"
          value={block.mapCaption || ''}
          onChange={(e) => onUpdate({ mapCaption: e.target.value })}
          className={cInput}
          placeholder="Caption (optional)..."
        />
        {embedUrl ? (
          <div className="overflow-hidden rounded-lg border border-white/10" style={{ height: '220px' }}>
            <iframe
              src={embedUrl}
              width="100%"
              height="220"
              style={{ border: 'none' }}
              title={block.mapQuery || 'Map'}
            />
          </div>
        ) : (
          <div className="flex items-center justify-center rounded-lg bg-black/10 py-8 text-xs text-muted">
            Search for a location to preview the map
          </div>
        )}
      </div>
    </div>
  )
}

export default function ContentBuilder({ initialBlocks = [], onChange, command, menuDriven = false }: ContentBuilderProps) {
  const [blocks, setBlocks] = useState<ContentBlock[]>(initialBlocks)
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [resizingId, setResizingId] = useState<string | null>(null)
  const [resizeStartX, setResizeStartX] = useState(0)
  const [resizeStartWidth, setResizeStartWidth] = useState(0)
  const [showTemplates, setShowTemplates] = useState(false)
  const [showBlockPalette, setShowBlockPalette] = useState(false)
  const textareaRefs = useRef<{ [key: string]: HTMLTextAreaElement }>({})
  const lastScrolledEditingId = useRef<string | null>(null)

  const autoResizeTextarea = (textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto'
    textarea.style.height = `${textarea.scrollHeight}px`
  }

  useEffect(() => {
    setBlocks(initialBlocks)
    setEditingId(initialBlocks[0]?.id || null)
  }, [initialBlocks])

  useEffect(() => {
    if (!command) return

    if (command.type === 'insert') {
      addBlock(command.blockType)
      return
    }

    if (command.type === 'toggleTemplates') {
      setShowTemplates(command.open ?? ((current) => !current))
      return
    }

    if (command.type === 'loadTemplate') {
      loadTemplate(command.templateKey)
      return
    }

    if (command.type === 'insertSnippet') {
      const newBlocks = command.snippetBlocks.map((b) => ({
        id: crypto.randomUUID(),
        type: b.type || 'text',
        width: b.width || 'full',
        content: b.content || '',
        level: b.level,
        listType: b.listType,
        items: b.items,
        url: b.url,
        buttonText: b.buttonText,
        language: b.language,
        height: b.height,
        verticalPosition: b.verticalPosition,
        horizontalPosition: b.horizontalPosition,
        caption: b.caption,
        imageLayout: b.imageLayout,
        galleryColumns: b.galleryColumns,
        mediaUrl: b.mediaUrl,
        mediaCaption: b.mediaCaption,
        splitLayout: b.splitLayout,
        tableHeaders: b.tableHeaders,
        tableRows: b.tableRows,
      })) as ContentBlock[]
      updateBlocks([...blocks, ...newBlocks])
      return
    }

    if (!editingId) return

    if (command.type === 'duplicateActive') {
      const activeIndex = blocks.findIndex((block) => block.id === editingId)
      if (activeIndex === -1) return
      const duplicatedBlock = { ...blocks[activeIndex], id: crypto.randomUUID() }
      const nextBlocks = [...blocks]
      nextBlocks.splice(activeIndex + 1, 0, duplicatedBlock)
      updateBlocks(nextBlocks)
      setEditingId(duplicatedBlock.id)
      return
    }

    if (command.type === 'deleteActive') {
      deleteBlock(editingId)
      return
    }

    if (command.type === 'setActiveWidth') {
      updateBlock(editingId, { width: command.width })
    }
  }, [command?.nonce])

  const updateBlocks = (newBlocks: ContentBlock[]) => {
    setBlocks(newBlocks)
    onChange(newBlocks)
  }

  const addBlock = (type: BlockType) => {
    const newBlock = createBlock(type)
    updateBlocks([...blocks, newBlock])
    setEditingId(newBlock.id)
  }

  const insertBlockAt = (index: number, type: BlockType) => {
    const newBlock = createBlock(type)
    const newBlocks = [...blocks]
    newBlocks.splice(index, 0, newBlock)
    updateBlocks(newBlocks)
    setEditingId(newBlock.id)
  }

  const loadTemplate = (templateKey: TemplateKey) => {
    const template = TEMPLATE_DEFINITIONS[templateKey]
    const newBlocks = template.blocks.map((block) => ({
      id: crypto.randomUUID(),
      type: block.type || 'text',
      width: block.width || 'full',
      content: block.content || '',
      level: block.level,
      listType: block.listType,
      items: block.items,
      url: block.url,
      buttonText: block.buttonText,
      language: block.language,
      height: block.height,
      verticalPosition: block.verticalPosition,
      horizontalPosition: block.horizontalPosition,
      caption: block.caption,
      imageLayout: block.imageLayout,
      galleryColumns: block.galleryColumns,
      mediaUrl: block.mediaUrl,
      mediaCaption: block.mediaCaption,
      splitLayout: block.splitLayout,
      tableHeaders: block.tableHeaders,
      tableRows: block.tableRows,
    }))

    updateBlocks(newBlocks)
    setShowTemplates(false)
    if (newBlocks[0]) {
      setEditingId(newBlocks[0].id)
    }
  }

  const updateBlock = (id: string, updates: Partial<ContentBlock>) => {
    updateBlocks(blocks.map((block) => (block.id === id ? { ...block, ...updates } : block)))
  }

  const deleteBlock = (id: string) => {
    updateBlocks(blocks.filter((block) => block.id !== id))
    if (editingId === id) {
      setEditingId(null)
    }
  }

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1
    if (targetIndex < 0 || targetIndex >= blocks.length) return

    const newBlocks = [...blocks]
    const [movedBlock] = newBlocks.splice(index, 1)
    newBlocks.splice(targetIndex, 0, movedBlock)
    updateBlocks(newBlocks)
    setEditingId(movedBlock.id)
  }

  const handleDragStart = (index: number) => {
    setDraggedIndex(index)
  }

  const handleDragOver = (event: React.DragEvent, index: number) => {
    event.preventDefault()
    if (draggedIndex === null || draggedIndex === index) return

    const newBlocks = [...blocks]
    const draggedBlock = newBlocks[draggedIndex]
    newBlocks.splice(draggedIndex, 1)
    newBlocks.splice(index, 0, draggedBlock)

    setBlocks(newBlocks)
    setDraggedIndex(index)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
    onChange(blocks)
  }

  const handleImageUpload = (id: string, file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      alert(`This image is ${(file.size / 1024 / 1024).toFixed(1)} MB. Please use an image under 10 MB.`)
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => {
      updateBlock(id, { content: reader.result as string })
    }
    reader.readAsDataURL(file)
  }

  const readImageFile = (file: File, onLoad: (dataUrl: string) => void) => {
    if (file.size > 10 * 1024 * 1024) {
      alert(`This image is ${(file.size / 1024 / 1024).toFixed(1)} MB. Please use an image under 10 MB.`)
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => onLoad(reader.result as string)
    reader.readAsDataURL(file)
  }

  const handleResizeStart = (event: React.MouseEvent, id: string) => {
    event.preventDefault()
    event.stopPropagation()
    setResizingId(id)
    setResizeStartX(event.clientX)

    const block = blocks.find((item) => item.id === id)
    if (block) {
      const widthMap = { full: 100, half: 50, third: 33.33 }
      setResizeStartWidth(widthMap[block.width])
    }
  }

  const handleResizeMove = (event: MouseEvent) => {
    if (!resizingId) return

    const container = document.querySelector('.content-builder-container')
    if (!container) return

    const containerWidth = (container as HTMLElement).clientWidth
    const deltaX = event.clientX - resizeStartX
    const deltaPercent = (deltaX / containerWidth) * 100
    const newWidth = Math.max(20, Math.min(100, resizeStartWidth + deltaPercent))

    let snapWidth: BlockWidth = 'full'
    if (newWidth < 40) {
      snapWidth = 'third'
    } else if (newWidth < 65) {
      snapWidth = 'half'
    }

    updateBlock(resizingId, { width: snapWidth })
  }

  const handleResizeEnd = () => {
    setResizingId(null)
  }

  useEffect(() => {
    if (resizingId) {
      window.addEventListener('mousemove', handleResizeMove)
      window.addEventListener('mouseup', handleResizeEnd)
      return () => {
        window.removeEventListener('mousemove', handleResizeMove)
        window.removeEventListener('mouseup', handleResizeEnd)
      }
    }
  }, [resizingId, resizeStartX, resizeStartWidth])

  useEffect(() => {
    Object.values(textareaRefs.current).forEach((textarea) => {
      if (textarea) autoResizeTextarea(textarea)
    })
  }, [blocks])

  useEffect(() => {
    if (!editingId) return

    if (lastScrolledEditingId.current === editingId) {
      return
    }

    lastScrolledEditingId.current = editingId

    const element = document.querySelector(`[data-block-id="${editingId}"]`)
    if (element instanceof HTMLElement) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [editingId])

  const renderQuickInsertRow = (insertAt: number, keyPrefix: string) => (
    <div className="flex items-center gap-2 text-[11px] text-muted/80 opacity-60 transition-opacity hover:opacity-100">
      <div className="h-px flex-1 bg-white/10" />
      {QUICK_INSERT_TYPES.map((type) => (
        <button
          key={`${keyPrefix}-${type}`}
          onClick={() => insertBlockAt(insertAt, type)}
          className="rounded-full border border-white/10 bg-transparent px-2.5 py-0.5 transition-colors hover:border-brand-primary hover:text-brand-primary"
        >
          + {BLOCK_META[type].label}
        </button>
      ))}
      <div className="h-px flex-1 bg-white/10" />
    </div>
  )

  const toolbarGroupClass = 'flex items-center rounded-full border border-white/10 bg-black/10 p-1'
  const toolbarButtonClass = (active: boolean) => `flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs transition-colors ${active ? 'bg-brand-primary text-background' : 'text-muted hover:bg-white/5 hover:text-foreground'}`
  const compactPanelClass = 'rounded-xl border border-white/10 bg-white/[0.03]'
  const compactInputClass = 'w-full rounded-lg border border-white/10 bg-black/10 px-3 py-2 text-sm text-foreground outline-none transition-colors focus:border-brand-primary'

  const renderBlockEditor = (block: ContentBlock) => {
    switch (block.type) {
      case 'heading':
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted">Heading level</span>
              <div className={toolbarGroupClass}>
                {[1, 2, 3].map((level) => (
                  <button
                    key={level}
                    onClick={() => updateBlock(block.id, { level })}
                    className={toolbarButtonClass(block.level === level)}
                  >
                    H{level}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              value={block.content}
              onChange={(event) => updateBlock(block.id, { content: event.target.value })}
              className={`w-full border-none bg-transparent font-bold text-foreground outline-none ${block.level === 1 ? 'text-3xl' : block.level === 2 ? 'text-2xl' : 'text-xl'}`}
              placeholder="Heading text..."
            />
          </div>
        )
      case 'text':
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const textarea = textareaRefs.current[block.id]
                    if (!textarea) return
                    wrapSelection(textarea, block, updateBlock, '**')
                  }}
                  className={toolbarButtonClass(false)}
                >
                  B
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const textarea = textareaRefs.current[block.id]
                    if (!textarea) return
                    wrapSelection(textarea, block, updateBlock, '*')
                  }}
                  className={toolbarButtonClass(false)}
                >
                  I
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const textarea = textareaRefs.current[block.id]
                    if (!textarea) return
                    prefixSelectedLines(textarea, block, updateBlock, '## ')
                  }}
                  className={toolbarButtonClass(false)}
                >
                  H2
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const textarea = textareaRefs.current[block.id]
                    if (!textarea) return
                    prefixSelectedLines(textarea, block, updateBlock, '### ')
                  }}
                  className={toolbarButtonClass(false)}
                >
                  H3
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const textarea = textareaRefs.current[block.id]
                    if (!textarea) return
                    insertLink(textarea, block, updateBlock)
                  }}
                  className={toolbarButtonClass(false)}
                >
                  Link
                </button>
              </div>
              <span className="text-xs text-muted">Use the toolbar or write Markdown directly.</span>
            </div>

            <textarea
              ref={(element) => {
                if (element) {
                  textareaRefs.current[block.id] = element
                  autoResizeTextarea(element)
                }
              }}
              value={block.content}
              onChange={(event) => {
                updateBlock(block.id, { content: event.target.value })
                autoResizeTextarea(event.target)
              }}
              className="min-h-[120px] w-full resize-none overflow-hidden border-none bg-transparent text-foreground outline-none"
              placeholder="Start writing..."
            />
          </div>
        )
      case 'image':
        return (
          <div>
            {block.content ? (
              <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-3 py-2">
                  <span className="text-xs text-muted">Image framing</span>

                  <div className="flex flex-wrap items-center gap-2">
                    <div className={toolbarGroupClass}>
                      {(['full', 'left', 'right'] as const).map((layout) => (
                        <button
                          key={layout}
                          onClick={() => updateBlock(block.id, {
                            imageLayout: layout,
                            width: layout === 'full' ? 'full' : 'half',
                          })}
                          className={toolbarButtonClass((block.imageLayout || 'full') === layout)}
                        >
                          {layout === 'full' ? 'Full' : layout === 'left' ? 'Left' : 'Right'}
                        </button>
                      ))}
                    </div>

                    <div className={toolbarGroupClass}>
                      {(['top', 'center', 'bottom'] as const).map((position) => (
                        <button
                          key={position}
                          onClick={() => updateBlock(block.id, { verticalPosition: position })}
                          className={toolbarButtonClass((block.verticalPosition || 'top') === position)}
                          aria-label={`Align image ${position}`}
                          title={`Align ${position}`}
                        >
                          {position === 'top' && (
                            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                              <path d="M2 3H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                              <rect x="4" y="5" width="8" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                          )}
                          {position === 'center' && (
                            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                              <path d="M2 8H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2" />
                              <rect x="4" y="4.5" width="8" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                          )}
                          {position === 'bottom' && (
                            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                              <path d="M2 13H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                              <rect x="4" y="4" width="8" height="7" rx="1" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>

                    <div className={toolbarGroupClass}>
                      {(['left', 'center', 'right'] as const).map((position) => (
                        <button
                          key={position}
                          onClick={() => updateBlock(block.id, { horizontalPosition: position })}
                          className={toolbarButtonClass((block.horizontalPosition || 'left') === position)}
                          aria-label={`Align image ${position}`}
                          title={`Align ${position}`}
                        >
                          {position === 'left' && (
                            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                              <path d="M3 2V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                              <rect x="5" y="4" width="7" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                          )}
                          {position === 'center' && (
                            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                              <path d="M8 2V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 2" />
                              <rect x="4.5" y="4" width="7" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                          )}
                          {position === 'right' && (
                            <svg className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                              <path d="M13 2V14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                              <rect x="4" y="4" width="7" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
                            </svg>
                          )}
                        </button>
                      ))}
                    </div>

                    <button
                      onClick={() => updateBlock(block.id, { content: '' })}
                      className="rounded-full border border-red-500/20 px-3 py-1.5 text-xs text-red-400 transition-colors hover:bg-red-500/10"
                    >
                      Remove
                    </button>
                  </div>
                </div>

                <div className="relative h-64 overflow-hidden bg-black/10">
                  <img
                    src={block.content}
                    alt="Uploaded"
                    className="h-full w-full object-cover"
                    style={{ objectPosition: `${block.horizontalPosition || 'left'} ${block.verticalPosition || 'top'}` }}
                  />
                </div>

                <div className="border-t border-white/10 px-3 py-3">
                  <input
                    type="text"
                    value={block.caption || ''}
                    onChange={(event) => updateBlock(block.id, { caption: event.target.value })}
                    className={compactInputClass}
                    placeholder="Optional caption..."
                  />
                </div>
              </div>
            ) : (
              <label className="block cursor-pointer">
                <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-8 text-center transition-colors hover:border-brand-primary">
                  <p className="text-sm text-muted">Click to upload image</p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) handleImageUpload(block.id, file)
                  }}
                  className="hidden"
                />
              </label>
            )}
          </div>
        )
      case 'split':
        return (
          <div className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-3 py-2">
              <span className="text-xs text-muted">Side-by-side story block</span>

              <div className="flex flex-wrap items-center gap-2">
                <div className={toolbarGroupClass}>
                  {([
                    { value: 'image-left', label: 'Image Left' },
                    { value: 'image-right', label: 'Image Right' },
                  ] as const).map((layout) => (
                    <button
                      key={layout.value}
                      onClick={() => updateBlock(block.id, { splitLayout: layout.value })}
                      className={toolbarButtonClass((block.splitLayout || 'image-right') === layout.value)}
                    >
                      {layout.label}
                    </button>
                  ))}
                </div>

                <div className={toolbarGroupClass}>
                  {(['top', 'center', 'bottom'] as const).map((position) => (
                    <button
                      key={position}
                      onClick={() => updateBlock(block.id, { verticalPosition: position })}
                      className={toolbarButtonClass((block.verticalPosition || 'center') === position)}
                    >
                      {position}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 p-3 lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
              {block.splitLayout === 'image-left' && (
                <div>
                  {block.mediaUrl ? (
                    <div className="overflow-hidden rounded-xl border border-white/10 bg-black/10">
                      <div className="relative h-64 overflow-hidden">
                        <img
                          src={block.mediaUrl}
                          alt={block.mediaCaption || 'Split block image'}
                          className="h-full w-full object-cover"
                          style={{ objectPosition: `${block.horizontalPosition || 'center'} ${block.verticalPosition || 'center'}` }}
                        />
                      </div>
                      <div className="space-y-3 border-t border-white/10 px-3 py-3">
                        <input
                          type="text"
                          value={block.mediaCaption || ''}
                          onChange={(event) => updateBlock(block.id, { mediaCaption: event.target.value })}
                          className={compactInputClass}
                          placeholder="Optional image caption..."
                        />
                        <div className="flex gap-2">
                          <label className="cursor-pointer rounded-full border border-white/10 px-3 py-1.5 text-xs text-foreground transition-colors hover:border-brand-primary hover:text-brand-primary">
                            Replace image
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(event) => {
                                const file = event.target.files?.[0]
                                if (!file) return
                                readImageFile(file, (url) => updateBlock(block.id, { mediaUrl: url }))
                              }}
                              className="hidden"
                            />
                          </label>
                          <button
                            onClick={() => updateBlock(block.id, { mediaUrl: '', mediaCaption: '' })}
                            className="rounded-full border border-red-500/20 px-3 py-1.5 text-xs text-red-400 transition-colors hover:bg-red-500/10"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label className="block cursor-pointer rounded-xl border border-dashed border-white/10 bg-black/10 p-8 text-center transition-colors hover:border-brand-primary">
                      <p className="text-sm text-muted">Upload the image for this split layout</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) => {
                          const file = event.target.files?.[0]
                          if (!file) return
                          readImageFile(file, (url) => updateBlock(block.id, { mediaUrl: url }))
                        }}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              )}

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/10 px-3 py-2">
                  <div className={toolbarGroupClass}>
                    <button
                      type="button"
                      onClick={() => {
                        const textarea = textareaRefs.current[block.id]
                        if (!textarea) return
                        wrapSelection(textarea, block, updateBlock, '**')
                      }}
                      className={toolbarButtonClass(false)}
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const textarea = textareaRefs.current[block.id]
                        if (!textarea) return
                        wrapSelection(textarea, block, updateBlock, '*')
                      }}
                      className={toolbarButtonClass(false)}
                    >
                      I
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const textarea = textareaRefs.current[block.id]
                        if (!textarea) return
                        prefixSelectedLines(textarea, block, updateBlock, '## ')
                      }}
                      className={toolbarButtonClass(false)}
                    >
                      H2
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const textarea = textareaRefs.current[block.id]
                        if (!textarea) return
                        insertLink(textarea, block, updateBlock)
                      }}
                      className={toolbarButtonClass(false)}
                    >
                      Link
                    </button>
                  </div>
                  <span className="text-xs text-muted">Keep this section short and intentional.</span>
                </div>

                <textarea
                  ref={(element) => {
                    if (element) {
                      textareaRefs.current[block.id] = element
                      autoResizeTextarea(element)
                    }
                  }}
                  value={block.content}
                  onChange={(event) => {
                    updateBlock(block.id, { content: event.target.value })
                    autoResizeTextarea(event.target)
                  }}
                  className="min-h-[180px] w-full resize-none overflow-hidden rounded-xl border border-white/10 bg-black/10 px-4 py-4 text-foreground outline-none"
                  placeholder="Write the narrative that should sit beside the image..."
                />
              </div>

              {block.splitLayout !== 'image-left' && (
                <div>
                  {block.mediaUrl ? (
                    <div className="overflow-hidden rounded-xl border border-white/10 bg-black/10">
                      <div className="relative h-64 overflow-hidden">
                        <img
                          src={block.mediaUrl}
                          alt={block.mediaCaption || 'Split block image'}
                          className="h-full w-full object-cover"
                          style={{ objectPosition: `${block.horizontalPosition || 'center'} ${block.verticalPosition || 'center'}` }}
                        />
                      </div>
                      <div className="space-y-3 border-t border-white/10 px-3 py-3">
                        <input
                          type="text"
                          value={block.mediaCaption || ''}
                          onChange={(event) => updateBlock(block.id, { mediaCaption: event.target.value })}
                          className={compactInputClass}
                          placeholder="Optional image caption..."
                        />
                        <div className="flex gap-2">
                          <label className="cursor-pointer rounded-full border border-white/10 px-3 py-1.5 text-xs text-foreground transition-colors hover:border-brand-primary hover:text-brand-primary">
                            Replace image
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(event) => {
                                const file = event.target.files?.[0]
                                if (!file) return
                                readImageFile(file, (url) => updateBlock(block.id, { mediaUrl: url }))
                              }}
                              className="hidden"
                            />
                          </label>
                          <button
                            onClick={() => updateBlock(block.id, { mediaUrl: '', mediaCaption: '' })}
                            className="rounded-full border border-red-500/20 px-3 py-1.5 text-xs text-red-400 transition-colors hover:bg-red-500/10"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label className="block cursor-pointer rounded-xl border border-dashed border-white/10 bg-black/10 p-8 text-center transition-colors hover:border-brand-primary">
                      <p className="text-sm text-muted">Upload the image for this split layout</p>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(event) => {
                          const file = event.target.files?.[0]
                          if (!file) return
                          readImageFile(file, (url) => updateBlock(block.id, { mediaUrl: url }))
                        }}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
          </div>
        )
      case 'quote':
        return (
          <div className="rounded-r-xl border-l-4 border-brand-primary bg-white/[0.02] pl-4 py-3">
            <textarea
              ref={(element) => {
                if (element) {
                  textareaRefs.current[block.id] = element
                  autoResizeTextarea(element)
                }
              }}
              value={block.content}
              onChange={(event) => {
                updateBlock(block.id, { content: event.target.value })
                autoResizeTextarea(event.target)
              }}
              className="min-h-[60px] w-full resize-none overflow-hidden border-none bg-transparent text-lg italic text-foreground outline-none"
              placeholder="Enter your quote..."
            />
          </div>
        )
      case 'code':
        return (
          <div className={compactPanelClass}>
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2">
              <span className="text-xs text-muted">Code block</span>
              <div className="flex items-center gap-2">
                <select
                  value=""
                  onChange={(event) => {
                    if (!event.target.value) return
                    const preset = CODE_PRESETS.find(p => p.label === event.target.value)
                    if (preset) updateBlock(block.id, { content: preset.code, language: preset.language })
                    event.target.value = ''
                  }}
                  className="rounded-full border border-white/10 bg-[#26262d] px-3 py-1.5 text-xs text-muted outline-none cursor-pointer hover:border-white/20 transition-colors [&>option]:bg-[#26262d] [&>option]:text-foreground [&>optgroup]:bg-[#26262d]"
                >
                  <option value="">Insert preset…</option>
                  {CODE_PRESET_GROUPS.map(group => (
                    <optgroup key={group.label} label={group.label}>
                      {group.presets.map(p => (
                        <option key={p.label} value={p.label}>{p.label}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <select
                  value={block.language || 'javascript'}
                  onChange={(event) => updateBlock(block.id, { language: event.target.value })}
                  className="rounded-full border border-white/10 bg-[#26262d] px-3 py-1.5 text-xs text-foreground outline-none [&>option]:bg-[#26262d]"
                >
                  <option value="javascript">JavaScript</option>
                  <option value="typescript">TypeScript</option>
                  <option value="python">Python</option>
                  <option value="html">HTML</option>
                  <option value="css">CSS</option>
                  <option value="json">JSON</option>
                  <option value="bash">Bash</option>
                </select>
              </div>
            </div>
            <textarea
              value={block.content}
              onChange={(event) => updateBlock(block.id, { content: event.target.value })}
              className="min-h-[150px] w-full resize-none border-none bg-transparent p-4 font-mono text-sm text-foreground outline-none"
              placeholder="// Your code here"
            />
          </div>
        )
      case 'divider':
        return (
          <div className="py-4">
            <div className="border-t border-white/10" />
          </div>
        )
      case 'video':
        return (
          <div className={compactPanelClass}>
            <div className="border-b border-white/10 px-3 py-2 text-xs text-muted">Video embed</div>
            <div className="space-y-3 p-3">
              <input
                type="url"
                value={block.url || ''}
                onChange={(event) => updateBlock(block.id, { url: event.target.value })}
                className={compactInputClass}
                placeholder="YouTube or Vimeo URL..."
              />
              {block.url && (
                <div className="flex aspect-video items-center justify-center rounded-lg bg-black/10 text-sm text-muted">
                  Video preview: {block.url}
                </div>
              )}
            </div>
          </div>
        )
      case 'list':
        return (
          <div className={compactPanelClass}>
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2">
              <span className="text-xs text-muted">List style</span>
              <div className={toolbarGroupClass}>
                <button
                  onClick={() => updateBlock(block.id, { listType: 'bulleted' })}
                  className={toolbarButtonClass(block.listType === 'bulleted')}
                >
                  Bullet
                </button>
                <button
                  onClick={() => updateBlock(block.id, { listType: 'numbered' })}
                  className={toolbarButtonClass(block.listType === 'numbered')}
                >
                  Number
                </button>
              </div>
            </div>
            <div className="space-y-2 p-3">
              {(block.items || []).map((item, itemIndex) => (
                <div key={itemIndex} className="flex items-center gap-2 rounded-lg bg-black/10 px-2 py-2">
                  <span className="mt-1 text-muted">{block.listType === 'numbered' ? `${itemIndex + 1}.` : '-'}</span>
                  <input
                    type="text"
                    value={item}
                    onChange={(event) => {
                      const newItems = [...(block.items || [])]
                      newItems[itemIndex] = event.target.value
                      updateBlock(block.id, { items: newItems })
                    }}
                    className="flex-1 border-none bg-transparent text-foreground outline-none"
                    placeholder={`Item ${itemIndex + 1}`}
                  />
                  <button
                    onClick={() => {
                      const newItems = (block.items || []).filter((_, currentIndex) => currentIndex !== itemIndex)
                      updateBlock(block.id, { items: newItems })
                    }}
                    className="text-xs text-red-500 hover:text-red-400"
                  >
                    X
                  </button>
                </div>
              ))}
              <button
                onClick={() => updateBlock(block.id, { items: [...(block.items || []), ''] })}
                className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-brand-primary transition-colors hover:border-brand-primary hover:text-brand-secondary"
              >
                + Add item
              </button>
            </div>
          </div>
        )
      case 'button':
        return (
          <div className={compactPanelClass}>
            <div className="border-b border-white/10 px-3 py-2 text-xs text-muted">Call to action</div>
            <div className="space-y-3 p-3">
              <input
                type="text"
                value={block.buttonText || ''}
                onChange={(event) => updateBlock(block.id, { buttonText: event.target.value })}
                className={compactInputClass}
                placeholder="Button text..."
              />
              <input
                type="url"
                value={block.url || ''}
                onChange={(event) => updateBlock(block.id, { url: event.target.value })}
                className={compactInputClass}
                placeholder="Button URL..."
              />
              <div>
                <button className="rounded-full bg-brand-primary px-4 py-2 text-sm text-background transition-colors hover:bg-brand-secondary">
                  {block.buttonText || 'Click here'}
                </button>
              </div>
            </div>
          </div>
        )
      case 'link':
        return (
          <div className={compactPanelClass}>
            <div className="border-b border-white/10 px-3 py-2 text-xs text-muted">Link</div>
            <div className="space-y-3 p-3">
              <input
                type="text"
                value={block.content}
                onChange={(event) => updateBlock(block.id, { content: event.target.value })}
                className={compactInputClass}
                placeholder="Link text..."
              />
              <input
                type="url"
                value={block.url || ''}
                onChange={(event) => updateBlock(block.id, { url: event.target.value })}
                className={compactInputClass}
                placeholder="URL..."
              />
              <div className="pt-1">
                <a href={block.url || '#'} className="text-brand-primary underline hover:text-brand-secondary">
                  {block.content || 'Link text'}
                </a>
              </div>
            </div>
          </div>
        )
      case 'spacer':
        return (
          <div className={compactPanelClass}>
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2">
              <span className="text-xs text-muted">Spacer</span>
              <span className="text-xs text-muted">{block.height || 50}px</span>
            </div>
            <div className="space-y-3 p-3">
              <input
                type="range"
                min="20"
                max="200"
                value={block.height || 50}
                onChange={(event) => updateBlock(block.id, { height: parseInt(event.target.value, 10) })}
                className="w-full"
              />
              <div style={{ height: `${block.height || 50}px` }} className="rounded-lg border border-dashed border-white/10 bg-black/10" />
            </div>
          </div>
        )
      case 'gallery':
        return (
          <div className={compactPanelClass}>
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2">
              <span className="text-xs text-muted">Gallery</span>
              <div className="flex items-center gap-2">
                <div className={toolbarGroupClass}>
                  {[2, 3].map((columnCount) => (
                    <button
                      key={columnCount}
                      onClick={() => updateBlock(block.id, { galleryColumns: columnCount as 2 | 3 })}
                      className={toolbarButtonClass((block.galleryColumns || 3) === columnCount)}
                    >
                      {columnCount} Col
                    </button>
                  ))}
                </div>

                <label className="cursor-pointer rounded-full border border-white/10 px-3 py-1.5 text-xs text-foreground transition-colors hover:border-brand-primary hover:text-brand-primary">
                  Add images
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(event) => {
                      const files = Array.from(event.target.files || [])
                      files.forEach((file) => {
                        readImageFile(file, (url) => updateBlock(block.id, { items: [...(block.items || []), url] }))
                      })
                    }}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
            <div className={`grid gap-2 p-3 ${(block.galleryColumns || 3) === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {(block.items || []).map((image, imageIndex) => (
                <div key={imageIndex} className="relative aspect-square">
                  <img src={image} alt={`Gallery ${imageIndex + 1}`} className="h-full w-full rounded-lg object-cover" />
                  <button
                    onClick={() => {
                      const newItems = (block.items || []).filter((_, currentIndex) => currentIndex !== imageIndex)
                      updateBlock(block.id, { items: newItems })
                    }}
                    className="absolute right-1 top-1 rounded bg-red-500 px-1.5 py-0.5 text-xs text-white hover:bg-red-400"
                  >
                    X
                  </button>
                </div>
              ))}
            </div>
          </div>
        )
      case 'table':
        return (
          <div className={compactPanelClass}>
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3 py-2">
              <span className="text-xs text-muted">Table — {block.tableRows?.length || 0} rows × {block.tableHeaders?.length || 0} columns</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const cols = (block.tableHeaders || []).length
                    updateBlock(block.id, {
                      tableHeaders: [...(block.tableHeaders || []), `Column ${cols + 1}`],
                      tableRows: (block.tableRows || []).map((row) => [...row, '']),
                    })
                  }}
                  className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-brand-primary transition-colors hover:border-brand-primary"
                >
                  + Column
                </button>
                <button
                  onClick={() => {
                    const cols = (block.tableHeaders || []).length
                    updateBlock(block.id, {
                      tableRows: [...(block.tableRows || []), Array(cols).fill('')],
                    })
                  }}
                  className="rounded-full border border-white/10 px-3 py-1.5 text-xs text-brand-primary transition-colors hover:border-brand-primary"
                >
                  + Row
                </button>
              </div>
            </div>

            <div className="overflow-x-auto p-3">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    {(block.tableHeaders || []).map((header, colIndex) => (
                      <th key={colIndex} className="pb-2 pr-2 align-bottom">
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={header}
                            onChange={(event) => {
                              const newHeaders = [...(block.tableHeaders || [])]
                              newHeaders[colIndex] = event.target.value
                              updateBlock(block.id, { tableHeaders: newHeaders })
                            }}
                            className="w-full rounded-lg border border-brand-primary/30 bg-brand-primary/5 px-2 py-1.5 text-xs font-semibold text-foreground outline-none focus:border-brand-primary"
                            placeholder={`Column ${colIndex + 1}`}
                          />
                          {(block.tableHeaders || []).length > 1 && (
                            <button
                              onClick={() => {
                                const newHeaders = (block.tableHeaders || []).filter((_, i) => i !== colIndex)
                                const newRows = (block.tableRows || []).map((row) => row.filter((_, i) => i !== colIndex))
                                updateBlock(block.id, { tableHeaders: newHeaders, tableRows: newRows })
                              }}
                              className="shrink-0 rounded px-1 text-sm text-red-400 transition-colors hover:text-red-300"
                              title="Remove column"
                            >
                              ×
                            </button>
                          )}
                        </div>
                      </th>
                    ))}
                    <th className="w-8 pb-2" />
                  </tr>
                </thead>
                <tbody>
                  {(block.tableRows || []).map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, colIndex) => (
                        <td key={colIndex} className="py-1 pr-2">
                          <input
                            type="text"
                            value={cell}
                            onChange={(event) => {
                              const newRows = (block.tableRows || []).map((r, ri) =>
                                ri === rowIndex ? r.map((c, ci) => (ci === colIndex ? event.target.value : c)) : r,
                              )
                              updateBlock(block.id, { tableRows: newRows })
                            }}
                            className={compactInputClass}
                            placeholder="—"
                          />
                        </td>
                      ))}
                      <td className="py-1 pl-1">
                        {(block.tableRows || []).length > 1 && (
                          <button
                            onClick={() => {
                              const newRows = (block.tableRows || []).filter((_, i) => i !== rowIndex)
                              updateBlock(block.id, { tableRows: newRows })
                            }}
                            className="rounded px-2 py-1 text-xs text-red-400 transition-colors hover:text-red-300"
                          >
                            ×
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      case 'map':
        return (
          <MapBlockEditor block={block} onUpdate={(changes) => updateBlock(block.id, changes)} />
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-[500px] bg-transparent px-4 py-5 md:px-6 md:py-6">
      <div className="mx-auto max-w-5xl space-y-4">
        <div className="flex flex-col gap-3 px-2 py-1 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">{blocks.length} sections</span>
            <span>{menuDriven ? 'Editing directly on the page layout.' : 'Keep the layout simple and add only what you need.'}</span>
          </div>

          {!menuDriven && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => { setShowTemplates(!showTemplates); setShowBlockPalette(false) }}
                className="rounded-lg border border-border px-3 py-2 text-sm text-foreground transition-colors hover:border-brand-primary hover:text-brand-primary"
              >
                {showTemplates ? 'Hide Templates' : 'Templates'}
              </button>
              <button
                onClick={() => { setShowBlockPalette(!showBlockPalette); setShowTemplates(false) }}
                className={`rounded-lg border px-3 py-2 text-sm transition-colors ${
                  showBlockPalette
                    ? 'border-brand-primary text-brand-primary'
                    : 'border-border text-foreground hover:border-brand-primary hover:text-brand-primary'
                }`}
              >
                {showBlockPalette ? '✕ Close' : '+ Add block'}
              </button>
            </div>
          )}
        </div>

        {showBlockPalette && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-5">
              {BLOCK_GROUPS.map((group) => (
                <div key={group.label}>
                  <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted">{group.label}</p>
                  <div className="space-y-0.5">
                    {group.types.map((type) => (
                      <button
                        key={type}
                        onClick={() => { addBlock(type); setShowBlockPalette(false) }}
                        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs text-muted transition-colors hover:bg-white/5 hover:text-foreground"
                      >
                        <span className="shrink-0 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-muted/70">{BLOCK_META[type].icon}</span>
                        {BLOCK_META[type].label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {showTemplates && (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="mb-3 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-foreground">Templates</h3>
                <p className="mt-1 text-xs text-muted">Choose a starting structure, then edit as usual.</p>
              </div>
              <button
                onClick={() => setShowTemplates(false)}
                className="rounded-lg border border-border px-3 py-2 text-xs text-muted transition-colors hover:text-foreground"
              >
                Close
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {Object.entries(TEMPLATE_DEFINITIONS).map(([key, template]) => (
                <button
                  key={key}
                  onClick={() => loadTemplate(key as keyof typeof TEMPLATE_DEFINITIONS)}
                  className="rounded-xl border border-white/10 bg-[#232329] p-4 text-left transition-colors hover:border-brand-primary"
                >
                  <div className="text-sm font-semibold text-foreground">{template.name}</div>
                  <div className="mt-1 text-xs leading-5 text-muted">{template.description}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="content-builder-container flex flex-wrap gap-5 rounded-[28px] bg-transparent px-1 py-2 md:px-2">
          {blocks.length === 0 && (
            <div className="w-full rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-10 text-center">
              <h3 className="text-lg font-semibold text-foreground">Start writing</h3>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-muted">
                {menuDriven ? 'Use Insert for new sections and templates. The canvas stays intentionally quiet.' : 'Begin with a paragraph or load a template. The editor stays intentionally quiet.'}
              </p>
              {!menuDriven && (
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={() => setShowTemplates(true)}
                    className="rounded-lg border border-border px-4 py-2.5 text-sm text-foreground transition-colors hover:border-brand-primary hover:text-brand-primary"
                  >
                    Browse Templates
                  </button>
                  {QUICK_INSERT_TYPES.map((type) => (
                    <button
                      key={type}
                      onClick={() => addBlock(type)}
                      className="rounded-lg bg-brand-primary px-4 py-2.5 text-sm text-background transition-opacity hover:opacity-90"
                    >
                      Add {BLOCK_META[type].label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {blocks.map((block, index) => (
            <div
              key={block.id}
              draggable
              data-block-id={block.id}
              onDragStart={() => handleDragStart(index)}
              onDragOver={(event) => handleDragOver(event, index)}
              onDragEnd={handleDragEnd}
              className={`relative transition-all ${draggedIndex === index ? 'opacity-50' : ''} ${block.width === 'full' ? 'w-full' : block.width === 'half' ? 'w-[calc(50%-0.625rem)]' : 'w-[calc(33.333%-0.75rem)]'}`}
            >
              {!menuDriven && renderQuickInsertRow(index, `${block.id}-before`)}

              <div
                onClick={() => setEditingId(block.id)}
                className={`group relative mt-2 transition-all ${editingId === block.id ? 'rounded-2xl border border-brand-primary/70 bg-white/[0.03] p-4 shadow-[0_0_0_1px_rgba(37,99,235,0.18)]' : 'rounded-xl border border-transparent bg-transparent p-3 hover:border-white/10 hover:bg-white/[0.02]'}`}
              >
                <div className={`mb-4 flex flex-wrap items-start justify-between gap-4 ${editingId === block.id ? 'border-b border-white/10 pb-3' : 'pb-1 opacity-0 group-hover:opacity-100'}`}>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-foreground">{BLOCK_META[block.type].label}</h3>
                      <span className="rounded-full bg-white/[0.04] px-2 py-0.5 text-[11px] uppercase tracking-wide text-muted">Section {index + 1}</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted">{summarizeBlock(block)}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={(event) => {
                        event.stopPropagation()
                        moveBlock(index, 'up')
                      }}
                      disabled={index === 0}
                      className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-foreground transition-colors hover:border-brand-primary disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Up
                    </button>
                    <button
                      onClick={(event) => {
                        event.stopPropagation()
                        moveBlock(index, 'down')
                      }}
                      disabled={index === blocks.length - 1}
                      className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-foreground transition-colors hover:border-brand-primary disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Down
                    </button>
                    <button
                      onClick={(event) => {
                        event.stopPropagation()
                        deleteBlock(block.id)
                      }}
                      className="rounded-lg border border-red-500/20 px-2.5 py-1.5 text-xs text-red-500 transition-colors hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 ${editingId === block.id ? '' : 'hidden'}`}>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={(event) => {
                        event.stopPropagation()
                        updateBlock(block.id, { width: 'full' })
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${block.width === 'full' ? 'bg-brand-primary text-background' : 'bg-background text-muted hover:text-foreground'}`}
                    >
                      Full
                    </button>
                    <button
                      onClick={(event) => {
                        event.stopPropagation()
                        updateBlock(block.id, { width: 'half' })
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${block.width === 'half' ? 'bg-brand-primary text-background' : 'bg-background text-muted hover:text-foreground'}`}
                    >
                      Half
                    </button>
                    <button
                      onClick={(event) => {
                        event.stopPropagation()
                        updateBlock(block.id, { width: 'third' })
                      }}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${block.width === 'third' ? 'bg-brand-primary text-background' : 'bg-background text-muted hover:text-foreground'}`}
                    >
                      Third
                    </button>
                  </div>
                  <div className="text-xs text-muted">Drag to reorder. Resize from the right edge.</div>
                </div>

                {block.width !== 'full' && (
                  <div
                    onMouseDown={(event) => handleResizeStart(event, block.id)}
                    className="absolute bottom-0 right-0 top-0 w-2 cursor-ew-resize transition-colors hover:bg-brand-primary/20"
                    title="Drag to resize"
                  >
                    <div className="absolute right-0 top-1/2 h-12 w-1 -translate-y-1/2 rounded-full bg-border" />
                  </div>
                )}

                {renderBlockEditor(block)}
              </div>

              {index === blocks.length - 1 && !menuDriven && renderQuickInsertRow(index + 1, `${block.id}-after`)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
