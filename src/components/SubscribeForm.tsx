import { useState } from 'react'
import { addSubscriber, getSubscriberConfirmationUrl, getSubscriberByEmail, getSubscriberUnsubscribeUrl } from '../lib/storage'

interface SubscribeFormProps {
  layout?: 'row' | 'stacked'
}

type FeedbackState = {
  tone: 'success' | 'info'
  message: string
  confirmUrl?: string
}

export default function SubscribeForm({ layout = 'row' }: SubscribeFormProps) {
  const [email, setEmail] = useState('')
  const [feedback, setFeedback] = useState<FeedbackState | null>(null)
  const [mode, setMode] = useState<'subscribe' | 'unsubscribe'>('subscribe')
  const [unsubEmail, setUnsubEmail] = useState('')
  const [unsubFeedback, setUnsubFeedback] = useState<string | null>(null)

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!email.trim()) return

    const result = addSubscriber(email)
    setEmail('')

    if (result.status === 'confirmed') {
      setFeedback({
        tone: 'info',
        message: 'This email is already subscribed.',
      })
      return
    }

    setFeedback({
      tone: 'success',
      message: result.status === 'pending'
        ? 'Finish confirming your subscription to keep getting new stories.'
        : 'Confirm your email to start getting new stories.',
      confirmUrl: getSubscriberConfirmationUrl(result.subscriber.confirmationToken),
    })
  }

  const handleUnsubscribe = (event: React.FormEvent) => {
    event.preventDefault()
    if (!unsubEmail.trim()) return
    const sub = getSubscriberByEmail(unsubEmail)
    if (!sub) {
      setUnsubFeedback("We couldn't find that email address in our subscriber list.")
      return
    }
    const url = getSubscriberUnsubscribeUrl(sub.confirmationToken)
    window.location.href = url
  }

  const isRowLayout = layout === 'row'

  if (mode === 'unsubscribe') {
    return (
      <div className="space-y-3">
        <form onSubmit={handleUnsubscribe} className={isRowLayout ? 'flex gap-3 max-w-md mx-auto' : 'mx-auto flex max-w-md flex-col gap-3 sm:flex-row'}>
          <input
            type="email"
            value={unsubEmail}
            onChange={(e) => setUnsubEmail(e.target.value)}
            placeholder="your@email.com"
            required
            className="flex-1 rounded-full border border-border bg-card px-4 py-3 text-foreground outline-none transition-colors focus:border-brand-primary"
          />
          <button
            type="submit"
            className="rounded-full border border-red-500/30 px-6 py-3 font-medium text-red-400 transition-colors hover:bg-red-500/10 whitespace-nowrap"
          >
            Unsubscribe
          </button>
        </form>
        {unsubFeedback && (
          <p className="mx-auto max-w-md text-center text-sm text-muted">{unsubFeedback}</p>
        )}
        <p className="text-center text-xs text-muted">
          <button type="button" onClick={() => { setMode('subscribe'); setUnsubFeedback(null) }} className="underline underline-offset-2 hover:text-foreground">
            Back to subscribe
          </button>
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <form onSubmit={handleSubmit} className={isRowLayout ? 'flex gap-3 max-w-md mx-auto' : 'mx-auto flex max-w-md flex-col gap-3 sm:flex-row'}>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="your@email.com"
          required
          className="flex-1 rounded-full border border-border bg-card px-4 py-3 text-foreground outline-none transition-colors focus:border-brand-primary"
        />
        <button
          type="submit"
          className="rounded-full bg-brand-primary px-6 py-3 font-medium text-background transition-opacity hover:opacity-90 whitespace-nowrap"
        >
          Subscribe
        </button>
      </form>

      {feedback && (
        <div className={`mx-auto max-w-md rounded-2xl border px-4 py-3 text-sm ${feedback.tone === 'success' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100' : 'border-white/10 bg-white/5 text-muted'}`}>
          <p>{feedback.message}</p>
          {feedback.confirmUrl && (
            <p className="mt-2">
              <a href={feedback.confirmUrl} className="font-medium text-foreground underline underline-offset-4 hover:opacity-80">
                Confirm subscription
              </a>
            </p>
          )}
        </div>
      )}

      <p className="text-center text-xs text-muted">
        Already subscribed?{' '}
        <button type="button" onClick={() => setMode('unsubscribe')} className="underline underline-offset-2 hover:text-foreground">
          Unsubscribe
        </button>
      </p>
    </div>
  )
}