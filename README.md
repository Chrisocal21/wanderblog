# Wanderblog

A standalone, customizable travel blog built with React, Vite, TypeScript, Tailwind CSS, and BlockNote.

## ✨ Features

### Content Management
- **Rich Block Editor**: Powered by BlockNote - write with blocks, headings, lists, images, and more
- **Post Management**: Create, edit, publish, and delete blog posts
- **Draft & Publish**: Save drafts or publish posts live
- **Trip Tags**: Organize posts by trips (e.g., "Japan 2026", "Spain Adventure")
- **Cover Images**: Image-forward design with hero images on every post
- **Slug Generation**: Auto-generates URL-friendly slugs from titles

### Branding & Theming
- **Light & Dark Modes**: Full theme support with auto-detection
- **Customizable Colors**: Personalize 3 brand colors (primary, secondary, tertiary)
- **Live Preview**: See changes instantly as you customize
- **localStorage First**: All data stored locally - no backend needed for development
- **Glassmorphic UI**: Modern frosted glass effects and smooth animations

### User Experience
- **Email Subscriptions**: Collect subscribers (localStorage in dev, Resend in production)
- **Responsive Design**: Works beautifully on all screen sizes
- **Fast & Modern**: Built with Vite for instant hot reload
- **Clean URLs**: `/post/your-amazing-journey` routing

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server (localhost:3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

Open http://localhost:3000 to view your blog!

## 📝 Usage

### Create Your First Post

1. Start the dev server: `npm run dev`
2. Navigate to http://localhost:3000/admin
3. Click "+ New Post"
4. Add a title and cover image URL (try [Unsplash](https://unsplash.com))
5. Write your content in the BlockNote editor
6. Save as draft or publish live

### Customize Branding

1. Go to Admin → Settings
2. Change blog title
3. Select theme: Light, Dark, or Auto
4. Customize 3 brand colors with color pickers
5. Changes apply instantly

### Add Cover Images

Use free images from [Unsplash](https://unsplash.com):
- Search for travel photos
- Right-click image → Copy image address
- Paste URL in "Cover Image URL" field

Example URL format:
```
https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1200&h=800&fit=crop
```

## 📁 Project Structure

```
wanderblog/
├── src/
│   ├── components/
│   │   ├── PostEditor.tsx       # BlockNote rich editor
│   │   └── PostPreviewCard.tsx  # Image-forward post cards
│   ├── pages/
│   │   ├── HomePage.tsx          # Public blog homepage
│   │   ├── PostPage.tsx          # Individual post view
│   │   └── admin/
│   │       ├── AdminDashboard.tsx   # Admin layout
│   │       ├── AdminPosts.tsx       # Post list management
│   │       ├── AdminPostEditor.tsx  # Create/edit posts
│   │       └── AdminSettings.tsx    # Theme & branding
│   ├── lib/
│   │   └── storage.ts           # localStorage utilities
│   ├── types.ts                 # TypeScript types
│   ├── App.tsx                  # Root component & routing
│   ├── index.css                # Global styles & theme variables
│   └── main.tsx                 # Entry point
├── DESIGN_SYSTEM.md             # Visual design reference
├── BUILD_GUIDE.md               # Implementation guide
└── package.json
```

## 🎨 Design System

See [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for complete visual guidelines.

## 🔧 Tech Stack

- **Framework**: React 18.3.1
- **Build Tool**: Vite 5.2.11
- **Language**: TypeScript 5.4.5
- **Styling**: Tailwind CSS 3.4.3
- **Rich Editor**: BlockNote (@blocknote/mantine)
- **Routing**: React Router DOM 6.23.1
- **Storage**: localStorage (dev) → D1 (production)

## 📦 localStorage Schema

All data stored in localStorage during development:

```typescript
// Settings
"wanderblog-settings": {
  blog_title: string
  theme: 'light' | 'dark' | 'auto'
  brand_primary: string
  brand_secondary: string
  brand_tertiary: string
}

// Posts
"wanderblog-posts": Post[] {
  id: string
  title: string
  slug: string
  coverImageUrl?: string
  contentJson: string     // BlockNote JSON
  status: 'draft' | 'published'
  tripTag?: string
  createdAt: number
  publishedAt?: number
}

// Subscribers
"wanderblog-subscribers": Subscriber[] {
  id: string
  email: string
  confirmed: boolean
  subscribedAt: number
}
```

## 🚀 Production Migration

No component changes needed to migrate from localStorage to Cloudflare D1.

All data access is abstracted in [src/lib/storage.ts](src/lib/storage.ts).

See [BUILD_GUIDE.md](BUILD_GUIDE.md) for detailed migration steps.

## 🎯 Feature Status

- [x] Rich block editor (BlockNote)
- [x] Post CRUD operations  
- [x] Draft & publish workflow
- [x] Theme customization (light/dark/auto)
- [x] Cover images
- [x] Trip tags
- [x] Email subscription collection
- [ ] Image upload (base64 for localStorage)
- [ ] Trip management page
- [ ] Search & filter posts
- [ ] RSS feed
- [ ] D1 database migration
- [ ] Email sending via Resend
- [ ] Admin authentication

## 📄 License

MIT

---

**Built for travelers who want to share their stories.**

- [BUILD_GUIDE.md](BUILD_GUIDE.md) - Development roadmap
- [FEATURE_MAP.md](FEATURE_MAP.md) - Feature checklist
