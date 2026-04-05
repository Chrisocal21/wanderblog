import { Post, Trip, Subscriber, Settings } from '../types'

export type DataNS = 'user' | 'demo'

const STORAGE_KEYS = {
  POSTS: 'wanderblog-posts',
  TRIPS: 'wanderblog-trips',
  SUBSCRIBERS: 'wanderblog-subscribers',
  SETTINGS: 'wanderblog-settings',
}

function postKey(ns: DataNS = 'user') {
  return ns === 'demo' ? 'wanderblog-demo-posts' : STORAGE_KEYS.POSTS
}
function tripKey(ns: DataNS = 'user') {
  return ns === 'demo' ? 'wanderblog-demo-trips' : STORAGE_KEYS.TRIPS
}

const DATA_IMAGE_PREFIX = 'data:image/'
const COVER_MAX_DIMENSION = 1600
const CONTENT_IMAGE_MAX_DIMENSION = 1400
const GALLERY_IMAGE_MAX_DIMENSION = 1280
const COMPRESSED_IMAGE_TYPE = 'image/webp'
const COMPRESSED_IMAGE_QUALITY = 0.82

export interface AddSubscriberResult {
  status: 'created' | 'pending' | 'confirmed'
  subscriber: Subscriber
}

export interface SubscriberActionResult {
  success: boolean
  subscriber?: Subscriber
  message: string
}

// Posts
export function getPosts(ns: DataNS = 'user'): Post[] {
  const stored = localStorage.getItem(postKey(ns))
  if (!stored) return []
  const posts = JSON.parse(stored) as Array<Partial<Post>>
  return posts.map((post) => ({
    id: post.id || crypto.randomUUID(),
    title: post.title || 'Untitled',
    slug: post.slug || generateSlug(post.title || 'untitled') || ('post-' + (post.id?.slice(0, 8) ?? 'unknown')),
    coverImageUrl: post.coverImageUrl,
    excerpt: post.excerpt,
    contentJson: post.contentJson || '[]',
    status: post.status || 'draft',
    tripTag: post.tripTag,
    createdAt: post.createdAt || Date.now(),
    publishedAt: post.publishedAt,
    scheduledFor: post.scheduledFor,
  }))
}

export function getPost(id: string): Post | undefined {
  return getPosts().find(p => p.id === id)
}

function isInlineImage(value?: string): value is string {
  return !!value && value.startsWith(DATA_IMAGE_PREFIX)
}

function splitImagePositionSuffix(url: string): { imageUrl: string; suffix: string } {
  const positionIndex = url.indexOf('#position=')
  if (positionIndex === -1) {
    return { imageUrl: url, suffix: '' }
  }

  return {
    imageUrl: url.slice(0, positionIndex),
    suffix: url.slice(positionIndex),
  }
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Image could not be processed for storage.'))
    image.src = source
  })
}

