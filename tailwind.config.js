/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Semantic colors (theme-aware via CSS custom properties)
        background: 'var(--background)',
        card: 'var(--card-bg)',
        elevated: 'var(--elevated)',
        foreground: 'var(--foreground)',
        muted: 'var(--foreground-muted)',
        disabled: 'var(--foreground-disabled)',
        border: 'var(--border)',
        
        // Brand colors (dynamic via CSS custom properties)
        'brand-primary': 'var(--brand-primary, #E8A87C)',
        'brand-secondary': 'var(--brand-secondary, #D4AF37)',
        'brand-tertiary': 'var(--brand-tertiary, #7BC5AE)',
      }
    }
  },
  plugins: [],
}
