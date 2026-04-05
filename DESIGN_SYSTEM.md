# Wanderblog Design System

> Complete style reference for building this image-forward, dark-mode travel blog
> *Adapted from Meanwhile Design System v1.0*

---

## 📐 Core Design Principles

### 1. **Theme Flexibility**
Supports both light and dark modes. Blog owner chooses their preferred default theme in settings. Readers can toggle if desired (optional feature). Both themes make travel photos pop with proper contrast.

### 2. **Image-First Content**
Every blog post leads with a full-bleed hero image. The image is not decorative—it's the entry point to the story.

### 3. **Tone-Driven Color**
Color is used sparingly and meaningfully. Accent colors represent emotional tone or trip categories, not arbitrary brand colors.

### 4. **Glassmorphic Overlays**
UI elements use frosted glass effects (`backdrop-blur-sm`) with dark transparency for a modern, layered feel.

### 5. **Mobile-First Touch Interactions**
Designed for readers on phones—thumb-friendly interactions, smooth scrolling, and responsive grids.

---

## 🎨 Color System

### Customizable Branding

**The blog owner can customize everything from the admin dashboard:**
- **Theme mode**: Light, Dark, or Auto (follows system preference)
- **Primary accent color** (CTAs, links, focus states)
- **Secondary accent color** (categories/tags)
- **Tertiary accent color** (highlights, special states)

**What's fixed:**
- Color relationships (contrast ratios for accessibility)
- Semantic color purposes (what each color is used for)

### Base Palette — Light Mode

```css
/* Backgrounds */
--background: #18181B        /* Main app background */
--card-bg: #27272A           /* Card surfaces */
--elevated: #3F3F46          /* Modals, dropdowns, higher z-index */

/* Text */
--foreground: #E4E4E7        /* Primary text (high contrast) */
--foreground-muted: #A1A1AA  /* Secondary text, metadata */
--foreground-disabled: #71717A /* Disabled states */

/* Borders */
--border: #3F3F46            /* Subtle separators */
```

**Usage in Tailwind:**
```jsx
bg-background
bg-card
bg-elevated
text-foreground
text-muted
text-disabled
border-border
```

**Configure in `tailwind.config.js`:**
```js
module.exports = {
  darkMode: 'class', // Enable class-based dark mode
  theme: {
    extend: {
      colors: {
        // Semantic colors (theme-aware via CSS custom properties)
        background: 'var(--background)',
        card: 'var(--card-bg)',
        elevated: 'var(--elevated)',
        foreground: 'var(--foreground)',
        muted: 'var(--foreground-muted)',
        disabled: 'var(--foreground-disabled)',
        border: 'var(--border)',
        
        // Brand colors (dynamic via CSS custom properties)
        'brand-primary': 'var(--brand-primary, #E8A87C)',
        'brand-secondary': 'var(--brand-secondary, #D4AF37)',
        'brand-tertiary': 'var(--brand-tertiary, #7BC5AE)',
      }
    }
  }
}
```

**Usage with Tailwind classes:**
```jsx
// Background using brand color
<button className="bg-brand-primary text-background">

// Text color
<span className="text-brand-secondary">

// Border with opacity
<div className="border border-brand-tertiary/30">

// Background with opacity
<div className="bg-brand-primary/20">
```

### Brand Colors (Customizable)

These are **customizable by the blog owner** in the admin dashboard under Branding Settings. Defaults shown below.

```css
/* Default brand colors (can be overridden) */
--brand-primary: #E8A87C     /* Primary accent (buttons, links, CTAs) */
--brand-secondary: #D4AF37   /* Secondary accent (categories, tags) */
--brand-tertiary: #7BC5AE    /* Tertiary accent (highlights, special states) */
```

**When to use brand colors:**
- Border when card is active/expanded → `--brand-primary`
- Trip/category badges → `--brand-secondary`
- Button backgrounds (CTAs like "Subscribe", "Read More") → `--brand-primary`
- Focus states → `--brand-tertiary`
- Link hover colors → `--brand-primary`

**How it works:**
- Blog owner sets colors in admin dashboard
- Colors stored in D1 `settings` table
- CSS custom properties updated dynamically on page load
- All components reference CSS variables, not hard-coded hex values

**Blog adaptation examples:**
```jsx
// Trip/category badges (using CSS custom properties)
<span 
  className="px-3 py-1.5 rounded-full text-xs font-medium"
  style={{
    backgroundColor: 'var(--brand-secondary-bg)',  // 20% opacity variant
    color: 'var(--brand-secondary)',
    borderColor: 'var(--brand-secondary-border)',   // 30% opacity variant
    border: '1px solid'
  }}
>
  Solo Travel
</span>

// Or use Tailwind with CSS variables configured
<span className="bg-brand-secondary/20 text-brand-secondary border border-brand-secondary/30 px-3 py-1.5 rounded-full text-xs font-medium">
  Adventure
</span>
```

