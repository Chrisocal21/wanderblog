import { useState } from 'react'
import { Link } from 'react-router-dom'
import MarketingFooter from '../components/MarketingFooter'

const tiers = [
  {
    name: 'Starter',
    monthly: 19,
    annual: 16,
    annualTotal: 190,
    description: 'Everything you need to launch a publication and start building an audience.',
    cta: 'Get started',
    highlight: false,
    badge: null,
    features: [
      '1 publication',
      'Custom domain (you buy, we wire)',
      'Up to 500 subscribers',
      '5 GB media storage',
      'Full block editor',
      'Draft & scheduling',
      'Email notifications on publish',
      'Admin dashboard',
      'Cloudflare CDN + SSL',
    ],
    notIncluded: ['White-label (Wanderblog badge in footer)', 'Priority support'],
  },
  {
    name: 'Creator',
    monthly: 39,
    annual: 33,
    annualTotal: 390,
    description: 'For established creators with a real readership who want full ownership.',
    cta: 'Get started',
    highlight: true,
    badge: 'Most popular',
    features: [
      '1 publication',
      'Custom domain',
      'Up to 5,000 subscribers',
      '25 GB media storage',
      'Full block editor',
      'Draft & scheduling',
      'Email notifications on publish',
      'Admin dashboard',
      'Cloudflare CDN + SSL',
      'White-label (no Wanderblog badge)',
      'Priority support (24h response)',
    ],
    notIncluded: [],
  },
  {
    name: 'Studio',
    monthly: 79,
    annual: 66,
    annualTotal: 790,
    description: 'For agencies, brands, or publishers running multiple distinct publications.',
    cta: 'Contact us',
    highlight: false,
    badge: null,
    features: [
      'Up to 3 separate publications',
      'Separate custom domains',
      'Unlimited subscribers per publication',
      '100 GB media storage',
      'Full block editor',
      'Draft & scheduling',
      'Email notifications on publish',
      'Admin dashboard',
      'Cloudflare CDN + SSL',
      'White-label',
      'Dedicated setup call',
      'Early feature access',
      'Setup fee waived',
    ],
    notIncluded: [],
  },
]

const comparisons = [
  { platform: 'WordPress.com Business', price: '$25/mo', pain: 'Plugin maze, forced ads until you upgrade, generic templates, fragile theme updates.' },
  { platform: 'Substack', price: 'Free + 10% cut', pain: 'They own the platform experience. 10% of paid subscriptions forever. No custom domain on free tier.' },
  { platform: 'Ghost Pro Starter', price: '$9/mo', pain: 'One rigid theme, no image layout control, limited block types, 500 member cap.' },
  { platform: 'Medium', price: 'Free / $5/mo Partner', pain: 'Your content lives in their garden. Readers get paywalled. You get exposure, not an audience.' },
  { platform: 'Wanderblog Starter', price: '$19/mo', pain: 'Nothing that matters.', isUs: true },
]

const faqs = [
  {
    q: 'What does the setup fee cover?',
    a: "We deploy your site, connect your custom domain, configure Cloudflare and DNS, set up your domain email, apply your branding, and walk you through the dashboard on a 30-minute call. It's one-time and covers everything — so you're live and confident from day one. Waived for Studio.",
  },
  {
    q: 'Do I need to be technical?',
    a: "Not at all. The setup fee exists so you don't have to touch anything technical yourself. After that, everything lives in the admin dashboard — no code, no servers, no plugins to manage.",
  },
  {
    q: 'Who owns my content and subscribers?',
    a: "You do. Your posts, images, and subscriber list live in infrastructure you control. You can export everything at any time. We don't take a cut of your audience or limit what you do with it.",
  },
  {
    q: 'What happens if I cancel?',
    a: "We'll export your content and subscriber list as clean files before taking anything offline. You built it — you should always have it.",
  },
  {
    q: 'Can I switch plans?',
    a: 'Yes. Upgrading is immediate. Downgrading kicks in at your next billing cycle.',
  },
  {
    q: 'Is there a free trial?',
    a: "We offer a 14-day money-back guarantee. If it's not the right fit in the first two weeks, you get a full refund — no hoops, no friction.",
  },
  {
    q: 'What about annual billing?',
    a: "Annual billing gets you 2 months free — roughly 16% off. You can switch to annual any time from your billing portal.",
  },
]

