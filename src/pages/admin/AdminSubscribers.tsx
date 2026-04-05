import { useMemo, useState } from 'react'
import { getSubscribers, formatDate, deleteSubscriber } from '../../lib/storage'

function downloadCsv(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export default function AdminSubscribers() {
  const [query, setQuery] = useState('')
  const [subscribers, setSubscribers] = useState(() => getSubscribers())

  const handleDelete = (id: string, email: string) => {
    if (!confirm(`Permanently delete ${email}? This cannot be undone.`)) return
    deleteSubscriber(id)
    setSubscribers(getSubscribers())
  }

  const filteredSubscribers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    if (!normalizedQuery) return subscribers

    return subscribers.filter((subscriber) => (
      subscriber.email.includes(normalizedQuery)
        || (subscriber.confirmed ? 'confirmed' : subscriber.unsubscribedAt ? 'unsubscribed' : 'pending').includes(normalizedQuery)
    ))
  }, [query, subscribers])

  const confirmedCount = subscribers.filter((subscriber) => subscriber.confirmed).length
  const pendingCount = subscribers.filter((subscriber) => !subscriber.confirmed && !subscriber.unsubscribedAt).length
  const unsubscribedCount = subscribers.filter((subscriber) => !!subscriber.unsubscribedAt).length

  const handleExport = () => {
    const rows = [
      ['email', 'status', 'subscribed_at', 'confirmed_at', 'unsubscribed_at'].join(','),
      ...subscribers.map((subscriber) => ([
        subscriber.email,
        subscriber.confirmed ? 'confirmed' : subscriber.unsubscribedAt ? 'unsubscribed' : 'pending',
        new Date(subscriber.subscribedAt).toISOString(),
        subscriber.confirmedAt ? new Date(subscriber.confirmedAt).toISOString() : '',
        subscriber.unsubscribedAt ? new Date(subscriber.unsubscribedAt).toISOString() : '',
      ].map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))),
    ]

    downloadCsv('wanderblog-subscribers.csv', rows.join('\n'))
  }

  return (
    <div className="space-y-6">
      {/* Email not configured notice */}
      <div className="flex gap-4 rounded-2xl border border-amber-500/25 bg-amber-500/5 px-5 py-4">
        <svg className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" /></svg>
        <div>
          <p className="text-sm font-medium text-amber-300">Confirmation emails aren't sending yet</p>
          <p className="mt-1 text-xs text-amber-300/70 leading-relaxed">
            Wanderblog doesn't have an email integration wired up yet. Subscribers who sign up will be saved here, but they won't receive a confirmation email and can't verify their address. Email sending (via Resend or similar) is on the roadmap — for now, treat the list as a collected waitlist.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-foreground">Subscribers</h2>
          <p className="mt-1 text-sm text-muted">Track confirmed readers and export the list any time.</p>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="rounded-full bg-brand-primary px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
        >
          Export CSV
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="text-sm text-muted">Confirmed</div>
          <div className="mt-2 text-2xl font-semibold text-foreground">{confirmedCount}</div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="text-sm text-muted">Pending</div>
          <div className="mt-2 text-2xl font-semibold text-foreground">{pendingCount}</div>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="text-sm text-muted">Unsubscribed</div>
          <div className="mt-2 text-2xl font-semibold text-foreground">{unsubscribedCount}</div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-4">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by email or status"
          className="w-full rounded-lg border border-border bg-elevated px-4 py-3 text-foreground outline-none transition-colors focus:border-brand-primary"
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        {subscribers.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
            <svg className="h-10 w-10 text-muted/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 9v.906a2.25 2.25 0 0 1-1.183 1.981l-6.478 3.488M2.25 9v.906a2.25 2.25 0 0 0 1.183 1.981l6.478 3.488m8.839 2.51-4.66-2.51m0 0-1.023-.55a2.25 2.25 0 0 0-2.134 0l-1.022.55m0 0-4.661 2.51m16.5 1.615a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V8.844a2.25 2.25 0 0 1 1.183-1.981l7.5-4.039a2.25 2.25 0 0 1 2.134 0l7.5 4.039a2.25 2.25 0 0 1 1.183 1.98V19.5Z" /></svg>
            <p className="font-medium text-foreground">No subscribers yet</p>
            <p className="text-sm text-muted">When readers sign up on your site, they'll appear here.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-[minmax(0,1.6fr)_140px_150px_40px] gap-4 border-b border-border px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted">
              <div>Email</div>
              <div>Status</div>
              <div>Joined</div>
              <div />
            </div>

            {filteredSubscribers.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-muted">No subscribers match this search.</div>
            ) : (
              filteredSubscribers.map((subscriber) => (
                <div key={subscriber.id} className="grid grid-cols-[minmax(0,1.6fr)_140px_150px_40px] gap-4 border-b border-border/70 px-4 py-4 last:border-b-0 items-center">
                  <div>
                    <div className="font-medium text-foreground">{subscriber.email}</div>
                    <div className="mt-1 text-xs text-muted">
                      {subscriber.confirmedAt && `Confirmed ${formatDate(subscriber.confirmedAt)}`}
                      {!subscriber.confirmedAt && !subscriber.unsubscribedAt && 'Awaiting confirmation'}
                      {subscriber.unsubscribedAt && `Unsubscribed ${formatDate(subscriber.unsubscribedAt)}`}
                    </div>
                  </div>
                  <div>
                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${subscriber.confirmed ? 'bg-green-500/15 text-green-400' : subscriber.unsubscribedAt ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-300'}`}>
                      {subscriber.confirmed ? 'Confirmed' : subscriber.unsubscribedAt ? 'Unsubscribed' : 'Pending'}
                    </span>
                  </div>
                  <div className="text-sm text-muted">{formatDate(subscriber.subscribedAt)}</div>
                  <div>
                    <button
                      type="button"
                      onClick={() => handleDelete(subscriber.id, subscriber.email)}
                      title="Delete subscriber"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-red-500/10 hover:text-red-400"
                    >
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  )
}