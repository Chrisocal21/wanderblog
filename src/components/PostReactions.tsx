import { useEffect, useState } from 'react'

const STORAGE_COUNTS = 'wanderblog-reactions'
const STORAGE_MINE = 'wanderblog-my-reactions'

const REACTIONS = [
  { label: 'Beautiful', id: 'beautiful' },
  { label: 'Inspiring', id: 'inspiring' },
  { label: 'Been here', id: 'been-here' },
  { label: 'Want to go', id: 'want-to-go' },
  { label: 'Saved it', id: 'saved-it' },
]

function getCounts(): Record<string, Record<string, number>> {
  try { return JSON.parse(localStorage.getItem(STORAGE_COUNTS) || '{}') } catch { return {} }
}

function getMine(): Record<string, string[]> {
  try { return JSON.parse(localStorage.getItem(STORAGE_MINE) || '{}') } catch { return {} }
}

export default function PostReactions({ slug }: { slug: string }) {
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [mine, setMine] = useState<string[]>([])

  useEffect(() => {
    setCounts(getCounts()[slug] || {})
    setMine(getMine()[slug] || [])
  }, [slug])

  const toggle = (id: string) => {
    const allCounts = getCounts()
    const allMine = getMine()
    const postCounts = { ...allCounts[slug] }
    const postMine = allMine[slug] ? [...allMine[slug]] : []

    const isActive = postMine.includes(id)
    if (isActive) {
      postCounts[id] = Math.max(0, (postCounts[id] || 1) - 1)
      allMine[slug] = postMine.filter((r) => r !== id)
    } else {
      postCounts[id] = (postCounts[id] || 0) + 1
      allMine[slug] = [...postMine, id]
    }

    allCounts[slug] = postCounts
    localStorage.setItem(STORAGE_COUNTS, JSON.stringify(allCounts))
    localStorage.setItem(STORAGE_MINE, JSON.stringify(allMine))
    setCounts(postCounts)
    setMine(allMine[slug])
  }

  return (
    <div className="mt-12 border-t border-border pt-8">
      <p className="mb-4 text-xs font-semibold uppercase tracking-[0.18em] text-muted">How did this land?</p>
      <div className="flex flex-wrap gap-2">
        {REACTIONS.map(({ label, id }) => {
          const count = counts[id] || 0
          const active = mine.includes(id)
          return (
            <button
              key={id}
              onClick={() => toggle(id)}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                active
                  ? 'border-brand-primary bg-brand-primary/10 text-brand-primary'
                  : 'border-border bg-card text-foreground hover:border-brand-primary/60 hover:bg-elevated'
              }`}
            >
              {label}
              {count > 0 && (
                <span className={`text-xs ${active ? 'text-brand-primary' : 'text-muted'}`}>{count}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
