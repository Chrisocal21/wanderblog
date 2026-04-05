# Wanderblog — Feature Map

> Features organized by phase. Phase 1 is the MVP. Ship it before touching Phase 2.

---

## Phase 1 — MVP: She Can Write and Publish

*Goal: A working blog she can use independently. Public blog + dashboard + email notifications.*

### Public Blog
- [x] Public landing page at `/` that sells the product before the demo/admin experience
  - Route split: demo publication lives at `/demo`, post pages at `/demo/post/:slug`, trip pages at `/demo/trip/:slug`
  - Landing page positions Wanderblog as a creator publishing platform (writers, photographers, independent publishers)
  - Copy structured around buyer motivation (why they switch) rather than feature lists
  - Pricing section (3-tier grid: Starter $19 / Creator $39 / Studio $79) with feature lists and comparison table anchored at `/pricing`
  - Shared `MarketingFooter` component across landing, pricing, and about pages
- [x] Pricing page at `/pricing` — annual/monthly toggle, full tier feature lists, competition comparison table, FAQ section, mailto CTAs (Phase 1 manual billing)
- [x] Company About page at `/about` — product principles, honest competitor comparisons, CTA to demo
- [x] Writer About page at `/demo/about` — editable via Admin Settings → About tab (name, bio, avatar)
- [x] Homepage with post card grid (cover photo, title, trip tag, date, excerpt)
- [x] Single post page — renders block editor content
- [x] Trip tag filter on homepage (e.g. show only "Japan 2026" posts)
- [x] Subscribe form — homepage and bottom of every post
- [x] Subscriber confirmation state + confirm page
- [ ] Email confirmation delivery for new subscribers
- [ ] Unsubscribe link in every notification email
- [x] Mobile-responsive layout

### Dashboard — Post Management
- [x] Dashboard home — list of all posts with status (Draft / Published)
- [x] New post flow: title → editor → cover photo → trip tag → publish/draft
- [x] Edit existing post
- [x] Delete post (with confirmation modal)
- [x] Draft autosave every 30 seconds
- [x] Cover photo upload (separate from block editor — this is the card image)

### Dashboard — Customization Settings
- [x] Settings page at `/admin/settings`
- [x] **Branding**
  - [x] Blog title customization
  - [x] Primary brand color picker (buttons, CTAs, links)
  - [x] Secondary brand color picker (categories, badges)
  - [x] Tertiary brand color picker (highlights, focus states)
  - [x] Logo upload (with blog title — both optional)
  - [x] Favicon upload (browser tab icon)
  - [x] App icon upload (social sharing, PWA)
- [x] **Typography**
  - [x] Heading font selection (9 Google Fonts options)
  - [x] Body font selection (9 Google Fonts options)
  - [x] Font size scale (small/medium/large)
- [x] **Appearance**
  - [x] Border radius control (none to xl)
  - [x] Card shadow style (none to lg)
  - [x] Header behavior (static/sticky/fixed)
- [x] **Layout**
  - [x] Post grid columns (2/3/4)
  - [x] Content max width (narrow/medium/wide/full)
- [x] **Social Links**
  - [x] Twitter/X, Instagram, GitHub, YouTube
  - [x] Custom link with label
- [x] Live preview panel showing all customizations
- [x] Reset to defaults button
- [x] Save to localStorage (will migrate to D1 in Phase 3)

### Block Editor
- [x] Paragraph block — rich text (bold, italic, headers H2/H3, links)
- [x] Image block — upload from device, float left / float right / full-width, caption
- [x] Gallery block — upload multiple images, display as 2-col or 3-col grid
- [x] Divider block — horizontal rule for section breaks
- [x] Quote block — styled pull quote
- [x] Drag-and-drop block reordering
- [ ] Image upload pipeline to R2 (single and batch)

### Publish + Email
- [x] Publish button in dashboard
- [ ] On publish: email sent to all confirmed subscribers via Resend
- [ ] Email template: cover photo, title, excerpt, "Read full post" CTA, unsubscribe link
- [ ] Emails sent from her own domain (e.g. hello@herdomain.com)
- [ ] Dashboard confirmation showing subscriber count notified

### Auth
- [x] PIN protection on all `/admin` routes (PIN: 4311)
- [x] Session-based authentication (cleared on browser close)
- [x] Logout button in admin header
- [ ] Cloudflare Access integration (Phase 3)
- [ ] Magic link login upgrade (Phase 3)

---

## Phase 2 — Core Product: The Full Experience

*Goal: She has everything she needs for a great long-term blog. Polish, scheduling, and visibility.*

### Post Enhancements
- [x] Schedule a post — write now, publish at a future date/time
- [x] Post excerpt — manually write or auto-generate from first paragraph
- [x] Reading time estimate shown on post cards and post pages
- [x] Related posts — show 2-3 posts from the same trip at the bottom of each post

### Block Editor Additions
- [x] Video embed block — paste a YouTube/Vimeo URL, renders embedded player
- [ ] Map embed block — embed a Mapbox map pin or route (ties into her travel theme)
- [x] Text + image side-by-side block — explicitly formatted columns
- [x] Table block — configurable columns and rows, header row, renders clean bordered table on public post

### Dashboard Enhancements
- [x] Subscriber management page — list, count, export as CSV
- [x] Trips management — create/edit/delete trip tags
- [x] Post search in dashboard
- [x] Preview post before publishing (opens a preview URL)

### Analytics (Zero Config)
- [ ] Enable Cloudflare Web Analytics on the public site
- [ ] Show page views per post in the dashboard (pulled from CF Analytics API)
- [ ] Show subscriber growth over time

### Email Improvements
- [ ] Welcome email for new confirmed subscribers
- [ ] Better email template — more visual, her branding
- [ ] Resend webhook to catch bounced/failed emails and mark in D1

---

## Phase 3 — Nice to Have

*Goal: Features that delight but aren't needed for a great blog.*

### Trip Pages
- [x] Dedicated trip page — all posts for one trip in chronological order
- [x] Trip cover photo and description
- [x] Previous/next navigation between posts in the same trip
- [ ] Trip map — visual route or pinned locations (Mapbox)
- [ ] "Currently in: [city]" indicator on homepage

### Engagement
- [ ] Comment system — lightweight, either build simple or embed Giscus (GitHub-based)
- [ ] Post reactions — simple emoji reactions, no accounts needed
- [x] Social share buttons (native share API on mobile)

### Content
- [ ] About page — editable from dashboard, not just a static file
- [ ] Custom pages — she can create non-blog pages (e.g. "Contact", "Trips")
- [ ] Post series — group related posts into a named series

### Export & Portability
- [ ] Export all posts as zip of markdown files
- [ ] Export subscriber list as CSV at any time
- [x] RSS feed — for readers who use feed readers

---

## Features Considered and Cut

| Feature | Why Cut |
|---|---|
| Comments (Phase 1) | Adds moderation overhead — save for later |
| Multiple authors | It's her blog |
| Custom themes / theme switcher | One great design is better than options |
| Monetization / paid subscribers | Not the goal |
| iOS/Android app | Web is sufficient, responsive dashboard covers mobile |
| SEO tools panel | Good HTML structure handles 90% of it automatically |
| Podcast/audio posts | Out of scope for travel writing |
