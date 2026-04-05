import { Link } from 'react-router-dom'
import MarketingFooter from '../components/MarketingFooter'

const storyExamples = [
  {
    title: 'Your photos should feel like part of the story, not decoration.',
    trip: 'On Layout',
    excerpt: 'Most publishing tools force you into a rigid template: one cover image, a wall of text, then media squeezed in wherever it fits. Wanderblog gives you layouts that feel paced, visual, and intentional.',
    image: 'https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=1200&h=900&fit=crop',
  },
  {
    title: 'Publishing should feel calm, even from the road.',
    trip: 'On Workflow',
    excerpt: 'No plugin maze. No accidental theme breakage. No asking a developer how to update a page. Drafts, preview, organization, and scheduling all live in one place that makes sense immediately.',
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&h=900&fit=crop',
  },
  {
    title: 'Your publication should feel owned, not rented.',
    trip: 'On Ownership',
    excerpt: 'Generic platforms optimize for their model first. Wanderblog is for creators who want a site that feels like their publication, their archive, and their reader relationship — from day one.',
    image: 'https://images.unsplash.com/photo-1513735492246-483525079686?w=1200&h=900&fit=crop',
  },
]

const decisionPoints = [
  "You're tired of blog tools that make publishing feel more complicated than the actual writing.",
  "You want a site that does justice to your photography, your pacing, your voice — not one that squeezes everything into someone else's template.",
  "You want to own your content, your readers, and your brand — without calling a developer every time something breaks.",
]

const useCases = [
  { label: 'Travel writers', desc: 'Rich layouts for photo-heavy trips, trip archives, and readers who follow along.' },
  { label: 'Photographers', desc: 'Galleries, split layouts, and full-bleed images that treat your work like the main event.' },
  { label: 'Journalists', desc: 'Independent publishing, subscriber lists, and email delivery on your own domain.' },
  { label: 'Bloggers', desc: 'A cleaner home than WordPress, without the plugin hell or the Substack sameness.' },
  { label: 'Field researchers', desc: 'Post from anywhere, schedule ahead, keep readers updated without fighting your own CMS.' },
  { label: 'Agencies', desc: 'Run multiple publications under one roof. Studio plan covers brands, clients, and internal voices.' },
]