**Setting up theme and brand colors:**
```jsx
// In your root layout component or App.tsx
import { useEffect, useState } from 'react';

function loadSettings() {
  // For development: load from localStorage first
  const saved = localStorage.getItem('wanderblog-settings');
  if (saved) return JSON.parse(saved);
  
  // Fallback defaults
  return {
    theme: 'dark', // 'light', 'dark', or 'auto'
    brand_primary: '#E8A87C',
    brand_secondary: '#D4AF37',
    brand_tertiary: '#7BC5AE',
  };
}

export function App() {
  const [settings, setSettings] = useState(loadSettings);

  useEffect(() => {
    // Apply theme class to html element
    const root = document.documentElement;
    
    if (settings.theme === 'auto') {
      // Follow system preference
      const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
      root.classList.toggle('dark', darkModeQuery.matches);
      
      // Listen for system theme changes
      const listener = (e) => root.classList.toggle('dark', e.matches);
      darkModeQuery.addEventListener('change', listener);
      return () => darkModeQuery.removeEventListener('change', listener);
    } else {
      // Use explicit theme
      root.classList.toggle('dark', settings.theme === 'dark');
    }
  }, [settings.theme]);

  useEffect(() => {
    // Apply CSS custom properties for theme colors
    const root = document.documentElement;
    const isDark = root.classList.contains('dark');
    
    // Base colors (theme-dependent)
    if (isDark) {
      root.style.setProperty('--background', '#18181B');
      root.style.setProperty('--card-bg', '#27272A');
      root.style.setProperty('--elevated', '#3F3F46');
      root.style.setProperty('--foreground', '#E4E4E7');
      root.style.setProperty('--foreground-muted', '#A1A1AA');
      root.style.setProperty('--foreground-disabled', '#71717A');
      root.style.setProperty('--border', '#3F3F46');
    } else {
      root.style.setProperty('--background', '#FFFFFF');
      root.style.setProperty('--card-bg', '#F4F4F5');
      root.style.setProperty('--elevated', '#E4E4E7');
      root.style.setProperty('--foreground', '#18181B');
      root.style.setProperty('--foreground-muted', '#52525B');
      root.style.setProperty('--foreground-disabled', '#A1A1AA');
      root.style.setProperty('--border', '#E4E4E7');
    }
    
    // Brand colors (theme-independent)
    root.style.setProperty('--brand-primary', settings.brand_primary);
    root.style.setProperty('--brand-secondary', settings.brand_secondary);
    root.style.setProperty('--brand-tertiary', settings.brand_tertiary);
  }, [settings]);
  
  return (
    // Your app content
  );
}
```

**Saving settings (for development):**
```jsx
function saveSettings(newSettings) {
  localStorage.setItem('wanderblog-settings', JSON.stringify(newSettings));
  setSettings(newSettings);
  
  // TODO: When backend is ready, also POST to /api/settings
  // await fetch('/api/settings', {
  //   method: 'PUT',
  //   body: JSON.stringify(newSettings)
  // });
}
```

### UI Colors (Fixed)

```css
--focus-ring: var(--brand-tertiary)  /* Keyboard focus (uses tertiary brand color) */
--error: #EF4444                     /* Form errors, destructive actions */
--success: #10B981                   /* Success messages, confirmations */
```

---

## ✍️ Typography

### Font Stack

