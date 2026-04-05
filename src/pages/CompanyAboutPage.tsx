import { Link } from 'react-router-dom'
import MarketingFooter from '../components/MarketingFooter'

const principles = [
  {
    label: 'Your stuff stays yours',
    body: "Your readers, your brand, your archive. We don't take a cut of your audience, claim rights to your content, or put our name in front of yours. Everything you build here belongs to you.",
  },
  {
    label: 'Publishing should feel calm',
    body: "Every part of Wanderblog — the editor, the scheduler, the subscriber list — is built to get out of your way. You should be spending your energy writing, not wrestling with your platform.",
  },
  {
    label: 'Visual work deserves real layouts',
    body: "Generic templates treat images like decoration. Wanderblog gives you real layout control — side-by-side sections, full-bleed galleries, floating images — because how a post looks is part of what it says.",
  },
  {
    label: 'A direct line to your readers',
    body: "Social platforms decide who sees your work. Email doesn't. Every subscriber who signs up gets notified the moment you publish — no algorithm, no boost, no hoping the feed picks it up.",
  },
]

const comparisons = [
  { name: 'WordPress', pain: 'Plugin debt, ad injection, theme fragility, asking a developer for help' },
  { name: 'Substack', pain: 'They own the platform experience, 10% cut on paid subscriptions, limited visual control' },
  { name: 'Ghost Pro', pain: 'Minimal layout flexibility, one-theme-fits-all, limited block types' },
  { name: 'Medium', pain: 'Your content lives in their garden. Readers get paywalled. You get exposure, not an audience.' },
]

export default function CompanyAboutPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-xl font-semibold tracking-tight text-foreground hover:text-brand-primary transition-colors">
            Wanderblog
          </Link>

          <nav className="flex items-center gap-3">
            <Link to="/about" className="rounded-full px-4 py-2 text-sm font-medium text-foreground transition-colors hover:text-brand-primary">
              About
            </Link>
            <Link to="/pricing" className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground">
              Pricing
            </Link>
            <Link to="/demo" className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground">
              Demo
            </Link>
            <Link to="/admin" className="rounded-full border border-border px-4 py-2 text-sm text-foreground transition-colors hover:bg-elevated">
              Admin
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="border-b border-border bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.06),transparent_40%),linear-gradient(180deg,rgba(255,255,255,0.02),transparent)]">
          <div className="mx-auto max-w-4xl px-4 py-20 md:py-28">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-primary">About Wanderblog</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-6xl">
              We built this because publishing tools kept getting in the way.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-muted md:text-lg">
              The tools that existed were either too complicated, too controlling, or both. We wanted something calm and focused that actually felt like it belonged to the person using it. That's Wanderblog.
            </p>
          </div>
        </section>

        {/* What it is */}
        <section className="mx-auto max-w-4xl px-4 py-16 md:py-20">
          <div className="grid gap-10 md:grid-cols-[1fr_1.6fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">What Wanderblog Is</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
                Two sides: your private space to write, and what your readers see.
              </h2>
            </div>
            <div className="space-y-5 text-base leading-8 text-muted">
              <p>
                Your admin is private — just you, your drafts, and your settings. What your readers see is a clean, well-designed publication. The two are completely separate and never bleed into each other.
              </p>
              <p>
                The block editor lets you compose posts the way you actually think: mix text, images, galleries, quotes, and structured layouts in any order, with real control over how things look. No themes to fight. No plugin to install whenever you want a new block type.
              </p>
              <p>
                When you hit publish, every confirmed subscriber gets a direct email. Your audience is yours — stored in your own setup, not on someone else's platform that can change the rules whenever it feels like it.
              </p>
            </div>
          </div>
        </section>

        {/* Principles */}
        <section className="border-y border-border bg-[linear-gradient(135deg,rgba(255,255,255,0.02),transparent)]">
          <div className="mx-auto max-w-7xl px-4 py-16 md:py-20">
            <div className="mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">How We Think</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                The principles behind every decision.
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {principles.map((p) => (
                <div key={p.label} className="rounded-[28px] border border-border bg-card p-7">
                  <h3 className="text-lg font-semibold text-foreground">{p.label}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted">{p.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why not the others */}
        <section className="mx-auto max-w-7xl px-4 py-16 md:py-20">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">The Honest Comparison</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
              Why creators leave other tools.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted">
              Not a feature war. Just an honest look at why people eventually leave.
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {comparisons.map((c) => (
              <div key={c.name} className="flex gap-5 rounded-[24px] border border-border bg-card p-6">
                <div className="mt-0.5 text-xs font-semibold uppercase tracking-[0.2em] text-brand-primary w-24 shrink-0 pt-0.5">{c.name}</div>
                <p className="text-sm leading-7 text-muted">{c.pain}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-5xl px-4 pb-20">
          <div className="rounded-[32px] border border-border bg-card px-8 py-12 text-center">
            <h2 className="text-3xl font-semibold text-foreground md:text-4xl">Curious? Take it for a spin.</h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-muted">
              The demo is a live publication you can browse as a reader. The admin is right there too — click around and see how the whole thing fits together.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/demo" className="rounded-full bg-brand-primary px-7 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90">
                View Demo Publication
              </Link>
              <Link to="/" className="rounded-full border border-border px-7 py-3 text-sm font-medium text-foreground transition-colors hover:bg-elevated">
                Back to Home
              </Link>
            </div>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  )
}
