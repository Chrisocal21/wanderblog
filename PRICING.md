# Wanderblog — Pricing Strategy & Subscription Model

> How Wanderblog pays for itself. Read this before touching Stripe, billing UI, or multi-tenancy code.

---

## The Core Question First

Before pricing tiers, one architectural decision changes everything:

**Are you selling a SaaS product, or a done-for-you service?**

| Model | What It Means | Pros | Cons |
|---|---|---|---|
| **Done-for-you** | You deploy a fresh instance per customer, manage their hosting, handle DNS | Fast to start, high-touch, real money early | Doesn't scale — you're the bottleneck |
| **Self-hosted kit** | Sell the codebase. They deploy it themselves | Zero infra cost for you, one-time revenue | Complex for non-technical buyers |
| **Hosted SaaS** | One platform, multiple customers, monthly billing | Predictable revenue, scales well | Requires multi-tenancy, auth, billing infrastructure |

**Recommendation:** Start with **done-for-you** while building toward **hosted SaaS**. First 5–10 customers are manually set up. Use that time to learn what they actually need before building multi-tenancy into the architecture.

---

## What The Backend Actually Costs

Understanding costs before setting prices:

### Per Customer (Current Single-Tenant Architecture)

| Service | Free Tier | When You Hit It | Cost After |
|---|---|---|---|
| **Cloudflare Workers** | 100k req/day | Never at personal scale | $5/month unlimited |
| **Cloudflare D1** | 500MB storage, 5M reads/day | Never at personal scale | $0.001/M reads |
| **Cloudflare R2** | 10GB storage, 1M reads/month | ~200 full-res photos | $0.015/GB/month |
| **Resend** | 3,000 emails/month | 3k subscriber list on a single send | $20/month for 50k |
| **Vercel** | 1 project free | Multiple customers | $20/month Pro (covers team) |
| **Custom domain** | N/A | N/A | $12–15/year (customer buys) |

### Realistic Monthly Cost At Scale

| Customers | Approx Infra Cost | Notes |
|---|---|---|
| 1–5 | ~$0 | Everything on free tiers |
| 6–20 | ~$20–30/month | Vercel Pro once you need team access |
| 20–50 | ~$50–80/month | R2 and Resend start adding up |
| 50–100 | ~$100–150/month | Resend likely needs a paid plan |
| 100+ | Needs modelling | Multi-tenant architecture pays off here |

**The real cost of done-for-you is your time, not infrastructure.**

---

## Pricing Tiers

### Tier 1 — Starter · $19 / month

For creators just getting started. Simple, no lock-in.

**Includes:**
- 1 publication with custom domain (they buy the domain, you wire it)
- Up to 500 email subscribers
- 5 GB media storage (enough for ~100 posts with images)
- Email notifications to subscribers on publish
- Full block editor, drafts, scheduling, trip tags
- Admin dashboard
- SSL, global CDN via Cloudflare

**Not included:**
- White-label (Wanderblog badge in footer)
- Priority support

---

### Tier 2 — Creator · $39 / month

For established creators with a real readership.

**Includes everything in Starter, plus:**
- Up to 5,000 email subscribers
- 25 GB media storage
- Custom domain DNS setup assistance
- White-label (no Wanderblog badge)
- Priority email responses within 24h

---

### Tier 3 — Studio · $79 / month

For agencies, brands, or prolific publishers running multiple publications.

**Includes everything in Creator, plus:**
- Up to 3 separate publications (separate domains, separate subscriber lists)
- Unlimited subscribers per publication
- 100 GB media storage
- Dedicated setup call
- Early access to new features

---

### One-Time Setup Fee (Done-for-you)

**$199 — Onboarding & Setup**

Covers:
- Deploying their instance
- Connecting their custom domain
- Setting up their DNS and Cloudflare zone
- Configuring Resend with their domain email
- Branding setup (colors, fonts, logo)
- 30-minute walkthrough call

Waived for Studio tier.

---

## Revenue Targets

