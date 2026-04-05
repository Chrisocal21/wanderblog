import { seedMockPosts, clearAllData } from '../lib/seedData'
import { useNavigate } from 'react-router-dom'

export default function DevTools() {
  const navigate = useNavigate()

  const handleSeedData = async () => {
    await seedMockPosts()
    setTimeout(() => {
      navigate('/demo')
      window.location.reload()
    }, 500)
  }

  const handleClearData = () => {
    if (confirm('Clear all posts, trips, and subscribers? This cannot be undone.')) {
      clearAllData()
      setTimeout(() => {
        navigate('/demo')
        window.location.reload()
      }, 500)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-card rounded-xl border border-border p-8">
        <h1 className="text-2xl font-bold text-foreground mb-6">Dev Tools</h1>
        
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-2">Mock Data</h2>
            <p className="text-sm text-muted mb-4">
              Create sample blog posts to see how the site looks with content.
            </p>
            <button
              onClick={handleSeedData}
              className="w-full px-6 py-3 rounded-lg bg-brand-primary text-background font-medium hover:opacity-90 transition-opacity"
            >
              Create Mock Posts
            </button>
          </div>

          <div className="pt-4 border-t border-border">
            <h2 className="text-lg font-semibold text-foreground mb-2">Reset</h2>
            <p className="text-sm text-muted mb-4">
              Clear all data from localStorage (posts, trips, subscribers).
            </p>
            <button
              onClick={handleClearData}
              className="w-full px-6 py-3 rounded-lg bg-red-500/20 text-red-500 font-medium hover:bg-red-500/30 transition-colors"
            >
              Clear All Data
            </button>
          </div>

          <div className="pt-4 border-t border-border">
            <a
              href="/demo"
              className="block w-full px-6 py-3 rounded-lg border border-border text-foreground text-center font-medium hover:bg-elevated transition-colors"
            >
              ← Back to Demo
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
