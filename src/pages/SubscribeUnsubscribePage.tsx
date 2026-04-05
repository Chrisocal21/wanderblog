import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { unsubscribeSubscriber } from '../lib/storage'

interface SubscribeUnsubscribePageProps {
  settings: {
    blog_title: string
  }
}

export default function SubscribeUnsubscribePage({ settings }: SubscribeUnsubscribePageProps) {
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState<{ success: boolean; message: string }>({
    success: false,
    message: 'Checking your unsubscribe link...',
  })

  useEffect(() => {
    const token = searchParams.get('token')
    if (!token) {
      setStatus({ success: false, message: 'This unsubscribe link is missing a token.' })
      return
    }

    const result = unsubscribeSubscriber(token)
    setStatus({ success: result.success, message: result.message })
  }, [searchParams])

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-xl rounded-[28px] border border-border bg-card p-8 text-center shadow-[0_24px_80px_rgba(0,0,0,0.18)]">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">Email Preferences</p>
        <h1 className="mt-3 text-3xl font-semibold text-foreground">{settings.blog_title}</h1>
        <p className={`mt-6 text-base ${status.success ? 'text-foreground' : 'text-muted'}`}>{status.message}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/site" className="rounded-full bg-brand-primary px-6 py-3 font-medium text-background transition-opacity hover:opacity-90">
            Return to site
          </Link>
        </div>
      </div>
    </div>
  )
}