async function compressImageDataUrl(dataUrl: string, maxDimension: number): Promise<string> {
  if (!isInlineImage(dataUrl)) {
    return dataUrl
  }

  try {
    const image = await loadImage(dataUrl)
    const longestSide = Math.max(image.width, image.height)
    const scale = longestSide > maxDimension ? maxDimension / longestSide : 1
    const width = Math.max(1, Math.round(image.width * scale))
    const height = Math.max(1, Math.round(image.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height

    const context = canvas.getContext('2d')
    if (!context) {
      return dataUrl
    }

    context.drawImage(image, 0, 0, width, height)

    const compressed = canvas.toDataURL(COMPRESSED_IMAGE_TYPE, COMPRESSED_IMAGE_QUALITY)
    return compressed.length < dataUrl.length ? compressed : dataUrl
  } catch {
    return dataUrl
  }
}

async function normalizePostForStorage(post: Post): Promise<Post> {
  let coverImageUrl = post.coverImageUrl
  if (coverImageUrl) {
    const { imageUrl, suffix } = splitImagePositionSuffix(coverImageUrl)
    if (isInlineImage(imageUrl)) {
      coverImageUrl = `${await compressImageDataUrl(imageUrl, COVER_MAX_DIMENSION)}${suffix}`
    }
  }

  try {
    const blocks = JSON.parse(post.contentJson || '[]') as Array<Record<string, unknown>>
    const normalizedBlocks = await Promise.all(
      blocks.map(async (block) => {
        const nextBlock = { ...block }

        if (block.type === 'image' && typeof block.content === 'string' && isInlineImage(block.content)) {
          nextBlock.content = await compressImageDataUrl(block.content, CONTENT_IMAGE_MAX_DIMENSION)
        }

        if (block.type === 'split' && typeof block.mediaUrl === 'string' && isInlineImage(block.mediaUrl)) {
          nextBlock.mediaUrl = await compressImageDataUrl(block.mediaUrl, CONTENT_IMAGE_MAX_DIMENSION)
        }

        if (block.type === 'gallery' && Array.isArray(block.items)) {
          nextBlock.items = await Promise.all(
            block.items.map((item) => (
              typeof item === 'string' && isInlineImage(item)
                ? compressImageDataUrl(item, GALLERY_IMAGE_MAX_DIMENSION)
                : item
            )),
          )
        }

        return nextBlock
      }),
    )

    return {
      ...post,
      coverImageUrl,
      contentJson: JSON.stringify(normalizedBlocks),
    }
  } catch {
    return {
      ...post,
      coverImageUrl,
    }
  }
}

export async function savePost(post: Post, ns: DataNS = 'user'): Promise<void> {
  const posts = getPosts(ns)
  const index = posts.findIndex(p => p.id === post.id)

  if (index >= 0) {
    posts[index] = post
  } else {
    posts.unshift(post)
  }

  const normalizedPosts = await Promise.all(posts.map((currentPost) => normalizePostForStorage(currentPost)))

  try {
    localStorage.setItem(postKey(ns), JSON.stringify(normalizedPosts))
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new Error('This browser storage is full. Large images were reduced, but there is still not enough room. Remove older local posts or clear local data and try again.')
    }

    throw error
  }
}

export function deletePost(id: string): void {
  const posts = getPosts().filter(p => p.id !== id)
  localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts))
}

export function isPostLive(post: Post, now = Date.now()): boolean {
  return post.status === 'published' && !!post.publishedAt && post.publishedAt <= now
}

export function getPublishedPosts(ns: DataNS = 'user'): Post[] {
  return getPosts(ns)
    .filter((post) => isPostLive(post))
    .sort((a, b) => (b.publishedAt || 0) - (a.publishedAt || 0))
}

// Trips
export function getTrips(ns: DataNS = 'user'): Trip[] {
  const stored = localStorage.getItem(tripKey(ns))
  if (!stored) return []

  const trips = JSON.parse(stored) as Array<Partial<Trip>>
  return trips.map((trip) => ({
    id: trip.id || crypto.randomUUID(),
    name: trip.name || 'Untitled Trip',
    slug: trip.slug || generateSlug(trip.name || 'untitled-trip'),
    description: trip.description,
    coverImageUrl: trip.coverImageUrl,
    startDate: trip.startDate,
    endDate: trip.endDate,
    createdAt: trip.createdAt || Date.now(),
  }))
}

export function saveTrip(trip: Trip, ns: DataNS = 'user'): void {
  const trips = getTrips(ns)
  const index = trips.findIndex(t => t.id === trip.id)
  
  if (index >= 0) {
    trips[index] = trip
  } else {
    trips.push(trip)
  }
  
  localStorage.setItem(tripKey(ns), JSON.stringify(trips))
}

export function deleteTrip(id: string): void {
  const trips = getTrips().filter(t => t.id !== id)
  localStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(trips))
}

export function getTripBySlug(slug: string, ns: DataNS = 'user'): Trip | undefined {
  return getTrips(ns).find((trip) => trip.slug === slug)
}

