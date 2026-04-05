# Wanderblog — Project Overview

> *A creator publishing platform with a dead-simple dashboard. Write, publish, and own your audience.*

---

## What Is This?

Wanderblog: A custom-built creator publishing platform. The author gets a private dashboard where they create richly-formatted posts — text, photos, galleries, flexible layouts — and publishes with one click. Visitors get a clean, visual reading experience. Subscribers get an email the moment something goes live. No ads. No WordPress. No asking Chris for help to post.

The product has a public-facing marketing/sales page (`/`) that sells the platform before directing visitors to a live demo publication (`/demo`) or the admin dashboard (`/admin`).

---

## The Problem It Solves

She's on WordPress. It's covered in ads, clunky, and every time she wants to do something it either costs money or requires plugins she doesn't understand. She wants to write about her travels, share photos, and keep her readers in the loop — without fighting her own website to do it.

---

## Core Philosophy

| Principle | What It Means |
|---|---|
| **She owns her content** | No platform lock-in. Clean markdown/JSON stored in D1 and R2. |
| **Zero tech friction for her** | If she needs to think about the tool, the tool has failed. |
| **Visual-first** | Creator publications live or die on imagery and layout. Flexibility is non-negotiable. |
| **You own the infrastructure** | Hosted on your Cloudflare + Vercel stack. She just writes. |
| **Email is the distribution** | No algorithm. Her readers get notified directly when she posts. |

---

## What This Produces for Her

- A public-facing travel blog at her domain
- A private dashboard at `/admin` (or separate subdomain)
- Per-post block editor: text, images, galleries, flexible layout
- Auto email notification to subscribers on publish
- Subscriber management (she can see her list, they can unsubscribe)
- Draft/publish workflow so she can write on the road and publish when ready

---

## Who This Is For

**The author** — a non-technical creator (writer, photographer, independent publisher) who:
- Thinks visually and wants control over post layout
- Is smart but has zero tolerance for tech complexity
- Needs to post from anywhere — phone, laptop, on the road
- Has (or will build) a readership who want to follow along via email

**You** — a developer who:
- Wants to build her something she can use independently forever
- Owns the hosting and infrastructure
- Doesn't want to be her IT support for every post

---

## File Index

| File | Purpose |
|---|---|
| `PROJECT_OVERVIEW.md` | This file — the north star |
| `BUILD_GUIDE.md` | Step-by-step build order and decisions |
| `TECH_DIRECTION.md` | Stack, services, and integration rationale |
| `FEATURE_MAP.md` | Features by phase |
| `SESSION_FLOW.md` | How the dashboard and public blog flow works |
| `OPEN_QUESTIONS.md` | Unresolved decisions before building |
| `CLAUDE_GUIDE.md` | System prompt for a dedicated Claude Project for this build |