**Primary Font:** Geist Sans (via Vercel's `next/font` or Google Fonts)

```jsx
import { Geist } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Apply in layout
<body className={geistSans.variable}>
```

**Monospace:** Geist Mono (for code blocks if she ever shares technical travel tips)

```jsx
import { Geist_Mono } from "next/font/google";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
```

### Type Scale

```jsx
// Display heading (homepage hero)
<h1 className="text-5xl font-bold text-foreground leading-tight">

// Page heading
<h1 className="text-4xl font-bold text-foreground">

// Card heading (post titles)
<h2 className="text-2xl font-semibold text-foreground leading-tight">

// Section heading
<h3 className="text-xl font-semibold text-foreground">

// Body text (post paragraphs)
<p className="text-base text-foreground leading-relaxed">

// Small text (metadata, byline, dates)
<span className="text-sm text-muted">

// Micro text (badges, labels)
<span className="text-xs font-medium text-foreground/90">
```

### Text Effects for Overlaid Content

When text appears over images, **always** use `drop-shadow-lg` for readability:

```jsx
<h2 className="text-2xl font-semibold text-foreground drop-shadow-lg">
  Exploring the Streets of Tokyo
</h2>
```

This creates a soft glow that ensures legibility on any background photo.

---

## 🖼️ The Image-Forward Card (Signature Pattern)

This is the **core pattern** for every travel post preview. Master this, and you have the foundation for everything.

### Anatomy

```jsx
<article className="relative overflow-hidden rounded-xl bg-card h-[400px]">
  
  {/* Layer 1: Full-bleed background image */}
  <div 
    className="absolute inset-0 bg-cover bg-center"
    style={{ backgroundImage: `url(${post.coverImageUrl})` }}
  />
  
  {/* Layer 2: Dark gradient overlay (creates reading surface) */}
  <div 
    className="absolute inset-0"
    style={{
      background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0) 100%)'
    }}
  />
  
  {/* Layer 3: Glassmorphic badges (top layer, absolute positioned) */}
  <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
    <span className="text-xs font-medium text-foreground/90">{post.tripTag}</span>
  </div>
  
  {/* Layer 4: Content (sits in gradient, bottom-aligned) */}
  <div className="relative p-6 flex flex-col justify-end h-full">
    <h2 className="text-2xl font-semibold text-foreground leading-tight mb-2 drop-shadow-lg">
      {post.title}
    </h2>
    <p className="text-sm text-muted drop-shadow-lg">
      {formatDate(post.publishedAt)} • {estimateReadTime(post.contentJson)} min read
    </p>
  </div>
  
</article>
```

### Key Details

**Gradient Math:**
- Bottom (0%): `rgba(0,0,0,0.9)` — Nearly opaque, creates solid reading surface
- Middle (50%): `rgba(0,0,0,0.6)` — 60% opacity
- Top (100%): `rgba(0,0,0,0)` — Fully transparent, photo shows through

This ensures text at the bottom is always readable while keeping the top of the image vibrant.

**Aspect Ratios:**
- Preview cards: `16/9` (landscape)
- Hero sections: `aspect-ratio: auto` (height driven by content)
- Portrait posts: `3/4` (for stories/galleries)

**Border Radius:**
- Cards: `rounded-xl` (12px)
- Badges: `rounded-full` (pill shape)
- Buttons: `rounded-full` or `rounded-lg`

---

## 🧩 Glassmorphic UI Elements

### Badge (Trip Tag, Category, Read Time)

```jsx
<div className="inline-flex items-center gap-2 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
  <span className="text-xs font-medium text-foreground/90">Japan 2025</span>
</div>
```

**Properties:**
- `bg-black/60` — 60% opacity black background
- `backdrop-blur-sm` — Frosted glass blur effect
- `rounded-full` — Perfect pill shape
- `text-foreground/90` — 90% opacity text (softer than pure white)

**With Icon:**
```jsx
<div className="flex items-center gap-2 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
  <svg className="w-4 h-4">...</svg>
  <span className="text-xs font-medium text-foreground/90">5 min read</span>
</div>
```

### Floating Header Bar

```jsx
<header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
  <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
    <h1 className="text-xl font-semibold text-foreground">Wanderblog</h1>
    
    <nav className="flex gap-6">
      <a href="/" className="text-sm text-muted hover:text-foreground transition-colors">
        Home
      </a>
      <a href="/trips" className="text-sm text-muted hover:text-foreground transition-colors">
        Trips
      </a>
      <a href="/subscribe" className="text-sm text-muted hover:text-foreground transition-colors">
        Subscribe
      </a>
    </nav>
  </div>
</header>
```

**Properties:**
- `sticky top-0` — Sticks to top on scroll
- `bg-background/80` — 80% opacity background (not fully opaque)
- `backdrop-blur-md` — Strong blur for readability
- `z-50` — Above content

---

## 🎬 Interactive States & Animations

### Card Hover/Active

```jsx
<article className="
  relative overflow-hidden rounded-xl bg-card cursor-pointer
  transition-all duration-300
  hover:scale-[1.02]
  active:scale-[0.98]
">
```

**Breakdown:**
- `transition-all duration-300` — Smooth transitions (300ms)
- `hover:scale-[1.02]` — Subtle 2% scale on hover (feels responsive)
- `active:scale-[0.98]` — Momentary scale down when pressed (tactile feedback)

### Expanded State (for interactive cards)

```jsx
const [isExpanded, setIsExpanded] = useState(false);

<article 
  className={`
    transition-all duration-300
    ${isExpanded ? 'border-2 border-brand-primary' : 'border border-transparent'}
  `}
>
```

### Button States

```jsx
<button className="
  px-4 py-2 rounded-full text-sm font-medium
  bg-brand-primary text-background
  transition-all duration-200
  hover:opacity-90
  active:scale-95
  focus-visible:ring-2 focus-visible:ring-brand-tertiary focus-visible:ring-offset-2 focus-visible:ring-offset-background
">
  Subscribe
</button>
```

**States:**
- Hover: Slight opacity reduction (`opacity-90`)
- Active: Scale down (`scale-95`)
- Focus: Focus ring in tertiary brand color (keyboard accessible)

---

## 📱 Responsive Layout

### Grid System

```jsx
{/* 1 column mobile, 2 tablet, 3 desktop */}
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

{/* 1 column mobile, 2 desktop (for wider cards) */}
<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

{/* Featured + Grid hybrid */}
<div className="space-y-6">
  {/* Full-width featured post */}
  <FeaturedPostCard post={featuredPost} />
  
  {/* Grid of recent posts */}
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {posts.map(post => <PostCard key={post.id} post={post} />)}
  </div>
</div>
```

### Container Widths

```jsx
{/* Standard content width */}
<div className="max-w-7xl mx-auto px-4">

{/* Narrow prose width (for article reading) */}
<div className="max-w-3xl mx-auto px-4">

{/* Full bleed (edge-to-edge images) */}
<div className="w-full">
```

### Spacing Scale

```css
gap-1: 4px   (tight spacing, inline elements)
gap-2: 8px   (button groups)
gap-4: 16px  (card grids - most common)
gap-6: 24px  (section spacing)
gap-8: 32px  (major sections)

p-4: 16px    (mobile padding)
p-6: 24px    (card padding)
p-8: 32px    (section padding)
```

---

## 📝 Travel Blog Specific Patterns

### Homepage Layout

```jsx
export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      
      {/* Hero/Featured Section */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <FeaturedPostCard post={featuredPost} />
      </section>
      
      {/* Recent Posts Grid */}
      <section className="max-w-7xl mx-auto px-4 py-8">
        <h2 className="text-2xl font-semibold text-foreground mb-6">
          Recent Adventures
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {posts.map(post => (
            <PostPreviewCard key={post.id} post={post} />
          ))}
        </div>
      </section>
      
      {/* Subscribe CTA */}
      <section className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h2 className="text-3xl font-bold text-foreground mb-4">
          Never Miss an Adventure
        </h2>
        <p className="text-muted mb-6">
          Get an email whenever a new story goes live. No spam, just travel.
        </p>
        <SubscribeForm />
      </section>
      
    </main>
  );
}
```

### Post Preview Card Component

```jsx
export function PostPreviewCard({ post }) {
  return (
    <Link to={`/post/${post.slug}`}>
      <article className="
        relative overflow-hidden rounded-xl bg-card 
        cursor-pointer transition-all duration-300
        hover:scale-[1.02] active:scale-[0.98]
        aspect-[16/9]
      ">
        {/* Background Image from R2 */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${post.coverImageUrl})` }}
        />
        
        {/* Gradient Overlay */}
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0) 100%)'
          }}
        />
        
        {/* Trip Tag Badge */}
        {post.tripTag && (
          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
            <span className="text-xs font-medium text-foreground/90">
              {post.tripTag}
            </span>
          </div>
        )}
        
        {/* Read Time Badge */}
        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
          <span className="text-xs font-medium text-foreground/90">
            {estimateReadTime(post.contentJson)} min
          </span>
        </div>
        
        {/* Content */}
        <div className="relative p-6 flex flex-col justify-end h-full">
          <h2 className="text-2xl font-semibold text-foreground leading-tight mb-2 drop-shadow-lg">
            {post.title}
          </h2>
          
          <div className="flex items-center gap-2 text-sm text-muted drop-shadow-lg">
            <time dateTime={post.publishedAt}>
              {formatDate(post.publishedAt)}
            </time>
          </div>
        </div>
      </article>
    </Link>
  );
}
```

### Single Post Page

```jsx
export default function PostPage({ post }) {
  return (
    <article className="min-h-screen bg-background">
      
      {/* Hero Section (60% viewport height) */}
      <div className="relative h-[60vh] overflow-hidden">
        {/* Background Image from R2 */}
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${post.coverImageUrl})` }}
        />
        
        {/* Gradient to content */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background" />
        
        {/* Hero Content */}
        <div className="relative max-w-4xl mx-auto px-4 h-full flex flex-col justify-end pb-12">
          
          {/* Trip Tag */}
          {post.tripTag && (
            <div className="mb-4">
              <span className="bg-black/60 backdrop-blur-sm px-4 py-2 rounded-full text-sm font-medium">
                {post.tripTag}
              </span>
            </div>
          )}
          
          {/* Title */}
          <h1 className="text-5xl font-bold text-foreground leading-tight mb-6 drop-shadow-lg">
            {post.title}
          </h1>
          
          {/* Meta */}
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted drop-shadow-lg">
              {formatDate(post.publishedAt)} • {estimateReadTime(post.contentJson)} min read
            </p>
          </div>
        </div>
      </div>
      
      {/* Article Content (BlockNote renders here) */}
      <div className="max-w-3xl mx-auto px-4 py-12">
        
        {/* BlockNote Content */}
        <div className="prose prose-invert prose-lg max-w-none">
          <BlockNoteViewer contentJson={post.contentJson} />
        </div>
        
        {/* Share CTA */}
        <div className="mt-12 pt-8 border-t border-border text-center">
          <p className="text-muted mb-4">Enjoyed this story?</p>
          <button className="px-6 py-3 rounded-full font-medium bg-[#E8A87C] text-background hover:opacity-90 transition-opacity">
            Subscribe for More
          </button>
        </div>
        
      </div>
    </article>
  );
}
```

### BlockNote Content Rendering

Since your posts are stored as `content_json` (BlockNote format), you'll render them like this:

```jsx
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/react";
import "@blocknote/core/style.css";

export function BlockNoteViewer({ contentJson }) {
  const editor = useCreateBlockNote({
    initialContent: JSON.parse(contentJson),
  });

  return (
    <div className="blocknote-viewer">
      <BlockNoteView 
        editor={editor} 
        editable={false}
        theme="dark"
      />
    </div>
  );
}
```

**Custom BlockNote Dark Theme:**

```css
/* Add to your global CSS */
.blocknote-viewer {
  --bn-colors-editor-background: #18181B;
  --bn-colors-editor-text: #E4E4E7;
  --bn-colors-menu-background: #27272A;
  --bn-colors-menu-text: #E4E4E7;
  --bn-colors-tooltip-background: #3F3F46;
  --bn-colors-tooltip-text: #E4E4E7;
  --bn-colors-hovered-background: #3F3F46;
  --bn-colors-selected-background: #3F3F46;
  --bn-colors-disabled-background: #27272A;
  --bn-colors-disabled-text: #71717A;
  --bn-colors-shadow: rgba(0, 0, 0, 0.3);
  --bn-colors-border: #3F3F46;
  --bn-colors-side-menu: #A1A1AA;
  --bn-colors-highlights-gray-background: #3F3F46;
  --bn-colors-highlights-gray-text: #E4E4E7;
}

/* Images in BlockNote content should be full-width and rounded */
.blocknote-viewer img {
  @apply rounded-xl w-full;
}
```

### Trip Archive Page

```jsx
export default function TripsPage({ trips }) {
  return (
    <main className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-12">
        
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            All Adventures
          </h1>
          <p className="text-muted">
            Organized by trip. Each one a different chapter.
          </p>
        </header>
        
        <div className="space-y-12">
          {trips.map(trip => (
            <section key={trip.id}>
              <h2 className="text-2xl font-semibold text-foreground mb-4">
                {trip.name}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {trip.posts.map(post => (
                  <PostPreviewCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          ))}
        </div>
        
      </div>
    </main>
  );
}
```

---

## 🔒 Admin Dashboard Styling

The admin dashboard should feel different from the public blog—more utilitarian, but still dark and clean.

### Admin Layout

```jsx
export function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-background">
      
      {/* Admin Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-foreground">
            Wanderblog Admin
          </h1>
          
          <nav className="flex gap-4">
            <Link 
              to="/admin" 
              className="px-3 py-2 rounded-lg text-sm text-muted hover:text-foreground hover:bg-elevated transition-all"
            >
              Posts
            </Link>
            <Link 
              to="/admin/subscribers" 
              className="px-3 py-2 rounded-lg text-sm text-muted hover:text-foreground hover:bg-elevated transition-all"
            >
              Subscribers
            </Link>
            <Link 
              to="/admin/settings" 
              className="px-3 py-2 rounded-lg text-sm text-muted hover:text-foreground hover:bg-elevated transition-all"
            >
              Settings
            </Link>
            <a 
              href="/" 
              target="_blank"
              className="px-3 py-2 rounded-lg text-sm text-muted hover:text-foreground hover:bg-elevated transition-all"
            >
              View Site ↗
            </a>
          </nav>
        </div>
      </header>
      
      {/* Admin Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {children}
      </main>
      
    </div>
  );
}
```

### Post List (Admin)

```jsx
export function AdminPostList({ posts }) {
  return (
    <div className="space-y-4">
      
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-foreground">Your Posts</h2>
        <Link 
          to="/admin/posts/new"
          className="px-4 py-2 rounded-full bg-brand-primary text-background font-medium hover:opacity-90 transition-opacity"
        >
          + New Post
        </Link>
      </div>
      
      <div className="space-y-2">
        {posts.map(post => (
          <Link 
            key={post.id}
            to={`/admin/posts/${post.id}/edit`}
            className="block p-4 bg-card rounded-lg border border-border hover:border-brand-primary transition-colors"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-foreground">
                  {post.title}
                </h3>
                <p className="text-sm text-muted">
                  {post.status === 'published' 
                    ? `Published ${formatDate(post.publishedAt)}`
                    : 'Draft'
                  }
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                {post.status === 'published' && (
                  <span className="px-3 py-1 rounded-full bg-[#10B981]/20 text-[#10B981] text-xs font-medium">
                    Live
                  </span>
                )}
                {post.status === 'draft' && (
                  <span className="px-3 py-1 rounded-full bg-muted/20 text-muted text-xs font-medium">
                    Draft
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
      
    </div>
  );
}
```

### BlockNote Editor Styling (Admin)

```jsx
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/react";
import "@blocknote/core/style.css";

export function PostEditor({ initialContent, onChange }) {
  const editor = useCreateBlockNote({
    initialContent: initialContent ? JSON.parse(initialContent) : undefined,
    uploadFile: async (file) => {
      // Upload to R2 via your Cloudflare Workers API
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      const { url } = await response.json();
      return url; // R2 public URL
    },
  });

  return (
    <div className="blocknote-editor">
      <BlockNoteView 
        editor={editor} 
        theme="dark"
        onChange={() => {
          onChange(JSON.stringify(editor.topLevelBlocks));
        }}
      />
    </div>
  );
}
```

### Branding Settings Page (Admin)

```jsx
import { HexColorPicker } from "react-colorful";
import { useState, useEffect } from "react";

export function BrandingSettings() {
  const [blogTitle, setBlogTitle] = useState('Wanderblog');
  const [theme, setTheme] = useState('dark'); // 'light', 'dark', or 'auto'
  const [brandPrimary, setBrandPrimary] = useState('#E8A87C');
  const [brandSecondary, setBrandSecondary] = useState('#D4AF37');
  const [brandTertiary, setBrandTertiary] = useState('#7BC5AE');
  const [isSaving, setIsSaving] = useState(false);
  const [showPrimaryPicker, setShowPrimaryPicker] = useState(false);
  const [showSecondaryPicker, setShowSecondaryPicker] = useState(false);
  const [showTertiaryPicker, setShowTertiaryPicker] = useState(false);

  useEffect(() => {
    // Load from localStorage (development) or API (production)
    const loadSettings = async () => {
      try {
        // Try API first (production)
        const response = await fetch('/api/settings');
        const data = await response.json();
        setBlogTitle(data.blog_title || 'Wanderblog');
        setTheme(data.theme || 'dark');
        setBrandPrimary(data.brand_primary || '#E8A87C');
        setBrandSecondary(data.brand_secondary || '#D4AF37');
        setBrandTertiary(data.brand_tertiary || '#7BC5AE');
      } catch (error) {
        // Fallback to localStorage (development)
        const stored = localStorage.getItem('wanderblog-settings');
        if (stored) {
          const data = JSON.parse(stored);
          setBlogTitle(data.blog_title || 'Wanderblog');
          setTheme(data.theme || 'dark');
          setBrandPrimary(data.brand_primary || '#E8A87C');
          setBrandSecondary(data.brand_secondary || '#D4AF37');
          setBrandTertiary(data.brand_tertiary || '#7BC5AE');
        }
      }
    };
    
    loadSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    
    const settings = {
      blog_title: blogTitle,
      theme,
      brand_primary: brandPrimary,
      brand_secondary: brandSecondary,
      brand_tertiary: brandTertiary,
    };
    
    // Save to localStorage (development)
    localStorage.setItem('wanderblog-settings', JSON.stringify(settings));
    
    // Try to save to API (production)
    try {
      await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
    } catch (error) {
      console.log('API not available, saved to localStorage only');
    }
    
    // Apply theme class
    document.documentElement.classList.toggle('dark', theme === 'dark');
    if (theme === 'auto') {
      const darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', darkMode);
    }
    
    // Update CSS variables immediately
    document.documentElement.style.setProperty('--brand-primary', brandPrimary);
    document.documentElement.style.setProperty('--brand-secondary', brandSecondary);
    document.documentElement.style.setProperty('--brand-tertiary', brandTertiary);
    
    setIsSaving(false);
  };

  const resetToDefaults = () => {
    setBlogTitle('Wanderblog');
    setTheme('dark');
    setBrandPrimary('#E8A87C');
    setBrandSecondary('#D4AF37');
    setBrandTertiary('#7BC5AE');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-foreground mb-8">Branding Settings</h2>
      
      {/* Blog Title */}
      <div className="mb-6 p-6 bg-card rounded-xl border border-border">
        <label className="block text-sm font-medium text-foreground mb-2">
          Blog Title
        </label>
        <input
          type="text"
          value={blogTitle}
          onChange={(e) => setBlogTitle(e.target.value)}
          className="w-full px-4 py-2 bg-elevated text-foreground rounded-lg border border-border focus:ring-2 focus:ring-brand-tertiary focus:border-transparent"
          placeholder="Wanderblog"
        />
      </div>

      {/* Theme Selection */}
      <div className="mb-8 p-6 bg-card rounded-xl border border-border">
        <label className="block text-sm font-medium text-foreground mb-4">
          Theme
        </label>
        <div className="flex gap-3">
          <button
            onClick={() => setTheme('light')}
            className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
              theme === 'light' 
                ? 'border-brand-primary bg-brand-primary/10' 
                : 'border-border hover:border-brand-primary/50'
            }`}
          >
            <div className="text-center">
              <div className="text-2xl mb-1">☀️</div>
              <div className="text-sm font-medium text-foreground">Light</div>
            </div>
          </button>
          
          <button
            onClick={() => setTheme('dark')}
            className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
              theme === 'dark' 
                ? 'border-brand-primary bg-brand-primary/10' 
                : 'border-border hover:border-brand-primary/50'
            }`}
          >
            <div className="text-center">
              <div className="text-2xl mb-1">🌙</div>
              <div className="text-sm font-medium text-foreground">Dark</div>
            </div>
          </button>
          
          <button
            onClick={() => setTheme('auto')}
            className={`flex-1 px-4 py-3 rounded-lg border-2 transition-all ${
              theme === 'auto' 
                ? 'border-brand-primary bg-brand-primary/10' 
                : 'border-border hover:border-brand-primary/50'
            }`}
          >
            <div className="text-center">
              <div className="text-2xl mb-1">💡</div>
              <div className="text-sm font-medium text-foreground">Auto</div>
            </div>
          </button>
        </div>
        <p className="text-xs text-muted mt-3">
          Auto follows your system theme preference
        </p>
      </div>

      {/* Color Pickers */}
      <div className="space-y-6 mb-8">
        
        {/* Primary Color */}
        <div className="p-6 bg-card rounded-xl border border-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Primary Brand Color</h3>
              <p className="text-sm text-muted">Used for buttons, CTAs, and links</p>
            </div>
            <button
              onClick={() => setShowPrimaryPicker(!showPrimaryPicker)}
              className="w-16 h-16 rounded-lg border-2 border-border cursor-pointer hover:scale-105 transition-transform"
              style={{ backgroundColor: brandPrimary }}
            />
          </div>
          
          {showPrimaryPicker && (
            <div className="mt-4">
              <HexColorPicker color={brandPrimary} onChange={setBrandPrimary} />
              <input
                type="text"
                value={brandPrimary}
                onChange={(e) => setBrandPrimary(e.target.value)}
                className="mt-4 w-full px-3 py-2 bg-elevated text-foreground rounded border border-border font-mono text-sm"
                placeholder="#E8A87C"
              />
            </div>
          )}
          
          {/* Live Preview */}
          <div className="mt-4 p-4 bg-elevated rounded-lg">
            <p className="text-xs text-muted mb-2">Preview:</p>
            <button 
              className="px-4 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-opacity"
              style={{ backgroundColor: brandPrimary, color: '#18181B' }}
            >
              Subscribe to My Blog
            </button>
          </div>
        </div>

        {/* Secondary Color */}
        <div className="p-6 bg-card rounded-xl border border-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Secondary Brand Color</h3>
              <p className="text-sm text-muted">Used for categories and badges</p>
            </div>
            <button
              onClick={() => setShowSecondaryPicker(!showSecondaryPicker)}
              className="w-16 h-16 rounded-lg border-2 border-border cursor-pointer hover:scale-105 transition-transform"
              style={{ backgroundColor: brandSecondary }}
            />
          </div>
          
          {showSecondaryPicker && (
            <div className="mt-4">
              <HexColorPicker color={brandSecondary} onChange={setBrandSecondary} />
              <input
                type="text"
                value={brandSecondary}
                onChange={(e) => setBrandSecondary(e.target.value)}
                className="mt-4 w-full px-3 py-2 bg-elevated text-foreground rounded border border-border font-mono text-sm"
                placeholder="#D4AF37"
              />
            </div>
          )}
          
          {/* Live Preview */}
          <div className="mt-4 p-4 bg-elevated rounded-lg">
            <p className="text-xs text-muted mb-2">Preview:</p>
            <span 
              className="inline-flex px-3 py-1.5 rounded-full text-xs font-medium"
              style={{
                backgroundColor: `${brandSecondary}33`, // 20% opacity
                color: brandSecondary,
                border: `1px solid ${brandSecondary}4D` // 30% opacity
              }}
            >
              Adventure
            </span>
          </div>
        </div>

        {/* Tertiary Color */}
        <div className="p-6 bg-card rounded-xl border border-border">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-semibold text-foreground">Tertiary Brand Color</h3>
              <p className="text-sm text-muted">Used for highlights and focus states</p>
            </div>
            <button
              onClick={() => setShowTertiaryPicker(!showTertiaryPicker)}
              className="w-16 h-16 rounded-lg border-2 border-border cursor-pointer hover:scale-105 transition-transform"
              style={{ backgroundColor: brandTertiary }}
            />
          </div>
          
          {showTertiaryPicker && (
            <div className="mt-4">
              <HexColorPicker color={brandTertiary} onChange={setBrandTertiary} />
              <input
                type="text"
                value={brandTertiary}
                onChange={(e) => setBrandTertiary(e.target.value)}
                className="mt-4 w-full px-3 py-2 bg-elevated text-foreground rounded border border-border font-mono text-sm"
                placeholder="#7BC5AE"
              />
            </div>
          )}
          
          {/* Live Preview */}
          <div className="mt-4 p-4 bg-elevated rounded-lg">
            <p className="text-xs text-muted mb-2">Preview:</p>
            <input
              type="text"
              placeholder="Focus this input to see the focus ring"
              className="w-full px-3 py-2 bg-background text-foreground rounded border border-border focus:outline-none"
              style={{
                '--tw-ring-color': brandTertiary,
              }}
              onFocus={(e) => {
                e.target.style.boxShadow = `0 0 0 2px ${brandTertiary}`;
              }}
              onBlur={(e) => {
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
        </div>
        
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <button
          onClick={resetToDefaults}
          className="px-4 py-2 text-sm text-muted hover:text-foreground transition-colors"
        >
          Reset to Defaults
        </button>
        
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-6 py-3 rounded-full font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          style={{ backgroundColor: brandPrimary, color: '#18181B' }}
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
```