export function getTripByName(name: string, ns: DataNS = 'user'): Trip | undefined {
  const normalizedName = name.trim().toLowerCase()
  return getTrips(ns).find((trip) => trip.name.trim().toLowerCase() === normalizedName)
}

export function getTripForPost(post: Post, ns: DataNS = 'user'): Trip | undefined {
  if (!post.tripTag) return undefined
  return getTripByName(post.tripTag, ns) || getTripBySlug(generateSlug(post.tripTag), ns)
}

export function getPublishedPostsForTrip(slug: string, ns: DataNS = 'user'): Post[] {
  const trip = getTripBySlug(slug, ns)
  if (!trip) return []

  return getPublishedPosts(ns).filter((post) => {
    const postTrip = getTripForPost(post, ns)
    return postTrip?.id === trip.id
  })
}

export function getTripPostSequence(post: Post, ns: DataNS = 'user'): Post[] {
  const trip = getTripForPost(post, ns)
  if (!trip) return []

  return getPublishedPostsForTrip(trip.slug, ns)
    .slice()
    .sort((a, b) => (a.publishedAt || a.createdAt) - (b.publishedAt || b.createdAt))
}

export function getAdjacentTripPosts(post: Post, ns: DataNS = 'user'): { previousPost?: Post; nextPost?: Post } {
  const sequence = getTripPostSequence(post, ns)
  const currentIndex = sequence.findIndex((candidate) => candidate.id === post.id)

  if (currentIndex === -1) {
    return {}
  }

  return {
    previousPost: currentIndex > 0 ? sequence[currentIndex - 1] : undefined,
    nextPost: currentIndex < sequence.length - 1 ? sequence[currentIndex + 1] : undefined,
  }
}

// Subscribers
export function getSubscribers(): Subscriber[] {
  const stored = localStorage.getItem(STORAGE_KEYS.SUBSCRIBERS)
  if (!stored) return []

  const subscribers = JSON.parse(stored) as Array<Partial<Subscriber> & { email?: string; id?: string }>
  return subscribers.map((subscriber) => ({
    id: subscriber.id || crypto.randomUUID(),
    email: (subscriber.email || '').trim().toLowerCase(),
    confirmed: !!subscriber.confirmed && !subscriber.unsubscribedAt,
    subscribedAt: subscriber.subscribedAt || Date.now(),
    confirmedAt: subscriber.confirmedAt,
    unsubscribedAt: subscriber.unsubscribedAt,
    confirmationToken: subscriber.confirmationToken || crypto.randomUUID(),
    unsubscribeToken: subscriber.unsubscribeToken || crypto.randomUUID(),
  }))
}

function saveSubscribers(subscribers: Subscriber[]): void {
  localStorage.setItem(STORAGE_KEYS.SUBSCRIBERS, JSON.stringify(subscribers))
}

export function addSubscriber(email: string): AddSubscriberResult {
  const normalizedEmail = email.trim().toLowerCase()
  const subscribers = getSubscribers()

  const existingSubscriber = subscribers.find((subscriber) => subscriber.email === normalizedEmail)

  if (existingSubscriber) {
    if (existingSubscriber.unsubscribedAt) {
      const reactivatedSubscriber: Subscriber = {
        ...existingSubscriber,
        confirmed: false,
        confirmedAt: undefined,
        unsubscribedAt: undefined,
        subscribedAt: Date.now(),
        confirmationToken: crypto.randomUUID(),
      }

      const nextSubscribers = subscribers.map((subscriber) => (
        subscriber.id === reactivatedSubscriber.id ? reactivatedSubscriber : subscriber
      ))

      saveSubscribers(nextSubscribers)
      return { status: 'created', subscriber: reactivatedSubscriber }
    }

    if (existingSubscriber.confirmed) {
      return { status: 'confirmed', subscriber: existingSubscriber }
    }

    return { status: 'pending', subscriber: existingSubscriber }
  }

  const subscriber: Subscriber = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    confirmed: false,
    subscribedAt: Date.now(),
    confirmationToken: crypto.randomUUID(),
    unsubscribeToken: crypto.randomUUID(),
  }

  subscribers.push(subscriber)
  saveSubscribers(subscribers)

  return { status: 'created', subscriber }
}

