export interface Post {
  id: string
  title: string
  slug: string
  coverImageUrl?: string
  excerpt?: string
  contentJson: string
  status: 'draft' | 'published'
  tripTag?: string
  createdAt: number
  publishedAt?: number
  scheduledFor?: number
}

export interface Trip {
  id: string
  name: string
  slug: string
  description?: string
  coverImageUrl?: string
  startDate?: number
  endDate?: number
  createdAt: number
}

export interface Subscriber {
  id: string
  email: string
  confirmed: boolean
  subscribedAt: number
  confirmedAt?: number
  unsubscribedAt?: number
  confirmationToken: string
  unsubscribeToken: string
}

export interface Settings {
  blog_title: string
  theme: 'light' | 'dark' | 'auto'
  brand_primary: string
  brand_secondary: string
  brand_tertiary: string
  logo_url?: string // Logo shown in header (replaces blog title text)
  favicon_url?: string // Browser tab icon
  icon_url?: string // App icon / social share icon
  
  // Typography
  heading_font: string // Google Font name or system font
  body_font: string // Google Font name or system font
  font_scale: 'small' | 'medium' | 'large'
  
  // Appearance
  border_radius: 'none' | 'sm' | 'md' | 'lg' | 'xl'
  shadow_style: 'none' | 'sm' | 'md' | 'lg'
  header_style: 'static' | 'sticky' | 'fixed'
  
  // Layout
  post_grid_columns: 2 | 3 | 4
  content_max_width: 'narrow' | 'medium' | 'wide' | 'full'
  
  // Social Links
  social_twitter?: string
  social_instagram?: string
  social_github?: string
  social_youtube?: string
  social_custom_label?: string
  social_custom_url?: string

  // About page
  about_name?: string
  about_bio?: string
  about_avatar_url?: string

  // Location
  currently_in?: string

  // Tagline
  tagline?: string

  // Empty state
  no_posts_message?: string

  // SEO & sharing
  site_description?: string
  og_image_url?: string

  // Footer
  footer_text?: string
}