**Install color picker:**
```bash
npm install react-colorful
```

---

## ♿ Accessibility

### Focus States

All interactive elements have visible focus states:

```jsx
// For links and buttons
<button className="focus-visible:ring-2 focus-visible:ring-[#7BC5AE] focus-visible:ring-offset-2 focus-visible:ring-offset-background">
```

### Semantic HTML

```jsx
// Use semantic tags
<article>   {/* For blog posts */}
<section>   {/* For major sections */}
<nav>       {/* For navigation */}
<header>    {/* For page/section headers */}
<footer>    {/* For page/section footers */}
<time>      {/* For dates */}
```

### Link Best Practices

```jsx
// External links
<a 
  href="https://example.com"
  target="_blank"
  rel="noopener noreferrer"  {/* Security best practice */}
>

// Skip to content link (for keyboard users)
<a 
  href="#main-content" 
  className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-elevated focus:rounded-lg"
>
  Skip to content
</a>
```

### Image Alt Text

```jsx
// Cover images
<div 
  role="img" 
  aria-label={post.title}
  style={{ backgroundImage: `url(${post.coverImageUrl})` }}
/>

// Content images
<img 
  src={imageUrl} 
  alt={imageDescription}
/>
```

---

## ⚡ Performance

### Image Optimization with R2