export function confirmSubscriber(token: string): SubscriberActionResult {
  const subscribers = getSubscribers()
  const subscriber = subscribers.find((currentSubscriber) => currentSubscriber.confirmationToken === token)

  if (!subscriber || subscriber.unsubscribedAt) {
    return {
      success: false,
      message: 'This confirmation link is no longer valid.',
    }
  }

  if (subscriber.confirmed) {
    return {
      success: true,
      subscriber,
      message: 'Your subscription was already confirmed.',
    }
  }

  const confirmedSubscriber: Subscriber = {
    ...subscriber,
    confirmed: true,
    confirmedAt: Date.now(),
  }

  saveSubscribers(
    subscribers.map((currentSubscriber) => (
      currentSubscriber.id === confirmedSubscriber.id ? confirmedSubscriber : currentSubscriber
    )),
  )

  return {
    success: true,
    subscriber: confirmedSubscriber,
    message: 'Your email is confirmed. You will hear about the next post.',
  }
}

export function unsubscribeSubscriber(token: string): SubscriberActionResult {
  const subscribers = getSubscribers()
  const subscriber = subscribers.find((currentSubscriber) => currentSubscriber.unsubscribeToken === token)

  if (!subscriber) {
    return {
      success: false,
      message: 'This unsubscribe link is no longer valid.',
    }
  }

  if (subscriber.unsubscribedAt) {
    return {
      success: true,
      subscriber,
      message: 'This email address is already unsubscribed.',
    }
  }

  const unsubscribedSubscriber: Subscriber = {
    ...subscriber,
    confirmed: false,
    unsubscribedAt: Date.now(),
    confirmationToken: crypto.randomUUID(),
  }

  saveSubscribers(
    subscribers.map((currentSubscriber) => (
      currentSubscriber.id === unsubscribedSubscriber.id ? unsubscribedSubscriber : currentSubscriber
    )),
  )

  return {
    success: true,
    subscriber: unsubscribedSubscriber,
    message: 'You have been unsubscribed from new post emails.',
  }
}

export function deleteSubscriber(id: string): void {
  saveSubscribers(getSubscribers().filter(s => s.id !== id))
}

export function getSubscriberByEmail(email: string): import('../types').Subscriber | undefined {
  return getSubscribers().find(s => s.email.toLowerCase() === email.trim().toLowerCase())
}