| Monthly Revenue Goal | Customers Needed |
|---|---|
| Cover infra ($30/month) | 2 Starter customers |
| Side income ($500/month) | 13 Starter or 8 Creator |
| Meaningful income ($2k/month) | 52 Starter or 20 Creator or 11 Studio |
| Replace a day's consulting ($5k/month) | Mix of ~60-80 active customers |

---

## What Needs To Be Built To Charge

### Phase 1 — Charge Today (Manual Billing)
*Do this with your first 1–5 customers. No engineering required.*

- [ ] Invoice through Stripe directly (no subscription infrastructure needed)
- [ ] Manual deployment per customer (copy the codebase, configure env vars)
- [ ] PayPal or Stripe payment link per customer
- [ ] Spreadsheet or Notion to track customers, domains, and payment status

This is not glamorous. It is how you validate the model and avoid building billing infrastructure nobody uses.

---

### Phase 2 — Semi-Automated (5–20 customers)
*When manual management starts to hurt.*

- [ ] Stripe Billing with subscription products matching the tiers above
- [ ] Customer portal (Stripe handles this — billing history, cancel, upgrade)
- [ ] Automated invoice emails via Stripe
- [ ] Internal customer registry (who is on what tier, their domain, their D1 database ID)
- [ ] Basic off-boarding flow (data export before cancellation)

---

### Phase 3 — Hosted SaaS (20+ customers)
*When done-for-you stops scaling.*

- [ ] Multi-tenant architecture: each customer gets isolated D1 DB + R2 bucket
- [ ] Customer signup flow → auto-provision infrastructure → billing starts
- [ ] Subdomain provisioning (`their-name.wanderblog.co` or custom domain via Cloudflare API)
- [ ] Usage tracking (storage, subscriber count) against tier limits
- [ ] Overage handling or upgrade prompts
- [ ] Stripe webhooks to gate features on payment status

---

## Stripe Integration Plan

When you're ready to add Stripe (Phase 2):

```
Products to create in Stripe:
  - Wanderblog Starter    → Price: $19/month recurring
  - Wanderblog Creator    → Price: $39/month recurring
  - Wanderblog Studio     → Price: $79/month recurring
  - Onboarding Setup Fee  → Price: $199 one-time

Webhooks to handle:
  - checkout.session.completed  → provision customer, send welcome
  - invoice.payment_failed      → send warning email
  - customer.subscription.deleted → suspend access, trigger export
```

**Key principle:** Do not build custom billing logic. Stripe handles dunning, retries, receipts, and the customer portal. Your job is to respond to Stripe's webhooks and gate access accordingly.

---

## What To Show On The Landing Page

The pricing section on `/` should do three things:

1. **Anchor the value** — people don't compare price, they compare price to perceived value
2. **Make Starter feel like a no-brainer** — $19/month is cheaper than one WordPress plugin
3. **Make Studio feel aspirational** — it signals this is a serious product

**Comparison framing that works:**

| Platform | Monthly Cost | What You Give Up |
|---|---|---|
| WordPress.com Business | $25/month | Plugin maze, their ads until you pay up, generic templates |
| Substack | Free (10% cut) | They own the relationship. 10% forever. No custom domain on free. |
| Ghost Pro Starter | $9/month | No image layout control, limited block types, one theme |
| **Wanderblog Starter** | **$19/month** | Nothing that matters |

---

## Open Questions

- [ ] Do you want to offer a free trial period? (14 days is standard)
- [ ] What happens to customer data when they cancel? How long do you hold it before deletion?
- [ ] Will you offer annual billing at a discount? (typically 2 months free = ~16% off)
- [ ] Do you want a referral program? (common in small SaaS — "give a month, get a month")
- [ ] What's your target market — individual creators, or are agencies/brands worth going after?
- [ ] Do you want to white-label this (let others resell Wanderblog-powered sites)?

---

## The Most Important Decision Right Now

**Don't build billing infrastructure before finding a paying customer.**

The path is:
1. Find one person who is not already your friend who wants this
2. Charge them $199 setup + $39/month by sending them a Stripe payment link
3. Do the setup manually
4. See what breaks, what they need, what they don't use
5. Do that 4 more times
6. Then build the infrastructure to make it less manual

Everything in Phase 2 and Phase 3 above is premature until you have 5 paying customers.