Since images are stored in R2, consider:

1. **Cloudflare Image Resizing** (optional paid feature):
```jsx
function getOptimizedImageUrl(r2Url, width) {
  return `https://yourdomain.com/cdn-cgi/image/width=${width},format=auto/${r2Url}`;
}

// Use in components
<div 
  style={{ 
    backgroundImage: `url(${getOptimizedImageUrl(post.coverImageUrl, 800)})` 
  }}
/>
```

2. **Lazy Loading** for images below the fold:
```jsx
<img 
  src={imageUrl} 
  alt={alt}
  loading="lazy"
/>
```

### Font Loading

```jsx
// In main.tsx or layout component
import { Geist } from "next/font/google";

const geistSans = Geist({
  subsets: ["latin"],
  display: "swap",  // Prevents FOUT
  variable: "--font-geist-sans",
});

// Apply to body
<body className={geistSans.variable}>
```

---

## 🎯 Quick Reference

### Most Common Patterns

```jsx
// Image-forward post card
<article className="relative rounded-xl overflow-hidden aspect-[16/9] hover:scale-[1.02] transition-all cursor-pointer">
  <div className="absolute inset-0 bg-cover bg-center" style={{backgroundImage: `url(${post.coverImageUrl})`}} />
  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent" />
  <div className="relative p-6 h-full flex flex-col justify-end">
    <h2 className="text-2xl font-semibold text-foreground drop-shadow-lg">{post.title}</h2>
    <p className="text-sm text-muted drop-shadow-lg">{formatDate(post.publishedAt)}</p>
  </div>