export function exportAllData(): void {
  const data = {
    exportedAt: new Date().toISOString(),
    version: 1,
    settings: getSettings(),
    posts: getPosts(),
    trips: getTrips(),
    subscribers: getSubscribers(),
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `wanderblog-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importData(json: string): { ok: boolean; error?: string } {
  try {
    const data = JSON.parse(json)
    if (typeof data !== 'object' || data === null) return { ok: false, error: 'Invalid backup file.' }
    if (data.posts && Array.isArray(data.posts)) {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(data.posts))
    }
    if (data.trips && Array.isArray(data.trips)) {
      localStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(data.trips))
    }
    if (data.subscribers && Array.isArray(data.subscribers)) {
      localStorage.setItem(STORAGE_KEYS.SUBSCRIBERS, JSON.stringify(data.subscribers))
    }
    if (data.settings && typeof data.settings === 'object') {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(data.settings))
    }
    return { ok: true }
  } catch {
    return { ok: false, error: 'Could not parse backup file. Make sure it is a valid wanderblog JSON export.' }
  }
}

export function getStorageUsageBytes(): number {
  let total = 0
  for (const key in localStorage) {
    if (Object.prototype.hasOwnProperty.call(localStorage, key)) {
      total += (localStorage.getItem(key)?.length ?? 0) * 2
    }
  }
  return total
}

export function clearUserData(): void {
  localStorage.removeItem('wanderblog-posts')
  localStorage.removeItem('wanderblog-trips')
  localStorage.removeItem('wanderblog-subscribers')
}

export function getSubscriberConfirmationUrl(token: string): string {
  return `${window.location.origin}/subscribe/confirm?token=${encodeURIComponent(token)}`
}

export function getSubscriberUnsubscribeUrl(token: string): string {
  return `${window.location.origin}/subscribe/unsubscribe?token=${encodeURIComponent(token)}`
}

// Settings
export function getSettings(): Settings {
  const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS)
  return stored ? JSON.parse(stored) : {
    blog_title: 'Wanderblog',
    theme: 'dark',
    brand_primary: '#E8A87C',
    brand_secondary: '#D4AF37',
    brand_tertiary: '#7BC5AE',
    logo_url: undefined,
    favicon_url: undefined,
    icon_url: undefined,
    
    // Typography defaults
    heading_font: 'Inter',
    body_font: 'Inter',
    font_scale: 'medium',
    
    // Appearance defaults
    border_radius: 'lg',
    shadow_style: 'md',
    header_style: 'sticky',
    
    // Layout defaults
    post_grid_columns: 3,
    content_max_width: 'wide',
    
    // Social links
    social_twitter: undefined,
    social_instagram: undefined,
    social_github: undefined,
    social_youtube: undefined,
    social_custom_label: undefined,
    social_custom_url: undefined,

    // About
    about_name: undefined,
    about_bio: undefined,
    about_avatar_url: undefined,

    // Location
    currently_in: undefined,

    // Tagline
    tagline: undefined,

    // Empty state
    no_posts_message: undefined,

    // SEO & sharing
    site_description: undefined,
    og_image_url: undefined,

    // Footer
    footer_text: undefined,
  }
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings))
}

// Utility
export function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function uniqueTripSlug(base: string, excludeId?: string, ns: DataNS = 'user'): string {
  const existing = getTrips(ns)
  let slug = base
  let n = 2
  while (existing.some(t => t.slug === slug && t.id !== excludeId)) {
    slug = `${base}-${n++}`
  }
  return slug
}

export function uniquePostSlug(base: string, excludeId?: string, ns: DataNS = 'user'): string {
  const existing = getPosts(ns)
  let slug = base
  let n = 2
  while (existing.some(p => p.slug === slug && p.id !== excludeId)) {
    slug = `${base}-${n++}`
  }
  return slug
}

export function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

function stripInlineFormatting(content: string): string {
  return content
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/^#{2,3}\s+/gm, '')
}

export function getExcerpt(contentJson: string, manualExcerpt?: string, maxLength = 160): string {
  if (manualExcerpt?.trim()) {
    return manualExcerpt.trim()
  }

  try {
    const blocks = JSON.parse(contentJson || '[]') as Array<Record<string, unknown>>
    const firstTextBlock = blocks.find((block) => block.type === 'text' || block.type === 'quote' || block.type === 'heading')

    if (firstTextBlock && typeof firstTextBlock.content === 'string') {
      const normalized = stripInlineFormatting(firstTextBlock.content).replace(/\s+/g, ' ').trim()
      if (!normalized) return ''
      return normalized.length > maxLength ? `${normalized.slice(0, maxLength).trimEnd()}...` : normalized
    }
  } catch {
    return ''
  }

  return ''
}

export function estimateReadTime(contentJson: string): number {
  try {
    // Rough estimate: 200 words per minute
    const blocks = JSON.parse(contentJson || '[]')
    
    // Extract text from our custom ContentBlock format
    const text = blocks
      .map((block: any) => {
        if (block.type === 'text' || block.type === 'heading' || block.type === 'quote') {
          return block.content || ''
        }
        if (block.type === 'list' && block.items) {
          return block.items.join(' ')
        }
        return ''
      })
      .join(' ')
    
    const words = text.split(/\s+/).filter((word: string) => word.length > 0).length
    return Math.max(1, Math.ceil(words / 200))
  } catch (error) {
    console.error('Error estimating read time:', error)
    return 1
  }
}
