import { Link } from 'react-router-dom'
import { useEffect } from 'react'
import { Settings } from '../types'
import { useBasePath } from '../hooks/useBasePath'
import { useDataNamespace } from '../hooks/useDataNamespace'

interface AboutPageProps {
  settings: Settings
}

export default function AboutPage({ settings }: AboutPageProps) {
  const basePath = useBasePath()
  const ns = useDataNamespace()
  const displayName = settings.about_name || settings.blog_title

  useEffect(() => {
    document.title = `About — ${settings.blog_title}`
    return () => { document.title = settings.blog_title }
  }, [settings.blog_title])
  const headerPos = settings.header_style === 'static' ? 'relative' : settings.header_style === 'fixed' ? 'fixed top-0 left-0 right-0' : 'sticky top-0'

  const socialLinks = [
    settings.social_twitter && { label: 'Twitter / X', href: settings.social_twitter.startsWith('http') ? settings.social_twitter : `https://twitter.com/${settings.social_twitter}`, handle: settings.social_twitter },
    settings.social_instagram && { label: 'Instagram', href: settings.social_instagram.startsWith('http') ? settings.social_instagram : `https://instagram.com/${settings.social_instagram}`, handle: settings.social_instagram },
    settings.social_youtube && { label: 'YouTube', href: settings.social_youtube.startsWith('http') ? settings.social_youtube : `https://youtube.com/@${settings.social_youtube}`, handle: settings.social_youtube },
    settings.social_github && { label: 'GitHub', href: settings.social_github.startsWith('http') ? settings.social_github : `https://github.com/${settings.social_github}`, handle: settings.social_github },
    settings.social_custom_label && settings.social_custom_url && { label: settings.social_custom_label, href: settings.social_custom_url, handle: settings.social_custom_url },
  ].filter(Boolean) as { label: string; href: string; handle: string }[]

  return (
    <div className="min-h-screen bg-background text-foreground">
      {ns === 'demo' && (
        <div className="border-b border-border bg-elevated px-4 py-2 text-center text-xs text-muted">
          You're viewing a demo publication.{' '}
          <Link to="/" className="font-medium text-brand-primary underline-offset-2 hover:underline">
            ← Back to home
          </Link>
        </div>
      )}
      <header className={`${headerPos} z-50 border-b border-border bg-background/80 backdrop-blur-md`}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            {settings.logo_url && (
              <img
                src={settings.logo_url}
                alt={settings.blog_title}
                className="max-h-10 max-w-[180px] object-contain"
              />
            )}
            <Link to={basePath} className="text-xl font-semibold text-foreground hover:text-brand-primary transition-colors">
              {settings.blog_title}
            </Link>
          </div>

          <nav className="flex gap-6 items-center">
            <Link to={basePath} className="text-sm text-muted transition-colors hover:text-foreground">
              Posts
            </Link>
            <Link to={`${basePath}/trips`} className="text-sm text-muted transition-colors hover:text-foreground">
              Trips
            </Link>
            <Link to={`${basePath}/about`} className="text-sm font-medium text-foreground transition-colors hover:text-brand-primary">
              About
            </Link>
            <Link to="/rss" title="RSS Feed" className="text-muted transition-colors hover:text-orange-500">
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6.18 15.64a2.18 2.18 0 0 1 2.18 2.18C8.36 19.01 7.38 20 6.18 20C4.98 20 4 19.01 4 17.82a2.18 2.18 0 0 1 2.18-2.18M4 4.44A15.56 15.56 0 0 1 19.56 20h-2.83A12.73 12.73 0 0 0 4 7.27V4.44m0 5.66a9.9 9.9 0 0 1 9.9 9.9h-2.83A7.07 7.07 0 0 0 4 12.93V10.1z" /></svg>
            </Link>
            {ns === 'demo' ? (
              <Link to="/login" className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-foreground/30 hover:text-foreground">
                Sign in
              </Link>
            ) : (
              <a href="/admin" className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-foreground/30 hover:text-foreground">
                Admin
              </a>
            )}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-16 md:py-24">
        <div className="grid gap-12 md:gap-16 lg:grid-cols-[200px_minmax(0,1fr)]">
          {/* Avatar column */}
          <div className="flex flex-col items-center gap-4 lg:items-start lg:pt-2">
            {settings.about_avatar_url ? (
              <img
                src={settings.about_avatar_url}
                alt={displayName}
                className="h-44 w-44 rounded-full border-2 border-border object-cover"
              />
            ) : (
              <div className="flex h-44 w-44 items-center justify-center rounded-full border-2 border-dashed border-border bg-elevated text-4xl font-semibold text-muted">
                {displayName.charAt(0).toUpperCase()}
              </div>
            )}

            {socialLinks.length > 0 && (
              <div className="flex flex-col gap-2 w-full">
                {socialLinks.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-sm text-muted transition-colors hover:border-brand-primary hover:text-foreground"
                  >
                    <span className="font-medium text-xs uppercase tracking-wide text-brand-primary w-20 shrink-0">{link.label}</span>
                    <span className="truncate">{link.handle.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Bio column */}
          <div className="space-y-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-primary mb-3">About</p>
              <h1 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
                {displayName}
              </h1>
            </div>

            {settings.about_bio ? (
              <div className="space-y-5">
                {settings.about_bio.split('\n\n').map((paragraph, idx) => (
                  <p key={idx} className="text-base leading-8 text-muted md:text-lg">
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-card/50 px-6 py-8 text-center">
                <p className="text-muted text-sm">
                  {ns === 'demo' ? 'No bio added yet.' : <>No bio yet. Add one in <a href="/admin/settings" className="text-brand-primary hover:underline">Admin → Settings → About</a>.</>}
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-border">
              <Link
              to={basePath}
                className="inline-flex items-center gap-2 rounded-full bg-brand-primary px-6 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                Read the publication
              </Link>
            </div>
          </div>
        </div>
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto max-w-7xl px-4 py-8 text-center text-sm text-muted">
          <p>{settings.footer_text || `© ${new Date().getFullYear()} ${settings.blog_title}`}</p>
        </div>
      </footer>
    </div>
  )
}
