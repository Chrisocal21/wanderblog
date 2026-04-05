import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { seedMockPosts, seedDemoData } from './lib/seedData'
import { DemoDataProvider } from './hooks/useDataNamespace'
import { Settings } from './types'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}
import LandingPage from './pages/LandingPage'
import HomePage from './pages/HomePage'
import AboutPage from './pages/AboutPage'
import CompanyAboutPage from './pages/CompanyAboutPage'
import PricingPage from './pages/PricingPage'
import PostPage from './pages/PostPage'
import PreviewPostPage from './pages/PreviewPostPage'
import TripPage from './pages/TripPage'
import SubscribeConfirmPage from './pages/SubscribeConfirmPage'
import SubscribeUnsubscribePage from './pages/SubscribeUnsubscribePage'
import AdminDashboard from './pages/admin/AdminDashboard'
import TripsPage from './pages/TripsPage'
import DevTools from './pages/DevTools'
import RssPage from './pages/RssPage'
import SignUpPage from './pages/SignUpPage'
import SignInPage from './pages/SignInPage'
import { getSettings, saveSettings as saveSettingsToStorage } from './lib/storage'

const DEMO_SETTINGS: Settings = {
  blog_title: 'Far From Here',
  theme: 'dark',
  brand_primary: '#E8A87C',
  brand_secondary: '#D4AF37',
  brand_tertiary: '#7BC5AE',
  heading_font: 'Inter',
  body_font: 'Inter',
  font_scale: 'medium',
  border_radius: 'lg',
  shadow_style: 'md',
  header_style: 'sticky',
  post_grid_columns: 3,
  content_max_width: 'wide',
  currently_in: 'Kyoto, Japan',
  tagline: 'Slow travel. Honest dispatches.',
}

