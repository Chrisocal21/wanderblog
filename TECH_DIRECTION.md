# Wanderblog — Tech Direction

> Stack, services, and integration rationale. No code — just direction and why.

---

## Guiding Principle

This project should be **zero-maintenance infrastructure** for you and **zero-complexity interface** for her. Everything runs on your existing Cloudflare + Vercel stack. No new platforms to learn. No ongoing costs at personal scale.

---

## Stack Overview

### Frontend
**React + Vite + TypeScript + Tailwind**

- Your standard stack — fast to build, fast to iterate
- Single app handles both public blog and private admin dashboard
- React Router separates public routes from `/admin` routes
- Tailwind keeps the design systematic and mobile-responsive by default
- Deployed on Vercel — your standard setup

### Backend / API
**Cloudflare Workers**

- All API endpoints live here: post CRUD, image uploads, publish, subscribe/unsubscribe
- Proxies R2 uploads so your R2 credentials never hit the browser
- Fires email notifications on publish
- Edge-native — fast globally, important for a travel blog with international readers

### Database
**Cloudflare D1**

- Stores: posts, subscribers, trips/tags
- SQL-based — clean relational fit for this data model
- Free tier easily covers a personal blog at any realistic scale
- Accessible directly from Workers with no extra config

### File / Media Storage
**Cloudflare R2**

- Every image she uploads lives here
- S3-compatible — easy Worker integration
- Set bucket to public read — images served via a stable public URL
- Free tier: 10GB storage, 1M read operations/month — more than enough
- Optional: enable Cloudflare Image Resizing to serve optimized sizes for mobile vs desktop

### Block Editor
**BlockNote**

- React-native block editor — integrates cleanly with your Vite app
- Outputs structured JSON (not HTML) — you control the rendering
- Supports custom block types — you'll add image, gallery, quote blocks
- Better maintained and better React support than EditorJS
- Drag-and-drop block reordering built in
- She'll find it intuitive — it feels like Notion

### Email
**Resend**

- Free tier: 3,000 emails/month — covers a substantial subscriber list
- Domain verification: set up `hello@herdomain.com` as the sender
- Simple REST API — one Worker call on publish triggers the send
- Clean deliverability — emails land in inbox, not spam

### Auth
**Cloudflare Access**

- Protects the entire `/admin` route
- She logs in with her email — gets a magic link — done
- No passwords to forget, no auth library to maintain
- Free for personal use
- You can be a second authorized user for admin access

### Deployment
**Vercel** (frontend) + **Cloudflare Workers** (backend)

- Your standard split — no change to your workflow
- Workers handle all API calls and keep credentials server-side
- Vercel handles the React app with automatic preview deployments on PR

---

## Data Model

### posts
| Field | Type | Notes |
|---|---|---|
| id | text (UUID) | Primary key |
| title | text | Post title |
| slug | text | URL-safe version of title, unique |
| cover_image_url | text | R2 public URL for card image |
| content_json | text | Serialized BlockNote JSON |
| status | text | `draft` or `published` |
| trip_tag | text | FK to trips.id |
| excerpt | text | Auto-generated or manually written |
| created_at | integer | Unix timestamp |
| published_at | integer | Unix timestamp, null if draft |

### subscribers
| Field | Type | Notes |
|---|---|---|
| id | text (UUID) | Primary key |
| email | text | Unique |
| confirmed | integer | 0 or 1 — double opt-in |
| subscribed_at | integer | Unix timestamp |
| unsubscribe_token | text | Unique token for unsubscribe links |

### trips
| Field | Type | Notes |
|---|---|---|
| id | text (UUID) | Primary key |
| name | text | e.g. "Japan 2026" |
| slug | text | URL-safe, for filtering |
| created_at | integer | Unix timestamp |

### settings
| Field | Type | Notes |
|---|---|---|
| key | text | Primary key — e.g. "blog_title", "brand_primary" |
| value | text | JSON-serializable value |

**Default settings:**
- `blog_title` — "Wanderblog" (customizable)
- `brand_primary` — "#E8A87C" (customizable accent color for CTAs, buttons, links)
- `brand_secondary` — "#D4AF37" (customizable accent for categories/badges)
- `brand_tertiary` — "#7BC5AE" (customizable accent for highlights/focus states)

Settings are loaded by the public site and admin dashboard to apply branding dynamically via CSS custom properties.

---

## Key Integration Details

### Image Upload Flow
```
Browser → POST /api/upload (Worker)
       → Worker writes to R2
       → Returns { url: "https://pub-xxx.r2.dev/filename.jpg" }
       → URL embedded in BlockNote content JSON
```

No presigned URLs needed — Worker handles the upload directly. Simpler, no CORS issues.

### Publish + Email Flow
```
Dashboard → POST /api/posts/:id/publish (Worker)
         → Sets status = published in D1
         → SELECT all confirmed subscribers from D1
         → Calls Resend API with email template + subscriber list
         → Returns { published: true, notified: 247 }
```

Use Resend batch sending to avoid rate limits on large subscriber lists.

### Subscribe Flow
```
Visitor enters email → POST /api/subscribe (Worker)
                    → Inserts into D1 with confirmed = 0
                    → Sends confirmation email via Resend
                    → Visitor clicks confirm link
                    → GET /api/confirm?token=xxx (Worker)
                    → Sets confirmed = 1
```

Double opt-in keeps the list clean and avoids spam complaints.

---

## What NOT to Use

| Alternative | Why Not |
|---|---|
| Supabase | D1 is already in your stack — no reason to add another DB |
| Next.js | Vite is your standard — no need for SSR complexity here |
| Ghost CMS | Adds a platform you don't control and monthly cost |
| Contentful / Sanity | Headless CMS overkill — you're building the CMS |
| Mailchimp | Overkill for a personal blog — Resend is cleaner and cheaper |
| EditorJS | BlockNote has better React support and active maintenance |
| Vercel Blob | R2 is in your stack — keep it consistent |

---

## Cloudflare Image Resizing (Optional, Phase 2)

When image performance matters, enable Cloudflare Image Resizing on your R2 bucket. This lets you serve:
- `?width=800` for desktop post images
- `?width=400` for mobile
- `?width=600&fit=cover` for post card thumbnails

Zero code change — just add query params to the image URL. Free on most Cloudflare plans.

---

## Cost Estimate at Personal Scale

| Service | Cost |
|---|---|
| Cloudflare Workers | Free tier (100k req/day) |
| Cloudflare D1 | Free tier (5M reads/day) |
| Cloudflare R2 | Free tier (10GB, 1M reads/mo) |
| Cloudflare Access | Free for personal use |
| Vercel | Free tier (hobby) |
| Resend | Free (3k emails/mo) |
| **Total** | **$0/month at personal scale** |

Domain registration (~$12/year) is the only real cost.
