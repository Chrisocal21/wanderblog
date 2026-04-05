import { Link } from 'react-router-dom'

export default function MarketingFooter() {
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 md:py-16">
        <div className="grid gap-8 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="text-lg font-semibold tracking-tight text-foreground hover:text-brand-primary transition-colors">
              Wanderblog
            </Link>
            <p className="mt-3 text-sm leading-6 text-muted max-w-xs">
              A calm publishing platform for creators who take their work seriously.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Product</h4>
            <ul className="mt-4 space-y-3">
              <li><Link to="/demo" className="text-sm text-foreground hover:text-brand-primary transition-colors">See the demo</Link></li>
              <li><Link to="/pricing" className="text-sm text-foreground hover:text-brand-primary transition-colors">Pricing</Link></li>
              <li><Link to="/admin" className="text-sm text-foreground hover:text-brand-primary transition-colors">Admin dashboard</Link></li>
              <li><Link to="/rss" className="text-sm text-foreground hover:text-brand-primary transition-colors">RSS feed</Link></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Company</h4>
            <ul className="mt-4 space-y-3">
              <li><Link to="/about" className="text-sm text-foreground hover:text-brand-primary transition-colors">About</Link></li>
              <li>
                <a
                  href={`mailto:hello@wanderblog.co?subject=${encodeURIComponent('Wanderblog — Getting started')}`}
                  className="text-sm text-foreground hover:text-brand-primary transition-colors"
                >
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Compare */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Compare</h4>
            <ul className="mt-4 space-y-3">
              <li><Link to="/pricing#compare" className="text-sm text-muted hover:text-foreground transition-colors">vs WordPress</Link></li>
              <li><Link to="/pricing#compare" className="text-sm text-muted hover:text-foreground transition-colors">vs Substack</Link></li>
              <li><Link to="/pricing#compare" className="text-sm text-muted hover:text-foreground transition-colors">vs Ghost</Link></li>
              <li><Link to="/pricing#compare" className="text-sm text-muted hover:text-foreground transition-colors">vs Medium</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-border pt-8 md:flex-row md:items-center">
          <p className="text-xs text-muted">© {year} Wanderblog. Built for people who care how their work lands.</p>
          <Link
            to="/pricing"
            className="rounded-full bg-brand-primary px-5 py-2 text-xs font-semibold text-background transition-opacity hover:opacity-90"
          >
            Get started
          </Link>
        </div>
      </div>
    </footer>
  )
}
