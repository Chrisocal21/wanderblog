# Wanderblog — Session Flow

> How both sides of the product work. Visitor, author, reader.

---

## Visitor Side — The Landing Page

A first-time visitor who doesn't know the product lands at `/`.

```
yourdomain.com      ← public marketing/sales page
        ↓
Reads product positioning and story examples
        ↓
"View Demo Publication" → /demo   (the live example publication)
"Open Admin" → /admin             (the dashboard, PIN protected)
```

The landing page is intentionally separate from the publication so the product can be evaluated before any login or demo context is needed.

---

## Her Side — The Dashboard

### Getting In
```
She opens yourdomain.com/admin
        ↓
Cloudflare Access prompts for her email
        ↓
She enters it — gets a magic link in her inbox
        ↓
Clicks the link — she's in
        ↓
Lands on Dashboard Home
```

**Dashboard Home shows:**
- Total post count (X published, X drafts)
- Subscriber count
- Recent posts list with status badges
- "New Post" button — prominent, always visible

---

### Writing a New Post

```
Hits "New Post"
        ↓
Types the post title
        ↓
Enters the Block Editor
```

**Inside the block editor:**

She sees a clean canvas. Below the title, she clicks "+" or hits Enter to add blocks.

**Available blocks:**
- **Text** — writes like a word processor. Bold, italic, H2, H3, links.
- **Image** — click to upload from her device. Chooses: full-width / float left / float right. Adds optional caption.
- **Gallery** — uploads multiple photos at once. Arranges as 2-col or 3-col grid. Reorder by drag.
- **Quote** — a styled pull quote. Good for a memorable line from a conversation or sign.
- **Divider** — a subtle line to break sections.

**She can:**
- Drag any block up or down to reorder
- Click any block to edit it
- Delete any block with the block menu
- Mix and match freely — text next to image, gallery after a quote, whatever she wants

```
When she's happy with the content:
        ↓
Uploads a Cover Photo (the image shown on the post card)
        ↓
Selects or creates a Trip Tag (e.g. "Japan 2026", "Portugal")
        ↓
Writes or edits the excerpt (or leaves it — auto-generated from first paragraph)
        ↓
Hits "Save Draft" — she can come back later
        OR
Hits "Publish"
```

---

### On Publish

```
Post goes live at yourdomain.com/post/[slug]
        ↓
Cloudflare Worker fires in background
        ↓
Pulls all confirmed subscribers from D1
        ↓
Resend sends notification email to every subscriber
        ↓
Dashboard shows: "Published — 312 subscribers notified ✓"
```

If she's on bad WiFi in a hotel — the Worker handles everything server-side. She just needs to hit publish. The emails go out even if she closes the tab.

---

### Editing an Existing Post

```
Dashboard → clicks any post in the list
        ↓
Post loads back into the editor exactly as she left it
        ↓
She edits, reorders, adds photos, changes text
        ↓
Hits "Save" — updates D1, no new email sent
        OR
If it was a draft → hits "Publish" — triggers email flow
```

---

### Managing Subscribers

```
Dashboard → Subscribers tab
        ↓
Sees: total count, list of emails, subscribed date
        ↓
Can export list as CSV (useful for backup or future migration)
        ↓
Unsubscribes are handled automatically via email links
```

---

## Visitor Side — The Public Blog

### Landing on the Homepage

```
Visitor arrives at yourdomain.com
        ↓
Sees a clean grid of post cards
        ↓
Each card shows:
  — Cover photo (full bleed)
  — Post title
  — Trip tag (e.g. "Japan 2026")
  — Published date
  — Short excerpt
        ↓
Can filter by Trip tag at the top
```

Design intent: photo-forward, editorial feel. The images do the work. Text is secondary.

---

### Reading a Post

```
Visitor clicks a post card
        ↓
Full post page loads:
  — Large cover image at top
  — Title + date + trip tag
  — Estimated reading time
  — Post content (renders her block editor output):
      Text flows naturally
      Images full-width or floating beside text
      Galleries in clean responsive grid — click to expand
      Pull quotes styled distinctly
      Dividers create natural rhythm
        ↓
Bottom of post:
  — "More from [Trip Name]" — 2-3 related posts
  — Subscribe section: "Want to follow along? Get new posts in your inbox."
  — Email input + subscribe button
```

---

### Subscribing

```
Visitor enters their email
        ↓
Worker inserts into D1 with confirmed = false
        ↓
Resend sends confirmation email:
  "Click here to confirm your subscription to Wanderblog"
        ↓
Visitor clicks confirm link
        ↓
Worker sets confirmed = true in D1
        ↓
Visitor sees: "You're subscribed! You'll get an email when a new post is published."
        ↓
They're on the list for next time she publishes
```

Double opt-in keeps the list clean. No spam complaints.

---

### The Notification Email (What Subscribers Receive)

```
Subject: "New post — Tokyo in the Rain 🌧️"
From: hello@herdomain.com (her name)

[Cover photo — full width]

[Post Title]
[Date] · [Trip Tag]

[First paragraph of the post as preview text]

[Button: "Read the full post →"]

---
You're receiving this because you subscribed at herdomain.com
[Unsubscribe]
```

Clean. Her branding. No platform watermarks. Comes from her own domain.

---

### Unsubscribing

```
Visitor clicks "Unsubscribe" in any email
        ↓
GET /api/unsubscribe?token=[unique_token]
        ↓
Worker sets subscribed = false in D1
        ↓
Visitor sees: "You've been unsubscribed. You won't receive any more emails."
        ↓
No account needed. No login. One click.
```

---

## The Loop

```
She travels → opens dashboard on her phone or laptop
           → writes a post, drops in photos from her camera roll
           → arranges the layout exactly how she wants it
           → hits publish from a café in Lisbon
           → her readers get an email within 30 seconds
           → they click, they read, they share
           → new readers subscribe
           → repeat
```

This is the whole product. Everything else is in service of this loop.
