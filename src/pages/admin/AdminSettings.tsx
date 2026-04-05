import { useState, useEffect } from 'react'
import { Settings } from '../../types'
import { exportAllData, importData, clearUserData, getStorageUsageBytes } from '../../lib/storage'

interface AdminSettingsProps {
  settings: Settings
  saveSettings: (settings: Settings) => void
}

export default function AdminSettings({ settings, saveSettings }: AdminSettingsProps) {
  const [activeTab, setActiveTab] = useState<'basics' | 'branding' | 'typography' | 'style' | 'social' | 'about' | 'data'>('basics')
  
  const [blogTitle, setBlogTitle] = useState(settings.blog_title)
  const [theme, setTheme] = useState(settings.theme)
  const [brandPrimary, setBrandPrimary] = useState(settings.brand_primary)
  const [brandSecondary, setBrandSecondary] = useState(settings.brand_secondary)
  const [brandTertiary, setBrandTertiary] = useState(settings.brand_tertiary)
  const [logoUrl, setLogoUrl] = useState(settings.logo_url || '')
  const [faviconUrl, setFaviconUrl] = useState(settings.favicon_url || '')
  const [iconUrl, setIconUrl] = useState(settings.icon_url || '')
  
  // Typography
  const [headingFont, setHeadingFont] = useState(settings.heading_font)
  const [bodyFont, setBodyFont] = useState(settings.body_font)
  const [fontScale, setFontScale] = useState(settings.font_scale)
  
  // Appearance
  const [borderRadius, setBorderRadius] = useState(settings.border_radius)
  const [shadowStyle, setShadowStyle] = useState(settings.shadow_style)
  const [headerStyle, setHeaderStyle] = useState(settings.header_style)
  
  // Layout
  const [postGridColumns, setPostGridColumns] = useState(settings.post_grid_columns)
  const [contentMaxWidth, setContentMaxWidth] = useState(settings.content_max_width)
  
  // Social Links
  const [socialTwitter, setSocialTwitter] = useState(settings.social_twitter || '')
  const [socialInstagram, setSocialInstagram] = useState(settings.social_instagram || '')
  const [socialGithub, setSocialGithub] = useState(settings.social_github || '')
  const [socialYoutube, setSocialYoutube] = useState(settings.social_youtube || '')
  const [socialCustomLabel, setSocialCustomLabel] = useState(settings.social_custom_label || '')
  const [socialCustomUrl, setSocialCustomUrl] = useState(settings.social_custom_url || '')

  // About
  const [aboutName, setAboutName] = useState(settings.about_name || '')
  const [aboutBio, setAboutBio] = useState(settings.about_bio || '')
  const [aboutAvatarUrl, setAboutAvatarUrl] = useState(settings.about_avatar_url || '')

  // Location
  const [currentlyIn, setCurrentlyIn] = useState(settings.currently_in || '')

  // Tagline
  const [tagline, setTagline] = useState(settings.tagline || '')
  const [noPostsMessage, setNoPostsMessage] = useState((settings as any).no_posts_message || '')
  const [siteDescription, setSiteDescription] = useState(settings.site_description || '')
  const [ogImageUrl, setOgImageUrl] = useState(settings.og_image_url || '')
  const [footerText, setFooterText] = useState(settings.footer_text || '')
  
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    setBlogTitle(settings.blog_title)
    setTheme(settings.theme)
    setBrandPrimary(settings.brand_primary)
    setBrandSecondary(settings.brand_secondary)
    setBrandTertiary(settings.brand_tertiary)
    setLogoUrl(settings.logo_url || '')
    setFaviconUrl(settings.favicon_url || '')
    setIconUrl(settings.icon_url || '')
    
    // Typography
    setHeadingFont(settings.heading_font)
    setBodyFont(settings.body_font)
    setFontScale(settings.font_scale)
    
    // Appearance
    setBorderRadius(settings.border_radius)
    setShadowStyle(settings.shadow_style)
    setHeaderStyle(settings.header_style)
    
    // Layout
    setPostGridColumns(settings.post_grid_columns)
    setContentMaxWidth(settings.content_max_width)
    
    // Social Links
    setSocialTwitter(settings.social_twitter || '')
    setSocialInstagram(settings.social_instagram || '')
    setSocialGithub(settings.social_github || '')
    setSocialYoutube(settings.social_youtube || '')
    setSocialCustomLabel(settings.social_custom_label || '')
    setSocialCustomUrl(settings.social_custom_url || '')

    // About
    setAboutName(settings.about_name || '')
    setAboutBio(settings.about_bio || '')
    setAboutAvatarUrl(settings.about_avatar_url || '')

    // Location
    setCurrentlyIn(settings.currently_in || '')

    // Tagline
    setTagline(settings.tagline || '')
    setNoPostsMessage((settings as any).no_posts_message || '')
    setSiteDescription(settings.site_description || '')
    setOgImageUrl(settings.og_image_url || '')
    setFooterText(settings.footer_text || '')
  }, [settings])

  const handleImageUpload = (file: File, setter: (url: string) => void) => {
    if (file.size > 10 * 1024 * 1024) {
      alert(`This image is ${(file.size / 1024 / 1024).toFixed(1)} MB. Please use an image under 10 MB.`)
      return
    }
    const reader = new FileReader()
    reader.onloadend = () => {
      setter(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleSave = () => {
    setIsSaving(true)
    
    const newSettings: Settings = {
      blog_title: blogTitle,
      theme,
      brand_primary: brandPrimary,
      brand_secondary: brandSecondary,
      brand_tertiary: brandTertiary,
      logo_url: logoUrl || undefined,
      favicon_url: faviconUrl || undefined,
      icon_url: iconUrl || undefined,
      
      // Typography
      heading_font: headingFont,
      body_font: bodyFont,
      font_scale: fontScale,
      
      // Appearance
      border_radius: borderRadius,
      shadow_style: shadowStyle,
      header_style: headerStyle,
      
      // Layout
      post_grid_columns: postGridColumns,
      content_max_width: contentMaxWidth,
      
      // Social Links
      social_twitter: socialTwitter || undefined,
      social_instagram: socialInstagram || undefined,
      social_github: socialGithub || undefined,
      social_youtube: socialYoutube || undefined,
      social_custom_label: socialCustomLabel || undefined,
      social_custom_url: socialCustomUrl || undefined,

      // About
      about_name: aboutName || undefined,
      about_bio: aboutBio || undefined,
      about_avatar_url: aboutAvatarUrl || undefined,

      // Location
      currently_in: currentlyIn.trim() || undefined,

      // Tagline
      tagline: tagline.trim() || undefined,

      // Empty state
      no_posts_message: noPostsMessage.trim() || undefined,

      // SEO & sharing
      site_description: siteDescription.trim() || undefined,
      og_image_url: ogImageUrl || undefined,

      // Footer
      footer_text: footerText.trim() || undefined,
    }
    
    saveSettings(newSettings)
    
    setTimeout(() => {
      setIsSaving(false)
    }, 500)
  }

  const resetToDefaults = () => {
    setBlogTitle('Wanderblog')
    setTheme('dark')
    setBrandPrimary('#E8A87C')
    setBrandSecondary('#D4AF37')
    setBrandTertiary('#7BC5AE')
    setLogoUrl('')
    setFaviconUrl('')
    setIconUrl('')
    
    // Typography
    setHeadingFont('Inter')
    setBodyFont('Inter')
    setFontScale('medium')
    
    // Appearance
    setBorderRadius('lg')
    setShadowStyle('md')
    setHeaderStyle('sticky')
    
    // Layout
    setPostGridColumns(3)
    setContentMaxWidth('wide')
    
    // Social Links
    setSocialTwitter('')
    setSocialInstagram('')
    setSocialGithub('')
    setSocialYoutube('')
    setSocialCustomLabel('')
    setSocialCustomUrl('')

    // About
    setAboutName('')
    setAboutBio('')
    setAboutAvatarUrl('')

    // Location
    setCurrentlyIn('')
    setNoPostsMessage('')
  }

  // â”€â”€â”€ shared input className â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const inp = 'w-full rounded-lg border border-border bg-elevated px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary'
  const uploadBtn = 'cursor-pointer rounded-lg border border-border bg-elevated px-3 py-1.5 text-xs text-foreground hover:border-brand-primary transition-colors'
  const removeBtn = 'rounded-lg border border-red-500/20 px-3 py-1.5 text-xs text-red-500 hover:bg-red-500/5 transition-colors'
  const toggleBtn = (active: boolean) =>
    `flex-1 rounded-lg border py-2 text-sm font-medium capitalize transition-colors ${active ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' : 'border-border text-muted hover:border-brand-primary/60 hover:text-foreground'}`
  const uploadZone = (
    <div className="flex items-center gap-3 rounded-lg border-2 border-dashed border-border px-4 py-3 hover:border-brand-primary transition-colors">
      <svg className="h-4 w-4 shrink-0 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" /></svg>
      <span className="text-sm text-muted">Upload a file</span>
    </div>
  )

  const tabs = [
    { id: 'basics' as const, label: 'Basics', icon: <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" /></svg> },
    { id: 'branding' as const, label: 'Branding', icon: <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.53 16.122a3 3 0 0 0-5.78 1.128 2.25 2.25 0 0 1-2.4 2.245 4.5 4.5 0 0 0 8.4-2.245c0-.399-.078-.78-.22-1.128Zm0 0a15.998 15.998 0 0 0 3.388-1.62m-5.043-.025a15.994 15.994 0 0 1 1.622-3.395m3.42 3.42a15.995 15.995 0 0 0 4.764-4.648l3.876-5.814a1.151 1.151 0 0 0-1.597-1.597L14.146 6.32a15.996 15.996 0 0 0-4.649 4.763m3.42 3.42a6.776 6.776 0 0 0-3.42-3.42" /></svg> },
    { id: 'typography' as const, label: 'Typography', icon: <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" /></svg> },
    { id: 'style' as const, label: 'Style', icon: <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" /></svg> },
    { id: 'social' as const, label: 'Social', icon: <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 0 1 1.242 7.244l-4.5 4.5a4.5 4.5 0 0 1-6.364-6.364l1.757-1.757m13.35-.622 1.757-1.757a4.5 4.5 0 0 0-6.364-6.364l-4.5 4.5a4.5 4.5 0 0 0 1.242 7.244" /></svg> },
    { id: 'about' as const, label: 'About', icon: <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg> },
    { id: 'data' as const, label: 'Data', icon: <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 5.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" /></svg> },
  ]

  return (
    <div className="max-w-5xl mx-auto pb-16">
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-foreground">Settings</h2>
        <p className="mt-1 text-sm text-muted">Manage your blog's identity and appearance.</p>
      </div>

      <div className="flex gap-8">
        {/* Left sidebar nav */}
        <nav className="w-40 shrink-0">
          <ul className="space-y-0.5">
            {tabs.map((tab) => (
              <li key={tab.id}>
                <button
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors text-left ${
                    activeTab === tab.id
                      ? 'bg-brand-primary/10 text-brand-primary'
                      : 'text-muted hover:text-foreground hover:bg-elevated'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Main content */}
        <div className="flex-1 min-w-0">

          {/* â”€â”€ BASICS â”€â”€ */}
          {activeTab === 'basics' && (
            <div className="space-y-8">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Identity</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Blog title</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">Shown in your header and browser tab</p>
                    </div>
                    <div className="flex-1">
                      <input type="text" value={blogTitle} onChange={(e) => setBlogTitle(e.target.value)} className={inp} placeholder="Wanderblog" />
                    </div>
                  </div>
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Currently in</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">Live location badge in your header. Leave blank to hide.</p>
                    </div>
                    <div className="flex-1">
                      <input type="text" value={currentlyIn} onChange={(e) => setCurrentlyIn(e.target.value)} className={inp} placeholder="Lisbon, Portugal" />
                    </div>
                  </div>
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Tagline</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">A short line shown on your homepage. Leave blank to hide.</p>
                    </div>
                    <div className="flex-1">
                      <input type="text" value={tagline} onChange={(e) => setTagline(e.target.value)} className={inp} placeholder="Field notes from the road." />
                    </div>
                  </div>
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Site description</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">Shown in search results and link previews. 150&ndash;160 characters recommended.</p>
                    </div>
                    <div className="flex-1">
                      <textarea
                        value={siteDescription}
                        onChange={(e) => setSiteDescription(e.target.value)}
                        rows={3}
                        maxLength={200}
                        className={`${inp} resize-none`}
                        placeholder="Slow travel stories, honest dispatches, and photography from the road."
                      />
                      <p className="mt-1 text-right text-xs text-muted">{siteDescription.length}/200</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Footer text</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">Shown at the bottom of your site. Defaults to &copy; year + your blog title.</p>
                    </div>
                    <div className="flex-1">
                      <input type="text" value={footerText} onChange={(e) => setFooterText(e.target.value)} className={inp} placeholder={`\u00a9 ${new Date().getFullYear()} ${blogTitle || 'Your Blog'}`} />
                    </div>
                  </div>
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Coming soon message</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">Shown on your public site when you haven't published any posts yet.</p>
                    </div>
                    <div className="flex-1">
                      <input type="text" value={noPostsMessage} onChange={(e) => setNoPostsMessage(e.target.value)} className={inp} placeholder="New adventures are on the way. Check back soon." />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Appearance</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-center gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Theme</p>
                      <p className="mt-0.5 text-xs text-muted">Light, dark, or follow the system</p>
                    </div>
                    <div className="flex flex-1 gap-2">
                      {(['light', 'dark', 'auto'] as const).map((t) => (
                        <button key={t} onClick={() => setTheme(t)} className={toggleBtn(theme === t)}>{t}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Colors</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
                  {([
                    { label: 'Primary', desc: 'Buttons, links, CTAs', value: brandPrimary, setter: setBrandPrimary, id: 'cp' },
                    { label: 'Secondary', desc: 'Trip tags and badges', value: brandSecondary, setter: setBrandSecondary, id: 'cs' },
                    { label: 'Accent', desc: 'Focus rings and highlights', value: brandTertiary, setter: setBrandTertiary, id: 'ca' },
                  ]).map((color) => (
                    <div key={color.label} className="flex items-center gap-8 px-6 py-4">
                      <div className="w-52 shrink-0">
                        <p className="text-sm font-medium text-foreground">{color.label}</p>
                        <p className="mt-0.5 text-xs text-muted">{color.desc}</p>
                      </div>
                      <div className="flex flex-1 items-center gap-3">
                        <button
                          className="h-9 w-9 shrink-0 rounded-lg border-2 border-border transition-transform hover:scale-105"
                          style={{ backgroundColor: color.value }}
                          onClick={() => document.getElementById(color.id)?.click()}
                        />
                        <input id={color.id} type="color" value={color.value} onChange={(e) => color.setter(e.target.value)} className="sr-only" />
                        <input type="text" value={color.value} onChange={(e) => color.setter(e.target.value)} className="w-28 rounded-lg border border-border bg-elevated px-3 py-1.5 font-mono text-xs text-foreground outline-none focus:border-brand-primary" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* â”€â”€ BRANDING â”€â”€ */}
          {activeTab === 'branding' && (
            <div className="space-y-8">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Assets</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">

                  {/* Logo */}
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Logo</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">Replaces your blog title in the header. PNG recommended.</p>
                    </div>
                    <div className="flex-1">
                      {logoUrl ? (
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-24 items-center justify-center rounded-lg border border-border bg-elevated">
                            <img src={logoUrl} alt="Logo" className="max-h-8 max-w-full object-contain" />
                          </div>
                          <label className={uploadBtn}>Replace<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, setLogoUrl) }} className="hidden" /></label>
                          <button onClick={() => setLogoUrl('')} className={removeBtn}>Remove</button>
                        </div>
                      ) : (
                        <label className="cursor-pointer">{uploadZone}<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, setLogoUrl) }} className="hidden" /></label>
                      )}
                    </div>
                  </div>

                  {/* Favicon */}
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Favicon</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">Browser tab icon. 32Ã—32px or 64Ã—64px.</p>
                    </div>
                    <div className="flex-1">
                      {faviconUrl ? (
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-border bg-elevated">
                            <img src={faviconUrl} alt="Favicon" className="h-8 w-8 object-contain" />
                          </div>
                          <label className={uploadBtn}>Replace<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, setFaviconUrl) }} className="hidden" /></label>
                          <button onClick={() => setFaviconUrl('')} className={removeBtn}>Remove</button>
                        </div>
                      ) : (
                        <label className="cursor-pointer">{uploadZone}<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, setFaviconUrl) }} className="hidden" /></label>
                      )}
                    </div>
                  </div>

                  {/* App icon */}
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">App icon</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">Social sharing and PWA. 512Ã—512px recommended.</p>
                    </div>
                    <div className="flex-1">
                      {iconUrl ? (
                        <div className="flex items-center gap-4">
                          <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-border bg-elevated">
                            <img src={iconUrl} alt="App icon" className="h-10 w-10 object-contain" />
                          </div>
                          <label className={uploadBtn}>Replace<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, setIconUrl) }} className="hidden" /></label>
                          <button onClick={() => setIconUrl('')} className={removeBtn}>Remove</button>
                        </div>
                      ) : (
                        <label className="cursor-pointer">{uploadZone}<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, setIconUrl) }} className="hidden" /></label>
                      )}
                    </div>
                  </div>
                  {/* Default social / OG image */}
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Default social image</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">Shown when your site is shared on social media. Used as fallback when a post has no cover image. 1200&times;630px recommended.</p>
                    </div>
                    <div className="flex-1">
                      {ogImageUrl ? (
                        <div className="flex items-center gap-4">
                          <div className="flex h-16 w-28 items-center justify-center overflow-hidden rounded-lg border border-border bg-elevated">
                            <img src={ogImageUrl} alt="Social image" className="h-full w-full object-cover" />
                          </div>
                          <label className={uploadBtn}>Replace<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, setOgImageUrl) }} className="hidden" /></label>
                          <button onClick={() => setOgImageUrl('')} className={removeBtn}>Remove</button>
                        </div>
                      ) : (
                        <label className="cursor-pointer">{uploadZone}<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, setOgImageUrl) }} className="hidden" /></label>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* â”€â”€ TYPOGRAPHY â”€â”€ */}
          {activeTab === 'typography' && (
            <div className="space-y-8">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Fonts</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Heading font</p>
                      <p className="mt-0.5 text-xs text-muted">Post titles and section headings</p>
                    </div>
                    <div className="flex-1">
                      <select value={headingFont} onChange={(e) => setHeadingFont(e.target.value)} className={inp}>
                        {['Inter', 'Playfair Display', 'Merriweather', 'Lora', 'Montserrat', 'Raleway', 'Roboto', 'Open Sans', 'Poppins'].map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                      <p className="mt-3 text-base font-bold text-foreground" style={{ fontFamily: headingFont }}>The quick brown fox jumps over the lazy dog.</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Body font</p>
                      <p className="mt-0.5 text-xs text-muted">Post content, descriptions, UI text</p>
                    </div>
                    <div className="flex-1">
                      <select value={bodyFont} onChange={(e) => setBodyFont(e.target.value)} className={inp}>
                        {['Inter', 'Playfair Display', 'Merriweather', 'Lora', 'Montserrat', 'Raleway', 'Roboto', 'Open Sans', 'Poppins'].map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                      <p className="mt-3 text-sm leading-relaxed text-muted" style={{ fontFamily: bodyFont }}>A long way from home, the road kept going. The cafÃ© had no name on the door, just a light above the handle and music from a radio on the counter.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Size</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-center gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Text scale</p>
                      <p className="mt-0.5 text-xs text-muted">Overall body text size across the blog</p>
                    </div>
                    <div className="flex flex-1 gap-2">
                      {(['small', 'medium', 'large'] as const).map((s) => (
                        <button key={s} onClick={() => setFontScale(s)} className={toggleBtn(fontScale === s)}>{s}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* â”€â”€ STYLE â”€â”€ */}
          {activeTab === 'style' && (
            <div className="space-y-8">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Decoration</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-center gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Border radius</p>
                      <p className="mt-0.5 text-xs text-muted">Roundness of cards and buttons</p>
                    </div>
                    <div className="flex flex-1 gap-2">
                      {(['none', 'sm', 'md', 'lg', 'xl'] as const).map((r) => (
                        <button
                          key={r}
                          onClick={() => setBorderRadius(r)}
                          className={`flex-1 border py-2 text-xs font-semibold uppercase transition-colors ${borderRadius === r ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' : 'border-border text-muted hover:border-brand-primary/60 hover:text-foreground'}`}
                          style={{ borderRadius: r === 'none' ? '0' : r === 'sm' ? '4px' : r === 'md' ? '6px' : r === 'lg' ? '8px' : '12px' }}
                        >{r}</button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Card shadows</p>
                      <p className="mt-0.5 text-xs text-muted">Depth of card and element shadows</p>
                    </div>
                    <div className="flex flex-1 gap-2">
                      {(['none', 'sm', 'md', 'lg'] as const).map((s) => (
                        <button
                          key={s}
                          onClick={() => setShadowStyle(s)}
                          className={`flex-1 rounded-lg border py-2 text-sm font-medium capitalize transition-all ${shadowStyle === s ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' : 'border-border bg-card text-muted hover:border-brand-primary/60 hover:text-foreground'}`}
                          style={{ boxShadow: s === 'none' ? 'none' : s === 'sm' ? '0 1px 3px rgb(0 0 0/0.08)' : s === 'md' ? '0 4px 8px rgb(0 0 0/0.12)' : '0 10px 20px rgb(0 0 0/0.16)' }}
                        >{s}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Layout</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-center gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Header position</p>
                      <p className="mt-0.5 text-xs text-muted">How the header behaves on scroll</p>
                    </div>
                    <div className="flex flex-1 gap-2">
                      {(['static', 'sticky', 'fixed'] as const).map((s) => (
                        <button key={s} onClick={() => setHeaderStyle(s)} className={toggleBtn(headerStyle === s)}>{s}</button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Post grid</p>
                      <p className="mt-0.5 text-xs text-muted">Number of columns on the homepage</p>
                    </div>
                    <div className="flex flex-1 gap-2">
                      {([2, 3, 4] as const).map((n) => (
                        <button key={n} onClick={() => setPostGridColumns(n)} className={toggleBtn(postGridColumns === n)}>{n} cols</button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Content width</p>
                      <p className="mt-0.5 text-xs text-muted">Max width of post body text</p>
                    </div>
                    <div className="flex flex-1 gap-2">
                      {(['narrow', 'medium', 'wide', 'full'] as const).map((w) => (
                        <button key={w} onClick={() => setContentMaxWidth(w)} className={`flex-1 rounded-lg border py-2 text-xs font-medium capitalize transition-colors ${contentMaxWidth === w ? 'border-brand-primary bg-brand-primary/10 text-brand-primary' : 'border-border text-muted hover:border-brand-primary/60 hover:text-foreground'}`}>{w}</button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* â”€â”€ SOCIAL â”€â”€ */}
          {activeTab === 'social' && (
            <div className="space-y-8">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Social profiles</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
                  {([
                    { label: 'Twitter / X', value: socialTwitter, setter: setSocialTwitter, placeholder: 'https://x.com/username' },
                    { label: 'Instagram', value: socialInstagram, setter: setSocialInstagram, placeholder: 'https://instagram.com/username' },
                    { label: 'GitHub', value: socialGithub, setter: setSocialGithub, placeholder: 'https://github.com/username' },
                    { label: 'YouTube', value: socialYoutube, setter: setSocialYoutube, placeholder: 'https://youtube.com/@username' },
                  ]).map((s) => (
                    <div key={s.label} className="flex items-center gap-8 px-6 py-4">
                      <div className="w-52 shrink-0">
                        <p className="text-sm font-medium text-foreground">{s.label}</p>
                      </div>
                      <div className="flex-1">
                        <input type="url" value={s.value} onChange={(e) => s.setter(e.target.value)} className={inp} placeholder={s.placeholder} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">Custom link</p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-center gap-8 px-6 py-4">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Label</p>
                      <p className="mt-0.5 text-xs text-muted">e.g. Portfolio, Newsletter</p>
                    </div>
                    <div className="flex-1">
                      <input type="text" value={socialCustomLabel} onChange={(e) => setSocialCustomLabel(e.target.value)} className={inp} placeholder="Portfolio" />
                    </div>
                  </div>
                  <div className="flex items-center gap-8 px-6 py-4">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">URL</p>
                    </div>
                    <div className="flex-1">
                      <input type="url" value={socialCustomUrl} onChange={(e) => setSocialCustomUrl(e.target.value)} className={inp} placeholder="https://yoursite.com" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* â”€â”€ ABOUT â”€â”€ */}
          {activeTab === 'about' && (
            <div className="space-y-8">
              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
                  About page &middot; <code className="font-normal normal-case text-muted">/demo/about</code>
                </p>
                <div className="divide-y divide-border rounded-xl border border-border bg-card overflow-hidden">
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Your name</p>
                      <p className="mt-0.5 text-xs text-muted">Falls back to your blog title if blank</p>
                    </div>
                    <div className="flex-1">
                      <input type="text" value={aboutName} onChange={(e) => setAboutName(e.target.value)} className={inp} placeholder={settings.blog_title} />
                    </div>
                  </div>
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Bio</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">Blank lines become paragraph breaks</p>
                    </div>
                    <div className="flex-1">
                      <textarea
                        value={aboutBio}
                        onChange={(e) => setAboutBio(e.target.value)}
                        rows={7}
                        className="w-full resize-none rounded-lg border border-border bg-elevated px-3 py-2 text-sm text-foreground outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary"
                        placeholder="Write a few paragraphs about yourself..."
                      />
                    </div>
                  </div>
                  <div className="flex items-start gap-8 px-6 py-5">
                    <div className="w-52 shrink-0">
                      <p className="text-sm font-medium text-foreground">Profile photo</p>
                      <p className="mt-0.5 text-xs text-muted">Square crop works best</p>
                    </div>
                    <div className="flex-1">
                      {aboutAvatarUrl ? (
                        <div className="flex items-center gap-4">
                          <img src={aboutAvatarUrl} alt="Avatar" className="h-16 w-16 rounded-full border-2 border-border object-cover" />
                          <label className={uploadBtn}>Replace<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, setAboutAvatarUrl) }} className="hidden" /></label>
                          <button onClick={() => setAboutAvatarUrl('')} className={removeBtn}>Remove</button>
                        </div>
                      ) : (
                        <label className="cursor-pointer">{uploadZone}<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleImageUpload(f, setAboutAvatarUrl) }} className="hidden" /></label>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* â”€â”€ SAVE BAR â”€â”€ */}
          <div className="mt-10 flex items-center justify-between border-t border-border pt-5">
            <button onClick={resetToDefaults} className="text-sm text-muted transition-colors hover:text-foreground">
              Reset to defaults
            </button>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="rounded-lg bg-brand-primary px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {isSaving ? 'Saved âœ“' : 'Save changes'}
            </button>
          </div>
          {activeTab === 'data' && (() => {
            const usedBytes = getStorageUsageBytes()
            const limitBytes = 5 * 1024 * 1024
            const pct = Math.min(100, Math.round((usedBytes / limitBytes) * 100))
            const usedMB = (usedBytes / 1024 / 1024).toFixed(2)
            const barColor = pct > 80 ? 'bg-red-500' : pct > 60 ? 'bg-amber-400' : 'bg-brand-primary'
            return (
              <div className="mt-8 space-y-8">
                {/* Storage usage */}
                <div className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="text-base font-semibold text-foreground">Storage usage</h3>
                  <p className="mt-1 text-sm text-muted">Browser localStorage has a ~5 MB limit. Images stored as base64 consume the most space.</p>
                  <div className="mt-4">
                    <div className="mb-2 flex justify-between text-xs text-muted">
                      <span>{usedMB} MB used</span>
                      <span>{pct}% of ~5 MB</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
                      <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>

                {/* Export / Import */}
                <div className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="text-base font-semibold text-foreground">Export data</h3>
                  <p className="mt-1 text-sm text-muted">Download a full JSON backup of your posts, trips, subscribers, and settings.</p>
                  <button
                    type="button"
                    onClick={exportAllData}
                    className="mt-4 rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-brand-primary hover:text-brand-primary"
                  >
                    Download backup (.json)
                  </button>
                </div>

                <div className="rounded-2xl border border-border bg-card p-6">
                  <h3 className="text-base font-semibold text-foreground">Import backup</h3>
                  <p className="mt-1 text-sm text-muted">Restore posts, trips, subscribers, and settings from a previous backup. <strong className="text-foreground">This will overwrite your current data.</strong></p>
                  <label className="mt-4 flex cursor-pointer items-center gap-3 rounded-full border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-brand-primary hover:text-brand-primary w-fit">
                    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" /></svg>
                    Choose backup file
                    <input
                      type="file"
                      accept=".json,application/json"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        const reader = new FileReader()
                        reader.onload = (ev) => {
                          const text = ev.target?.result
                          if (typeof text !== 'string') return
                          if (!confirm(`Import "${file.name}"? This will overwrite all current posts, trips, subscribers, and settings.`)) return
                          const result = importData(text)
                          if (result.ok) {
                            window.location.reload()
                          } else {
                            alert(result.error ?? 'Import failed.')
                          }
                        }
                        reader.readAsText(file)
                        e.target.value = ''
                      }}
                    />
                  </label>
                </div>

                {/* Danger zone */}
                <div className="rounded-2xl border border-red-500/25 bg-red-500/5 p-6">
                  <h3 className="text-base font-semibold text-red-400">Danger zone</h3>
                  <p className="mt-1 text-sm text-muted">These actions permanently delete data from this browser. There is no undo.</p>
                  <div className="mt-5 space-y-3">
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3">
                      <p className="text-sm text-foreground">Delete all posts <span className="text-muted">(drafts and published)</span></p>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Delete ALL posts permanently? This cannot be undone.')) {
                            localStorage.removeItem('wanderblog-posts')
                            window.location.reload()
                          }
                        }}
                        className="shrink-0 rounded-full border border-red-500/30 px-4 py-1.5 text-xs text-red-400 transition-colors hover:bg-red-500/10"
                      >
                        Delete posts
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3">
                      <p className="text-sm text-foreground">Delete all trips</p>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Delete ALL trips permanently? Posts will keep their trip tag text.')) {
                            localStorage.removeItem('wanderblog-trips')
                            window.location.reload()
                          }
                        }}
                        className="shrink-0 rounded-full border border-red-500/30 px-4 py-1.5 text-xs text-red-400 transition-colors hover:bg-red-500/10"
                      >
                        Delete trips
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3">
                      <p className="text-sm text-foreground">Delete all subscribers</p>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Delete ALL subscribers permanently?')) {
                            localStorage.removeItem('wanderblog-subscribers')
                            window.location.reload()
                          }
                        }}
                        className="shrink-0 rounded-full border border-red-500/30 px-4 py-1.5 text-xs text-red-400 transition-colors hover:bg-red-500/10"
                      >
                        Delete subscribers
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-4 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3">
                      <p className="text-sm font-medium text-foreground">Delete everything <span className="text-muted">(posts, trips, subscribers)</span></p>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm('Delete ALL blog data permanently? This cannot be undone.\n\nConsider downloading a backup first.')) {
                            clearUserData()
                            window.location.reload()
                          }
                        }}
                        className="shrink-0 rounded-full bg-red-500/20 px-4 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/30"
                      >
                        Delete everything
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )
          })()}
        </div>
      </div>
    </div>
  )
}