export default function App() {
  const [settings, setSettings] = useState<Settings>(getSettings)
  const [seedDone, setSeedDone] = useState(() => localStorage.getItem('wanderblog-initialized') !== null)

  // Always ensure demo data exists in its own namespace
  useEffect(() => { seedDemoData() }, [])

  useEffect(() => {
    if (!seedDone) {
      seedMockPosts().then(() => {
        localStorage.setItem('wanderblog-initialized', 'true')
        localStorage.setItem('wanderblog-is-demo', 'true')
        setSeedDone(true)
      })
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    // Apply theme class to html element
    const root = document.documentElement
    
    if (settings.theme === 'auto') {
      const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)')
      root.classList.toggle('dark', darkModeQuery.matches)
      
      const listener = (e: MediaQueryListEvent) => root.classList.toggle('dark', e.matches)
      darkModeQuery.addEventListener('change', listener)
      return () => darkModeQuery.removeEventListener('change', listener)
    } else {
      root.classList.toggle('dark', settings.theme === 'dark')
    }
  }, [settings.theme])

  useEffect(() => {
    // Apply brand colors as CSS custom properties
    const root = document.documentElement
    root.style.setProperty('--brand-primary', settings.brand_primary)
    root.style.setProperty('--brand-secondary', settings.brand_secondary)
    root.style.setProperty('--brand-tertiary', settings.brand_tertiary)
  }, [settings.brand_primary, settings.brand_secondary, settings.brand_tertiary])

  useEffect(() => {
    // Load Google Fonts + apply typography/layout CSS vars
    const fonts = Array.from(new Set([settings.heading_font, settings.body_font]))
      .filter(f => f && f !== 'Inter' && !f.startsWith('system'))
    document.querySelectorAll('link[data-wb-font]').forEach(el => el.remove())
    fonts.forEach(font => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = `https://fonts.googleapis.com/css2?family=${font.replace(/ /g, '+')}:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap`
      ;(link as HTMLLinkElement & { dataset: DOMStringMap }).dataset.wbFont = font
      document.head.appendChild(link)
    })
    const root = document.documentElement
    root.style.setProperty('--font-heading', `'${settings.heading_font}', sans-serif`)
    root.style.setProperty('--font-body', `'${settings.body_font}', sans-serif`)
    const fontScaleMap: Record<string, string> = { small: '15px', medium: '16px', large: '18px' }
    root.style.setProperty('--font-scale', fontScaleMap[settings.font_scale] ?? '16px')
    const radii: Record<string, string> = { none: '0px', sm: '4px', md: '8px', lg: '12px', xl: '20px' }
    const shadows: Record<string, string> = { none: 'none', sm: '0 1px 3px rgba(0,0,0,.08)', md: '0 4px 16px rgba(0,0,0,.12)', lg: '0 8px 32px rgba(0,0,0,.2)' }
    root.style.setProperty('--radius-card', radii[settings.border_radius] ?? '12px')
    root.style.setProperty('--shadow-card', shadows[settings.shadow_style] ?? shadows.md)
  }, [settings.heading_font, settings.body_font, settings.font_scale, settings.border_radius, settings.shadow_style])

  useEffect(() => {
    // Update favicon when changed
    if (settings.favicon_url) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement
      if (!link) {
        link = document.createElement('link')
        link.rel = 'icon'
        document.head.appendChild(link)
      }
      link.href = settings.favicon_url
    }
  }, [settings.favicon_url])

  useEffect(() => {
    // Update document title and SEO/OG meta tags
    document.title = settings.blog_title || 'Wanderblog'
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector)
      if (el) el.setAttribute('content', content)
    }
    const description = settings.site_description || settings.tagline || ''
    setMeta('meta[name="description"]', description)
    setMeta('meta[property="og:title"]', settings.blog_title || '')
    setMeta('meta[property="og:description"]', description)
    setMeta('meta[property="og:image"]', settings.og_image_url || '')
  }, [settings.blog_title, settings.site_description, settings.tagline, settings.og_image_url])

  const saveSettings = (newSettings: Settings) => {
    saveSettingsToStorage(newSettings)
    setSettings(newSettings)
  }

  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ScrollToTop />
      <Routes key={String(seedDone)}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/about" element={<CompanyAboutPage />} />
        <Route path="/pricing" element={<PricingPage />} />
        <Route path="/demo" element={<DemoDataProvider><HomePage settings={DEMO_SETTINGS} /></DemoDataProvider>} />
        <Route path="/demo/about" element={<DemoDataProvider><AboutPage settings={DEMO_SETTINGS} /></DemoDataProvider>} />
        <Route path="/demo/trips" element={<DemoDataProvider><TripsPage settings={DEMO_SETTINGS} /></DemoDataProvider>} />
        <Route path="/demo/post/:slug" element={<DemoDataProvider><PostPage settings={DEMO_SETTINGS} /></DemoDataProvider>} />
        <Route path="/demo/trip/:slug" element={<DemoDataProvider><TripPage settings={DEMO_SETTINGS} /></DemoDataProvider>} />
        {/* /site — the real user's publication (same component, non-demo URL) */}
        <Route path="/site" element={<HomePage settings={settings} />} />
        <Route path="/site/about" element={<AboutPage settings={settings} />} />
        <Route path="/site/trips" element={<TripsPage settings={settings} />} />
        <Route path="/site/post/:slug" element={<PostPage settings={settings} />} />
        <Route path="/site/trip/:slug" element={<TripPage settings={settings} />} />
        <Route path="/preview/:id" element={<PreviewPostPage settings={settings} />} />
        <Route path="/subscribe/confirm" element={<SubscribeConfirmPage settings={settings} />} />
        <Route path="/subscribe/unsubscribe" element={<SubscribeUnsubscribePage settings={settings} />} />
        <Route path="/admin/*" element={<AdminDashboard settings={settings} saveSettings={saveSettings} />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/login" element={<SignInPage />} />
        <Route path="/dev" element={<DevTools />} />
        <Route path="/rss" element={<RssPage />} />
        <Route path="*" element={
          <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
            <p className="text-7xl font-semibold opacity-20">404</p>
            <p className="text-xl font-medium">Page not found</p>
            <a href="/" className="mt-2 rounded-full bg-brand-primary px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90">Go home</a>
          </div>
        } />
      </Routes>
    </BrowserRouter>
  )
}