export default function LandingPage() {
  const productName = 'Wanderblog'

  return (
    <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="text-xl font-semibold tracking-tight">{productName}</div>

          <nav className="flex items-center gap-3">
            <Link to="/about" className="hidden rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground md:block">
              About
            </Link>
            <Link to="/pricing" className="hidden rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground md:block">
              Pricing
            </Link>
            <Link to="/demo" className="hidden rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground sm:block">
              Demo
            </Link>
            <Link to="/login" className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground">
              Sign in
            </Link>
            <Link to="/signup" className="rounded-full bg-brand-primary px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90">
              Get started
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden border-b border-border bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(232,168,124,0.1),transparent_28%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent)]">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 md:py-24 xl:grid-cols-[minmax(0,1.15fr)_460px]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-primary">Creator Publishing Platform</p>
              <h1 className="mt-4 max-w-4xl text-5xl font-semibold leading-[1.02] tracking-tight text-foreground md:text-7xl">
                The publishing platform for creators who have outgrown generic blog tools.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-muted md:text-lg">
                Wanderblog is for people who care how their work lands. A calm space to write, a polished publication your readers will love, and a site that actually feels like yours — not a template you settled for.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/signup" className="rounded-full bg-brand-primary px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90">
                  Get started
                </Link>
                <Link to="/demo" className="rounded-full border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-elevated">
                  See the demo
                </Link>
              </div>

              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-border bg-card/80 px-4 py-4 backdrop-blur">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted">Built For</div>
                  <div className="mt-2 text-sm leading-6 text-foreground">Writers, photographers, journalists, and independent creators who want their work seen on their own terms</div>
                </div>
                <div className="rounded-2xl border border-border bg-card/80 px-4 py-4 backdrop-blur">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted">Why They Choose It</div>
                  <div className="mt-2 text-sm leading-6 text-foreground">Because their current tools box great work into average formats — and they're done settling for that</div>
                </div>
                <div className="rounded-2xl border border-border bg-card/80 px-4 py-4 backdrop-blur">
                  <div className="text-xs uppercase tracking-[0.18em] text-muted">What They Get</div>
                  <div className="mt-2 text-sm leading-6 text-foreground">A full block editor, subscriber management, scheduling, and a publication that looks like you built it yourself</div>
                </div>
              </div>
            </div>

            <div className="hidden xl:block rounded-[32px] border border-border bg-card p-5 shadow-[0_24px_100px_rgba(0,0,0,0.2)]">
              <div className="rounded-[26px] border border-border bg-background p-5">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <div className="text-xs uppercase tracking-[0.18em] text-muted">What The Reader Sees</div>
                    <div className="mt-1 text-lg font-semibold text-foreground">A publication with atmosphere</div>
                  </div>
                  <div className="rounded-full border border-border px-3 py-1 text-xs text-muted">Live Demo</div>
                </div>

                <div className="mt-5 space-y-4">
                  {storyExamples.slice(0, 2).map((post) => (
                    <div key={post.title} className="overflow-hidden rounded-2xl border border-border bg-card">
                      <div className="h-36 w-full bg-cover bg-center" style={{ backgroundImage: `url(${post.image})` }} />
                      <div className="p-4">
                        <div className="text-xs uppercase tracking-[0.16em] text-muted">{post.trip}</div>
                        <div className="mt-2 text-lg font-semibold text-foreground">{post.title}</div>
                        <p className="mt-2 text-sm leading-6 text-muted">{post.excerpt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 md:py-20">
          <div className="mb-8 max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">Who It's For</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
              If you're fed up with tools that get in the way, you'll feel right at home here.
            </h2>
          </div>

          <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {useCases.map((item) => (
              <div key={item.label} className="rounded-2xl border border-border bg-card px-5 py-4">
                <p className="text-sm font-semibold text-foreground">{item.label}</p>
                <p className="mt-1 text-sm leading-6 text-muted">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {decisionPoints.map((point) => (
              <div key={point} className="rounded-[28px] border border-border bg-card p-6">
                <p className="text-base leading-7 text-foreground">{point}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-border">
          <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
            <div className="mb-14 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-primary">How It Works</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
                From blank canvas to live publication — here's the full picture.
              </h2>
              <p className="mt-4 text-base leading-7 text-muted">
                No developer needed. No plugin research. No three-hour setup weekend. Here's exactly what happens, in order.
              </p>
            </div>

            <div className="grid gap-px border border-border bg-border md:grid-cols-2 lg:grid-cols-3 rounded-[28px] overflow-hidden">
              {[
                {
                  step: '01',
                  title: 'Pick a plan and get set up',
                  body: 'Choose Starter, Creator, or Studio. The one-time setup fee covers domain wiring, brand colours, Cloudflare configuration, and a 30-minute walkthrough so you hit the ground running immediately.',
                },
                {
                  step: '02',
                  title: 'Point your domain — it takes five minutes',
                  body: 'You keep the domain you already own. In your registrar (Namecheap, GoDaddy, Cloudflare, wherever), add one CNAME record pointing to your Wanderblog address. That\'s it. We walk you through the exact steps for your registrar, and your domain is live within minutes — no nameserver transfers, no downtime.',
                },
                {
                  step: '03',
                  title: 'Make it look like yours — no designer needed',
                  body: 'Open Settings and choose your brand colour, type scale, layout density, and corner radius. It takes five minutes and the result looks like a deliberate design choice, not a default theme someone forgot to change.',
                },
                {
                  step: '04',
                  title: 'Write your first post',
                  body: 'Open the block editor and start building. Drop in text, images, galleries, maps, tables, and pull quotes. Arrange them the way the story actually flows — not the way a template forces you to.',
                },
                {
                  step: '05',
                  title: 'Preview and publish',
                  body: 'See exactly what your readers will see before anything goes live. Publish immediately or schedule it for the right moment. No surprises on the other side.',
                },
                {
                  step: '06',
                  title: 'Readers subscribe — you keep the list',
                  body: 'Subscribers sign up directly on your site. Their email addresses belong to you, not a platform. New posts trigger notifications automatically. You can export your list any time.',
                },
                {
                  step: '07',
                  title: 'Share a post and start growing',
                  body: 'Every post has a shareable link and a built-in share button. Drop it in a newsletter, link from social, or cross-post it anywhere. New readers land on a publication that looks professional from day one — one click and they\'re subscribed.',
                },
                {
                  step: '08',
                  title: 'Build your archive over time',
                  body: 'Organise posts into trips or series. Your archive grows into something worth exploring — not a reverse-chronological scroll that buries everything you\'ve written.',
                },
                {
                  step: '09',
                  title: 'It\'s yours — full stop',
                  body: 'Your domain, your branding, your content, your reader relationships. If you ever leave, everything exports cleanly. No platform lock-in, no revenue cut, no algorithm deciding who sees your work.',
                },
              ].map(({ step, title, body }) => (
                <div key={step} className="bg-card px-7 py-8">
                  <div className="text-3xl font-semibold text-border">{step}</div>
                  <h3 className="mt-4 text-lg font-semibold text-foreground">{title}</h3>
                  <p className="mt-2 text-sm leading-7 text-muted">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-[linear-gradient(135deg,rgba(255,255,255,0.03),rgba(255,255,255,0.01))]">
          <div className="mx-auto max-w-7xl px-4 py-16 md:py-20">
            <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-primary">Real Reasons</p>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                  People switch when something finally breaks.
                </h2>
                <p className="mt-4 text-base leading-7 text-muted">
                  It's almost never about missing a feature. It's about being tired — of templates that don't fit, editors that fight back, and platforms that seem designed for everyone except you.
                </p>
              </div>

              <Link to="/demo" className="text-sm font-medium text-foreground transition-colors hover:text-brand-primary">
                Open the full demo publication →
              </Link>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {storyExamples.map((post) => (
                <article key={post.title} className="overflow-hidden rounded-[28px] border border-border bg-card">
                  <div className="h-56 w-full bg-cover bg-center" style={{ backgroundImage: `url(${post.image})` }} />
                  <div className="p-5">
                    <div className="text-xs uppercase tracking-[0.16em] text-muted">{post.trip}</div>
                    <h3 className="mt-2 text-2xl font-semibold leading-tight text-foreground">{post.title}</h3>
                    <p className="mt-3 text-sm leading-6 text-muted">{post.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 md:py-20">
          <div className="mb-12 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">Pricing</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-5xl">
              Simple pricing. Cancel any time.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted">
              Every plan includes everything — the full editor, your subscriber list, scheduling, and a custom domain. No hidden fees, no percentage cut, no lock-in.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {/* Starter */}
            <div className="rounded-[28px] border border-border bg-card p-7">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Starter</div>
              <div className="mt-4 flex items-end gap-1">
                <span className="text-5xl font-semibold text-foreground">$19</span>
                <span className="mb-1.5 text-sm text-muted">/month</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted">For creators getting started. Everything you need to publish and build an audience from day one.</p>
              <ul className="mt-6 space-y-2.5 text-sm text-muted">
                {['1 publication', 'Up to 500 subscribers', '5 GB media storage', 'Custom domain', 'Full block editor', 'Draft &amp; scheduling', 'Email notifications on publish'].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-brand-primary">✓</span>
                    <span dangerouslySetInnerHTML={{ __html: f }} />
                  </li>
                ))}
              </ul>
              <Link to="/pricing" className="mt-8 block rounded-full border border-border py-2.5 text-center text-sm font-medium text-foreground transition-colors hover:border-brand-primary hover:text-brand-primary">
                See full pricing
              </Link>
            </div>

            {/* Creator */}
            <div className="relative rounded-[28px] border-2 border-brand-primary bg-card p-7">
              <div className="absolute -top-3.5 left-6 rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold text-background">Most popular</div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-primary">Creator</div>
              <div className="mt-4 flex items-end gap-1">
                <span className="text-5xl font-semibold text-foreground">$39</span>
                <span className="mb-1.5 text-sm text-muted">/month</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted">For established creators with a readership. White-label, more storage, priority support.</p>
              <ul className="mt-6 space-y-2.5 text-sm text-muted">
                {['1 publication', 'Up to 5,000 subscribers', '25 GB media storage', 'Custom domain', 'White-label (no Wanderblog badge)', 'Full block editor', 'Draft &amp; scheduling', 'Email notifications on publish', 'Priority support'].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-brand-primary">✓</span>
                    <span dangerouslySetInnerHTML={{ __html: f }} />
                  </li>
                ))}
              </ul>
              <Link to="/pricing" className="mt-8 block rounded-full bg-brand-primary py-2.5 text-center text-sm font-medium text-background transition-opacity hover:opacity-90">
                See full pricing
              </Link>
            </div>

            {/* Studio */}
            <div className="rounded-[28px] border border-border bg-card p-7">
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Studio</div>
              <div className="mt-4 flex items-end gap-1">
                <span className="text-5xl font-semibold text-foreground">$79</span>
                <span className="mb-1.5 text-sm text-muted">/month</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted">For agencies and brands running multiple publications under one roof.</p>
              <ul className="mt-6 space-y-2.5 text-sm text-muted">
                {['Up to 3 separate publications', 'Unlimited subscribers', '100 GB media storage', 'Custom domains per publication', 'White-label', 'Full block editor', 'Draft &amp; scheduling', 'Email notifications on publish', 'Dedicated setup call', 'Early feature access'].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <span className="text-brand-primary">✓</span>
                    <span dangerouslySetInnerHTML={{ __html: f }} />
                  </li>
                ))}
              </ul>
              <Link to="/pricing" className="mt-8 block rounded-full border border-border py-2.5 text-center text-sm font-medium text-foreground transition-colors hover:border-brand-primary hover:text-brand-primary">
                See full pricing
              </Link>
            </div>
          </div>

          <p className="mt-8 text-center text-sm text-muted">
            All plans include a <span className="text-foreground">$199 one-time setup fee</span> — domain wiring, branding, Cloudflare config, and a 30-minute walkthrough. Waived for Studio.
          </p>
        </section>

        <section className="mx-auto max-w-5xl px-4 py-16 md:py-20">
          <div className="rounded-[32px] border border-border bg-card px-6 py-10 text-center md:px-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">See It In Action</p>
            <h2 className="mt-3 text-3xl font-semibold text-foreground md:text-4xl">Your work deserves a home that actually feels like yours.</h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted">
              Take the demo for a spin — it's a live example of what your readers would see. The admin is right behind it.
            </p>

            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/signup" className="rounded-full bg-brand-primary px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90">
                Get started
              </Link>
              <Link to="/demo" className="rounded-full border border-border px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-elevated">
                See the demo
              </Link>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  )
}