export default function PricingPage() {
  const [annual, setAnnual] = useState(false)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link to="/" className="text-xl font-semibold tracking-tight text-foreground hover:text-brand-primary transition-colors">
            Wanderblog
          </Link>
          <nav className="flex items-center gap-3">
            <Link to="/about" className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground">
              About
            </Link>
            <Link to="/pricing" className="rounded-full px-4 py-2 text-sm font-medium text-foreground transition-colors hover:text-brand-primary">
              Pricing
            </Link>
            <Link to="/demo" className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground">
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
        {/* Hero */}
        <section className="border-b border-border bg-[radial-gradient(circle_at_top_center,rgba(255,255,255,0.05),transparent_50%)]">
          <div className="mx-auto max-w-3xl px-4 py-16 text-center md:py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-primary">Pricing</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.05] tracking-tight text-foreground md:text-6xl">
              Simple pricing.<br />Cancel any time.
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-base leading-8 text-muted md:text-lg">
              No hidden fees. No algorithm between you and your readers. No platform telling you what your publication should look like.
            </p>

            {/* Billing toggle */}
            <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-border bg-card p-1.5">
              <button
                onClick={() => setAnnual(false)}
                className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${!annual ? 'bg-brand-primary text-background' : 'text-muted hover:text-foreground'}`}
              >
                Monthly
              </button>
              <button
                onClick={() => setAnnual(true)}
                className={`flex items-center gap-2 rounded-full px-5 py-2 text-sm font-medium transition-colors ${annual ? 'bg-brand-primary text-background' : 'text-muted hover:text-foreground'}`}
              >
                Annual
                <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${annual ? 'bg-background/20 text-background' : 'bg-brand-primary/10 text-brand-primary'}`}>
                  2 months free
                </span>
              </button>
            </div>
          </div>
        </section>

        {/* Tiers */}
        <section className="mx-auto max-w-7xl px-4 py-16 md:py-20">
          <div className="grid gap-4 md:grid-cols-3">
            {tiers.map((tier) => (
              <div
                key={tier.name}
                className={`relative flex flex-col rounded-[28px] border p-8 ${
                  tier.highlight
                    ? 'border-brand-primary bg-card shadow-[0_0_60px_rgba(232,168,124,0.08)]'
                    : 'border-border bg-card'
                }`}
              >
                {tier.badge && (
                  <div className="absolute -top-3.5 left-7 rounded-full bg-brand-primary px-3 py-1 text-xs font-semibold text-background">
                    {tier.badge}
                  </div>
                )}

                <div>
                  <div className={`text-xs font-semibold uppercase tracking-[0.2em] ${tier.highlight ? 'text-brand-primary' : 'text-muted'}`}>
                    {tier.name}
                  </div>

                  <div className="mt-4 flex items-end gap-1">
                    <span className="text-5xl font-semibold tracking-tight text-foreground">
                      ${annual ? tier.annual : tier.monthly}
                    </span>
                    <span className="mb-1.5 text-sm text-muted">/mo</span>
                  </div>

                  {annual && (
                    <p className="mt-1 text-xs text-muted">
                      ${tier.annualTotal}/year — save ${(tier.monthly * 12) - tier.annualTotal}
                    </p>
                  )}

                  <p className="mt-3 text-sm leading-6 text-muted">{tier.description}</p>
                </div>

                <ul className="my-7 flex-1 space-y-2.5 border-t border-border pt-6 text-sm">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <span className="mt-0.5 shrink-0 text-brand-primary">✓</span>
                      <span className="text-foreground">{f}</span>
                    </li>
                  ))}
                  {tier.notIncluded.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 opacity-40">
                      <span className="mt-0.5 shrink-0">–</span>
                      <span className="text-muted">{f}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={`/signup?plan=${tier.name.toLowerCase()}`}
                  className={`block rounded-full py-3 text-center text-sm font-medium transition-all ${
                    tier.highlight
                      ? 'bg-brand-primary text-background hover:opacity-90'
                      : 'border border-border text-foreground hover:border-brand-primary hover:text-brand-primary'
                  }`}
                >
                  {tier.cta}
                </Link>
              </div>
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-muted">
            All plans include a{' '}
            <span className="text-foreground font-medium">$199 one-time setup fee</span>
            {' '}— custom domain, Cloudflare config, Resend email, branding setup, and a 30-min walkthrough call.{' '}
            <span className="text-foreground">Waived for Studio.</span>
          </p>
          <p className="mt-2 text-center text-sm text-muted">
            14-day money-back guarantee on all plans.
          </p>
        </section>

        {/* Comparison */}
        <section id="compare" className="border-y border-border bg-[linear-gradient(135deg,rgba(255,255,255,0.02),transparent)]">
          <div className="mx-auto max-w-4xl px-4 py-16 md:py-20">
            <div className="mb-10 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">The Honest Comparison</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
                What the other tools actually cost you.
              </h2>
            </div>

            <div className="overflow-hidden rounded-[24px] border border-border">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border bg-elevated">
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted">Platform</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted w-28">Price</th>
                    <th className="px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wide text-muted">The catch</th>
                  </tr>
                </thead>
                <tbody>
                  {comparisons.map((row) => (
                    <tr
                      key={row.platform}
                      className={`border-b border-border last:border-0 ${row.isUs ? 'bg-brand-primary/5' : ''}`}
                    >
                      <td className={`px-5 py-4 font-medium ${row.isUs ? 'text-brand-primary' : 'text-foreground'}`}>
                        {row.platform}
                      </td>
                      <td className={`px-5 py-4 font-mono text-sm ${row.isUs ? 'text-brand-primary font-semibold' : 'text-muted'}`}>
                        {row.price}
                      </td>
                      <td className={`px-5 py-4 leading-6 ${row.isUs ? 'text-brand-primary font-medium' : 'text-muted'}`}>
                        {row.pain}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-3xl px-4 py-16 md:py-20">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted">Questions</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">Frequently asked.</h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => (
              <div key={faq.q} className="rounded-[20px] border border-border bg-card px-6 py-5">
                <h3 className="font-semibold text-foreground">{faq.q}</h3>
                <p className="mt-2.5 text-sm leading-7 text-muted">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-5xl px-4 pb-20">
          <div className="rounded-[32px] border border-border bg-card px-8 py-12 text-center">
            <h2 className="text-3xl font-semibold text-foreground md:text-4xl">Ready to get started?</h2>
            <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-muted">
              Pick a plan and fill in a few details — we'll have your publication set up and your login sent within 24 hours.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                to="/signup?plan=creator"
                className="rounded-full bg-brand-primary px-7 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                Get started — Creator plan
              </Link>
              <Link to="/demo" className="rounded-full border border-border px-7 py-3 text-sm font-medium text-foreground transition-colors hover:bg-elevated">
                See the demo first
              </Link>
            </div>
            <p className="mt-5 text-xs text-muted">14-day money-back guarantee. Cancel any time.</p>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </div>
  )
}
