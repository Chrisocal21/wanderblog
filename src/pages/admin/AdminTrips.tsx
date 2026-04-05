import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteTrip, generateSlug, getPosts, getTrips, saveTrip, uniqueTripSlug } from '../../lib/storage'

function tsToDateInput(ts: number | undefined): string {
  if (!ts) return ''
  return new Date(ts).toISOString().slice(0, 10)
}

function dateInputToTs(val: string): number | undefined {
  if (!val) return undefined
  return new Date(val).getTime()
}

export default function AdminTrips() {
  const [trips, setTrips] = useState(() => getTrips())
  const [posts] = useState(() => getPosts())
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [coverImageUrl, setCoverImageUrl] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const sortedTrips = useMemo(() => {
    const sorted = [...trips].sort((a, b) => b.createdAt - a.createdAt)
    const q = searchQuery.trim().toLowerCase()
    return q ? sorted.filter(t => t.name.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q)) : sorted
  }, [trips, searchQuery])

  const resetForm = () => {
    setName('')
    setDescription('')
    setCoverImageUrl('')
    setStartDate('')
    setEndDate('')
    setEditingId(null)
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) return

    const trip = {
      id: editingId || crypto.randomUUID(),
      name: trimmedName,
      slug: uniqueTripSlug(generateSlug(trimmedName), editingId || undefined),
      description: description.trim() || undefined,
      coverImageUrl: coverImageUrl.trim() || undefined,
      startDate: dateInputToTs(startDate),
      endDate: dateInputToTs(endDate),
      createdAt: editingId ? trips.find((currentTrip) => currentTrip.id === editingId)?.createdAt || Date.now() : Date.now(),
    }

    saveTrip(trip)
    setTrips(getTrips())
    resetForm()
  }

  const handleEdit = (tripId: string) => {
    const trip = trips.find((currentTrip) => currentTrip.id === tripId)
    if (!trip) return

    setEditingId(trip.id)
    setName(trip.name)
    setDescription(trip.description || '')
    setCoverImageUrl(trip.coverImageUrl || '')
    setStartDate(tsToDateInput(trip.startDate))
    setEndDate(tsToDateInput(trip.endDate))
  }

  const handleDelete = (tripId: string) => {
    if (!window.confirm('Delete this trip tag? Existing posts will keep their current text tag.')) {
      return
    }

    deleteTrip(tripId)
    setTrips(getTrips())
    if (editingId === tripId) {
      resetForm()
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold text-foreground">Trips</h2>
        <p className="mt-1 text-sm text-muted">Create and manage reusable journeys with a cover and editorial description.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-5">
          <h3 className="text-lg font-semibold text-foreground">{editingId ? 'Edit Trip' : 'New Trip'}</h3>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Trip Name</label>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Japan 2026"
                className="w-full rounded-lg border border-border bg-elevated px-4 py-3 text-foreground outline-none transition-colors focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Trip Description</label>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="What defines this trip?"
                className="min-h-[110px] w-full rounded-lg border border-border bg-elevated px-4 py-3 text-foreground outline-none transition-colors focus:border-brand-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-foreground">Trip Cover Image</label>
              <input
                type="url"
                value={coverImageUrl}
                onChange={(event) => setCoverImageUrl(event.target.value)}
                placeholder="https://..."
                className="w-full rounded-lg border border-border bg-elevated px-4 py-3 text-foreground outline-none transition-colors focus:border-brand-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Start date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-lg border border-border bg-elevated px-4 py-3 text-foreground outline-none transition-colors focus:border-brand-primary [color-scheme:dark]"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">End date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-lg border border-border bg-elevated px-4 py-3 text-foreground outline-none transition-colors focus:border-brand-primary [color-scheme:dark]"
                />
              </div>
            </div>

            <div className="text-sm text-muted">
              Slug preview: <span className="text-foreground">{name.trim() ? generateSlug(name) : 'trip-slug'}</span>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="rounded-full bg-brand-primary px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                {editingId ? 'Save Changes' : 'Add Trip'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-full border border-border px-4 py-2 text-sm text-foreground transition-colors hover:bg-elevated"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>

        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="border-b border-border px-4 py-3">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search trips"
              className="w-full rounded-lg border border-border bg-elevated px-4 py-2.5 text-sm text-foreground outline-none transition-colors focus:border-brand-primary"
            />
          </div>
          <div className="grid grid-cols-[56px_minmax(0,1.5fr)_80px_160px] gap-4 border-b border-border px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
            <div />
            <div>Trip</div>
            <div>Posts</div>
            <div>Actions</div>
          </div>

          {sortedTrips.length === 0 ? (
            <div className="px-4 py-8 text-center text-sm text-muted">{searchQuery ? 'No trips match this search.' : 'No trips yet. Add one from the panel on the left.'}</div>
          ) : (
            sortedTrips.map((trip) => {
              const usageCount = posts.filter((post) => (post.tripTag || '').toLowerCase() === trip.name.toLowerCase()).length
              const thumb = trip.coverImageUrl?.split('#')[0] || null

              return (
                <div key={trip.id} className="grid grid-cols-[56px_minmax(0,1.5fr)_80px_160px] gap-4 border-b border-border/70 px-4 py-4 last:border-b-0 items-center">
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-elevated">
                    {thumb
                      ? <img src={thumb} alt="" className="h-full w-full object-cover" />
                      : <div className="h-full w-full" />}
                  </div>
                  <div>
                    <div className="font-medium text-foreground">{trip.name}</div>
                    <div className="mt-1 text-xs text-muted">/{trip.slug}</div>
                    {trip.description && <div className="mt-1 text-xs leading-5 text-muted line-clamp-2">{trip.description}</div>}
                  </div>
                  <Link
                    to={`/admin?q=${encodeURIComponent(trip.name)}`}
                    className="text-sm text-brand-primary underline-offset-2 hover:underline"
                    title={`View posts tagged "${trip.name}"`}
                  >
                    {usageCount}
                  </Link>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(trip.id)}
                      className="rounded-lg px-3 py-2 text-sm text-brand-primary transition-colors hover:bg-brand-primary/10"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(trip.id)}
                      className="rounded-lg px-3 py-2 text-sm text-red-500 transition-colors hover:bg-red-500/10"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}