</article>

// Glassmorphic badge
<div className="bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-full">
  <span className="text-xs font-medium text-foreground/90">{post.tripTag}</span>
</div>

// Brand-colored button (uses CSS variables)
<button className="px-4 py-2 rounded-full text-sm font-medium bg-brand-primary text-background hover:opacity-90 transition-opacity">
  Subscribe
</button>

// Category badge with brand color
<span className="bg-brand-secondary/20 text-brand-secondary border border-brand-secondary/30 px-3 py-1.5 rounded-full text-xs font-medium">
  Adventure
</span>

// Grid layout
<div className="max-w-7xl mx-auto px-4 py-8">
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    {posts.map(post => <PostCard key={post.id} post={post} />)}
  </div>
</div>

// Sticky header
<header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
  <div className="max-w-7xl mx-auto px-4 py-4">
    {/* Header content */}
  </div>
</header>
```

---

## 🚀 Implementation Checklist

When building Wanderblog, implement these in order:

- [ ] Configure Tailwind with color system from this guide (including CSS variable support)
- [ ] Add Geist Sans font to project
- [ ] Set up CSS custom properties loading from `/api/settings` in root layout
- [ ] Create `settings` table in D1 with default brand colors
- [ ] Build `PostPreviewCard` component with image-forward design
- [ ] Create homepage with featured post + grid layout
- [ ] Build single post page with hero image + BlockNote viewer
- [ ] Style BlockNote editor for dark theme (admin)
- [ ] Add glassmorphic badges for trip tags using brand colors
- [ ] Create admin dashboard with simplified card design
- [ ] Build branding settings page with color pickers (`react-colorful`)
- [ ] Implement responsive grids (mobile/tablet/desktop)
- [ ] Add hover/active states to all interactive elements using brand colors
- [ ] Test keyboard navigation and focus states with brand tertiary color
- [ ] Test branding customization - change colors and verify they apply throughout site
- [ ] Optimize R2 image loading

---

*Design system created for Wanderblog — April 2026*  
*Adapted from Meanwhile v1.0 Design System*  
*Brand colors customizable by blog owner*
