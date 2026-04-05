# Wanderblog — Build Guide

> The step-by-step build order. Follow this sequence. Each step depends on the last.

---

## Read These First

Before building anything, understand the project:

- **[PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)** — What you're building and why
- **[DESIGN_SYSTEM.md](DESIGN_SYSTEM.md)** — Complete visual design reference (colors, typography, components)
- **[TECH_DIRECTION.md](TECH_DIRECTION.md)** — Stack decisions and integration rationale

---

## Before You Write a Line

**This project is built to be cloneable and configurable.** You can build and test everything locally first, then configure 3rd party services (Cloudflare, Resend, etc.) per deployment.

### Development Setup
- Admin dashboard at `/admin`
- Settings stored in **localStorage** during development
- Mock data for posts/subscribers until backend is connected
- No auth required for local development (add Cloudflare Access when deploying)

### Production Deployment (configure per clone)
- Domain setup
- Cloudflare Workers + D1 + R2
- Resend email integration
- Cloudflare Access on `/admin` routes

---

## Route Architecture

| Route | Component | Notes |
|---|---|---|
| `/` | `LandingPage` | Public marketing/sales page — visible before login |
| `/demo` | `HomePage` | Live demo publication (post card grid) |
| `/demo/post/:slug` | `PostPage` | Individual post view |
| `/demo/trip/:slug` | `TripPage` | All posts tagged to a trip |
| `/admin/*` | `AdminDashboard` | Private dashboard — PIN protected |
| `/preview/:id` | `PreviewPostPage` | Draft preview (admin use only) |
| `/subscribe/confirm` | `SubscribeConfirmPage` | Email confirmation landing |
| `/subscribe/unsubscribe` | `SubscribeUnsubscribePage` | Unsubscribe landing |
| `/dev` | `DevTools` | Seed / clear local data |

---

## Build Order

### Step 1 — Cloudflare Infrastructure Setup (Configure Per Deployment)

**What you're doing:** Backend infrastructure — configure when deploying, not needed for local development.

**For production deployment:**
- Create a new Cloudflare Workers project
- Create a D1 database — name it `wanderblog`
- Create an R2 bucket — name it `wanderblog-media`
- Set up Cloudflare Access policy on `/admin/*`
- Configure Workers routes

**D1 Tables to create (when backend is ready):**

```sql
-- Posts
CREATE TABLE posts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  cover_image_url TEXT,
  content_json TEXT NOT NULL,
  status TEXT DEFAULT 'draft',
  trip_tag TEXT,
  created_at INTEGER NOT NULL,
  published_at INTEGER
);

-- Subscribers
CREATE TABLE subscribers (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  confirmed INTEGER DEFAULT 0,
  subscribed_at INTEGER NOT NULL,
  unsubscribe_token TEXT UNIQUE NOT NULL
);

-- Trips  
CREATE TABLE trips (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  created_at INTEGER NOT NULL
);

-- Settings
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Default settings
INSERT INTO settings (key, value) VALUES
  ('blog_title', 'Wanderblog'),
  ('theme', 'dark'),
  ('brand_primary', '#E8A87C'),
  ('brand_secondary', '#D4AF37'),
  ('brand_tertiary', '#7BC5AE');
```

**For development:** Frontend uses localStorage with same data structure. Migration to D1 is just API integration, no frontend changes needed.

---

### Step 2 — React + Vite Project Setup

**What you're doing:** Scaffolding the frontend app with routing for public and admin sides.

- Create React + Vite + TypeScript + Tailwind project
- **Configure Tailwind with the design system** — see [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) for complete color palette, spacing, and component patterns
- Install Geist Sans font (primary typeface)
- Set up React Router with two route groups:
  - Public: `/`, `/post/:slug`, `/trip/:slug`
  - Admin: `/admin`, `/admin/posts`, `/admin/posts/new`, `/admin/posts/:id/edit`
- Deploy to Vercel — connect to your GitHub repo
- Configure Vercel environment variables for Worker URL

**Why this order:** Get the shell deployed early. You'll be pushing to Vercel constantly. Configuring the design system now ensures consistent styling from the start.

---

### Step 3 — Public Blog (No Admin Yet)

**What you're doing:** Build the reader-facing side first with placeholder/seed data.

- Homepage: grid of post cards (cover photo, title, trip tag, date, excerpt)
- Single post page: renders post content from D1
- Responsive layout — she'll have readers on mobile
- Subscribe form at the bottom of every post and on the homepage
- Subscription confirmation flow (they click a link in their email)
- Basic trip tag filter on homepage

**Design direction:**
- **Follow [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) exactly** — image-forward cards, dark theme, glassmorphic badges
- Use the `PostPreviewCard` and `PostPage` component patterns from the design system
- Full-width cover image with gradient overlay on post pages
- Generous spacing — let the photography breathe
- No sidebar. No ads. No clutter.

**Why this order:** Forces you to design the content rendering before you build the editor that produces it. You'll know what output format you need.

---

### Step 4 — Image Upload Pipeline

**What you're doing:** Build the R2 upload flow before the editor, because the editor needs it.

- Worker endpoint: `POST /api/upload` — accepts image, writes to R2, returns public URL
- Handle: single image upload
- Handle: batch upload (for galleries — multiple images at once)
- Return a public R2 URL that can be embedded in post content JSON
- Set R2 bucket as publicly readable for media serving

**Why this order:** The block editor needs a working image upload endpoint or it's half-broken. Build the pipeline standalone and test it before wiring it to the editor.

---

### Step 5 — The Block Editor (Dashboard Core)

**What you're doing:** The hardest and most important piece. Her entire experience hinges on this.

- Embed **BlockNote** (recommended over EditorJS — better React integration, actively maintained)
- Custom block types to implement:
  - `paragraph` — standard rich text (bold, italic, links, headers)
  - `image` — single image with float left / float right / full-width options + caption
  - `gallery` — multi-image grid, configurable columns (2-col, 3-col)
  - `divider` — horizontal rule for section breaks
  - `quote` — pull quote with styling
- Image blocks trigger the R2 upload pipeline from Step 4
- Editor saves content as structured JSON to D1
- Post renderer on the public side reads the same JSON and converts to HTML

**Key decision:** The JSON schema your editor outputs must match what your renderer reads. Define this schema before building either side.

**Why this order:** Depends on Steps 3 and 4. You need to know what the output looks like (Step 3) and the upload pipeline must exist (Step 4).

---

### Step 6 — Dashboard Shell + Post Management

**What you're doing:** The admin UI around the editor.

- Dashboard home: list of all posts with status (Draft / Published), last edited date, quick actions
- New post flow: title → editor → cover photo → trip tag → save draft / publish
- Edit post flow: loads existing JSON back into the editor
- Delete post (with confirmation)
- Draft autosave — save to D1 every 30 seconds while she's writing
- Cover photo upload — separate from the block editor, appears as the post card image

**Auth:** Cloudflare Access handles this — she logs in with her email, gets a magic link. No password.

---

### Step 7 — Publish + Email Notification

**What you're doing:** Wire up the publish action to Resend.

- Publish button → Worker sets `status = published`, sets `published_at` timestamp
- Worker pulls all confirmed subscribers from D1
- Resend sends one email per subscriber (or batch send if Resend supports it)
- Email template:
  - Her name / Wanderblog in the sender
  - Post cover photo
  - Post title + date
  - First paragraph as preview
  - "Read the full post →" CTA button
  - Unsubscribe link (uses `unsubscribe_token` from D1)
- Dashboard shows confirmation: "Published — 247 subscribers notified"

**Domain email setup:** Verify her sending domain in Resend before this step. Emails from `hello@herdomain.com` are far more trusted than from a generic domain.

---

### Step 8 — Subscriber Management

**What you're doing:** Give her visibility into her audience.

- Subscribers page in dashboard: list of emails, subscribed date, status
- Total count shown on dashboard home
- Unsubscribe flow: clicking the link in an email sets `subscribed = false` in D1
- Optional: export subscribers as CSV (useful if she ever wants to move to Mailchimp etc.)

---

### Step 8.5 — Branding Settings (Customizable Colors)

**What you're doing:** Let her customize the brand colors to match her personal style.

- Settings page in dashboard: `/admin/settings`
- Color pickers for three brand colors:
  - **Primary** (buttons, links, CTAs) — default: `#E8A87C`
  - **Secondary** (categories, badges) — default: `#D4AF37`
  - **Tertiary** (highlights, focus states) — default: `#7BC5AE`
- Optional: Blog title text field (replaces "Wanderblog")
- Save to D1 `settings` table
- Public site loads these colors on page load via `/api/settings`
- CSS custom properties (`--brand-primary`, etc.) updated dynamically
- Preview changes live before saving

**Implementation notes:**
- Use a color picker library like `react-colorful` (lightweight, no deps)
- Validate hex color format before saving
- Show color preview swatches next to inputs
- Reset to defaults button
- All components already use CSS variables, so changes apply immediately

**Why now:** After core features are working but before final polish. She can make it hers without needing to touch code.

---

### Step 9 — Polish + Mobile

**What you're doing:** Make sure she can post from her phone on the road.

- Mobile-responsive dashboard (she'll be posting from a hotel in Bangkok)
- Test the full publish flow on mobile
- Test image uploads from camera roll on iOS/Android
- Optimize image delivery from R2 (add Cloudflare Image Resizing if needed)
- Add loading states everywhere — she'll be on patchy WiFi

---

### Step 10 — Handoff

**What you're doing:** Make sure she can use this without you.

- Write a simple 1-page "How to use your blog" guide (plain language, screenshots)
- Walk her through: writing a post, adding photos, publishing, checking subscribers
- Set up error monitoring (Cloudflare Workers logs or a simple Sentry integration)
- Make sure you have admin access to everything — you're the infrastructure owner

---

## What NOT to Build at MVP

| Feature | Why Not |
|---|---|
| Comments | Adds moderation overhead she doesn't want |
| Social sharing buttons | She can share the URL herself |
| Analytics dashboard | Add later — Cloudflare Web Analytics is free and zero-config |
| Post scheduling | Nice to have, not needed at launch |
| Multiple authors | It's her blog |
| Custom themes | One great design beats theme options |

---

## Environment Variables You'll Need

```
# Cloudflare
CLOUDFLARE_ACCOUNT_ID
D1_DATABASE_ID
R2_BUCKET_NAME
R2_PUBLIC_URL          # The public base URL for your R2 bucket

# Resend
RESEND_API_KEY
RESEND_FROM_EMAIL      # e.g. hello@herdomain.com

# Auth
CF_ACCESS_AUD          # Cloudflare Access audience tag
```

---

## Estimated Build Complexity by Step

| Step | Complexity | Notes |
|---|---|---|
| 1 — Infra Setup | Low | Mostly config, no code |
| 2 — React Scaffold | Low | Standard setup |
| 3 — Public Blog | Medium | Design matters here |
| 4 — Image Upload | Medium | R2 + presigned URLs |
| 5 — Block Editor | High | Most complex piece |
| 6 — Dashboard | Medium | Standard CRUD |
| 7 — Email Notify | Medium | Resend is straightforward |
| 8 — Subscribers | Low | Simple table UI |
| 9 — Mobile Polish | Medium | Test-heavy |
| 10 — Handoff | Low | Documentation |
