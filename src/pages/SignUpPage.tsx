import { useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import { getSettings, saveSettings } from '../lib/storage'

type Plan = 'starter' | 'creator' | 'studio'

const plans: { id: Plan; label: string; price: number; annual: number; desc: string; features: string[] }[] = [
  {
    id: 'starter',
    label: 'Starter',
    price: 19,
    annual: 16,
    desc: '1 publication · 500 subscribers · 5 GB',
    features: ['1 publication', 'Up to 500 subscribers', '5 GB media storage', 'Custom domain', 'Full block editor', 'Email notifications'],
  },
  {
    id: 'creator',
    label: 'Creator',
    price: 39,
    annual: 33,
    desc: '1 publication · 5,000 subscribers · 25 GB · White-label',
    features: ['1 publication', 'Up to 5,000 subscribers', '25 GB media storage', 'Custom domain', 'White-label', 'Full block editor', 'Email notifications', 'Priority support'],
  },
  {
    id: 'studio',
    label: 'Studio',
    price: 79,
    annual: 66,
    desc: '3 publications · Unlimited subscribers · 100 GB',
    features: ['3 publications', 'Unlimited subscribers', '100 GB media storage', 'Custom domains', 'White-label', 'Full block editor', 'Email notifications', 'Dedicated setup call', 'Early feature access'],
  },
]

function formatCard(val: string) {
  return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
}
function formatExpiry(val: string) {
  const digits = val.replace(/\D/g, '').slice(0, 4)
  if (digits.length >= 3) return digits.slice(0, 2) + ' / ' + digits.slice(2)
  return digits
}

function StepIndicator({ step }: { step: number }) {
  const labels = ["Your details", "Payment", "You're in"]
  return (
    <div className="mb-10 flex items-center gap-0">
      {labels.map((label, i) => {
        const n = i + 1
        const active = n === step
        const done = n < step
        return (
          <div key={label} className="flex items-center">
            <div className="flex items-center gap-2">
              <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold transition-colors ${
                done ? 'bg-brand-primary text-background' :
                active ? 'border-2 border-brand-primary text-brand-primary' :
                'border border-border text-muted'
              }`}>
                {done ? '✓' : n}
              </div>
              <span className={`text-sm ${active ? 'font-medium text-foreground' : 'text-muted'}`}>{label}</span>
            </div>
            {i < labels.length - 1 && (
              <div className={`mx-3 h-px w-8 shrink-0 ${n < step ? 'bg-brand-primary' : 'bg-border'}`} />
            )}
          </div>
        )
      })}
    </div>
  )
}

export default function SignUpPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const initialPlan = (params.get('plan') as Plan) ?? 'creator'

  const [step, setStep] = useState(1)
  const [billing, setBilling] = useState<'monthly' | 'annual'>('monthly')
  const [plan, setPlan] = useState<Plan>(initialPlan)
  const [publicationName, setPublicationName] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')

  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCvc, setCardCvc] = useState('')
  const [cardName, setCardName] = useState('')

  const [loading, setLoading] = useState(false)

  const selectedPlan = plans.find((p) => p.id === plan)!
  const price = billing === 'annual' ? selectedPlan.annual : selectedPlan.price
  const setupFee = selectedPlan.id !== 'studio' ? 199 : 0

  function handleStep1(e: React.FormEvent) {
    e.preventDefault()
    setStep(2)
    window.scrollTo(0, 0)
  }

  function handleStep2(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      setStep(3)
      window.scrollTo(0, 0)
    }, 1400)
  }

  if (step === 3) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <header className="border-b border-border px-6 py-4">
          <Link to="/" className="text-xl font-semibold tracking-tight text-foreground hover:text-brand-primary transition-colors">
            Wanderblog
          </Link>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 py-16">
          <div className="w-full max-w-lg text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-brand-primary/15 text-2xl text-brand-primary font-semibold">
              ✓
            </div>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground">
              {publicationName || 'Your publication'} is live.
            </h1>
            <p className="mt-3 text-base leading-7 text-muted">
              Welcome, {name || 'there'}. Your account is ready and your admin is waiting.
              We've sent everything to <span className="text-foreground font-medium">{email || 'your email'}</span>.
            </p>
            <div className="mx-auto mt-8 max-w-sm rounded-2xl border border-border bg-card px-6 py-5 text-left">
              <p className="text-xs uppercase tracking-[0.18em] text-muted mb-3">Your plan</p>
              <div className="flex items-center justify-between mb-4">
                <span className="font-semibold text-foreground capitalize">{plan}</span>
                <span className="text-sm text-muted">${price}/mo · {billing}</span>
              </div>
              <ul className="space-y-1">
                {selectedPlan.features.slice(0, 5).map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-muted">
                    <span className="text-brand-primary text-xs">✓</span> {f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                onClick={() => {
                  const current = getSettings()
                  saveSettings({ ...current, blog_title: publicationName || current.blog_title, about_name: name || current.about_name })
                  sessionStorage.setItem('admin_authenticated', 'true')
                  navigate('/admin')
                }}
                className="rounded-full bg-brand-primary px-8 py-3 text-sm font-medium text-background transition-opacity hover:opacity-90"
              >
                Enter your publication →
              </button>
              <Link to="/site" className="rounded-full border border-border px-8 py-3 text-sm font-medium text-foreground transition-colors hover:bg-elevated">
                See the reader view first
              </Link>
            </div>
            <p className="mt-6 text-xs text-muted">Your first billing date is 30 days from today. Cancel any time.</p>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <Link to="/" className="text-xl font-semibold tracking-tight text-foreground hover:text-brand-primary transition-colors">
            Wanderblog
          </Link>
          <span className="text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-foreground underline-offset-2 hover:underline">Sign in</Link>
          </span>
        </div>
      </header>

      <main className="flex flex-1 justify-center px-4 py-10">
        <div className="w-full max-w-2xl">
          <StepIndicator step={step} />

          {step === 1 && (
            <>
              <div className="mb-8">
                <h1 className="text-3xl font-semibold tracking-tight text-foreground">Start your publication</h1>
                <p className="mt-2 text-base text-muted">Pick a plan, fill in a few details, then we collect payment.</p>
              </div>
              <form onSubmit={handleStep1} className="space-y-6">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setBilling('monthly')} className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${billing === 'monthly' ? 'bg-elevated text-foreground' : 'text-muted hover:text-foreground'}`}>Monthly</button>
                  <button type="button" onClick={() => setBilling('annual')} className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${billing === 'annual' ? 'bg-elevated text-foreground' : 'text-muted hover:text-foreground'}`}>
                    Annual
                    <span className="rounded-full bg-brand-primary/20 px-2 py-0.5 text-xs text-brand-primary">Save ~15%</span>
                  </button>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Plan</label>
                  <div className="grid gap-2">
                    {plans.map((p) => (
                      <button key={p.id} type="button" onClick={() => setPlan(p.id)} className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-colors ${plan === p.id ? 'border-brand-primary bg-brand-primary/8 text-foreground' : 'border-border bg-card text-foreground hover:bg-elevated'}`}>
                        <div>
                          <span className="text-sm font-medium">{p.label}</span>
                          <span className="ml-2 text-xs text-muted">{p.desc}</span>
                        </div>
                        <div className="shrink-0 text-sm font-semibold text-foreground">${billing === 'annual' ? p.annual : p.price}<span className="text-xs font-normal text-muted">/mo</span></div>
                      </button>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-muted">All plans include a $199 one-time setup fee (waived for Studio). 14-day money-back guarantee.</p>
                </div>
                <div>
                  <label htmlFor="pub-name" className="mb-1.5 block text-sm font-medium text-foreground">Publication name</label>
                  <input id="pub-name" type="text" required value={publicationName} onChange={(e) => setPublicationName(e.target.value)} placeholder="e.g. Roads Less Travelled" className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-brand-primary focus:outline-none" />
                  <p className="mt-1.5 text-xs text-muted">This becomes your site's title. You can change it later.</p>
                </div>
                <div>
                  <label htmlFor="your-name" className="mb-1.5 block text-sm font-medium text-foreground">Your name</label>
                  <input id="your-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alex Chen" className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-brand-primary focus:outline-none" />
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-foreground">Email address</label>
                  <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-brand-primary focus:outline-none" />
                  <p className="mt-1.5 text-xs text-muted">We'll send your login details here. No marketing without permission.</p>
                </div>
                <button type="submit" className="w-full rounded-full bg-brand-primary py-3 text-sm font-medium text-background transition-opacity hover:opacity-90">Continue to payment →</button>
              </form>
              <p className="mt-6 text-center text-xs text-muted">By continuing you agree to our <Link to="/about" className="underline underline-offset-2 hover:text-foreground">terms</Link>. We never sell your data.</p>
            </>
          )}

          {step === 2 && (
            <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
              <div>
                <div className="mb-8">
                  <h1 className="text-3xl font-semibold tracking-tight text-foreground">Payment</h1>
                  <p className="mt-2 text-base text-muted">Your publication goes live immediately after payment.</p>
                </div>
                <form onSubmit={handleStep2} className="space-y-5">
                  <div>
                    <label htmlFor="card-number" className="mb-1.5 block text-sm font-medium text-foreground">Card number</label>
                    <div className="relative">
                      <input id="card-number" type="text" inputMode="numeric" value={cardNumber} onChange={(e) => setCardNumber(formatCard(e.target.value))} placeholder="1234 5678 9012 3456" className="w-full rounded-xl border border-border bg-card px-4 py-3 pr-16 text-sm text-foreground placeholder:text-muted focus:border-brand-primary focus:outline-none" />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 flex gap-1">
                        <div className="h-4 w-7 rounded-sm bg-[#1a1f71] opacity-60" />
                        <div className="h-4 w-7 rounded-sm bg-[#eb001b] opacity-50" />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="card-expiry" className="mb-1.5 block text-sm font-medium text-foreground">Expiry date</label>
                      <input id="card-expiry" type="text" inputMode="numeric" value={cardExpiry} onChange={(e) => setCardExpiry(formatExpiry(e.target.value))} placeholder="MM / YY" className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-brand-primary focus:outline-none" />
                    </div>
                    <div>
                      <label htmlFor="card-cvc" className="mb-1.5 block text-sm font-medium text-foreground">CVC</label>
                      <input id="card-cvc" type="text" inputMode="numeric" value={cardCvc} onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="123" className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-brand-primary focus:outline-none" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="card-name" className="mb-1.5 block text-sm font-medium text-foreground">Name on card</label>
                    <input id="card-name" type="text" value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Alex Chen" className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-brand-primary focus:outline-none" />
                  </div>
                  <button type="submit" disabled={loading} className="w-full rounded-full bg-brand-primary py-3.5 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60">
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" /></svg>
                        Setting up your publication…
                      </span>
                    ) : (
                      `Pay $${price + setupFee} and activate`
                    )}
                  </button>
                  <button type="button" onClick={() => setStep(1)} className="w-full text-center text-sm text-muted hover:text-foreground transition-colors">← Back to details</button>
                </form>
                <div className="mt-6 flex items-center justify-center gap-4 text-xs text-muted">
                  <span className="flex items-center gap-1">
                    <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0110 0v4" /></svg>
                    SSL encrypted
                  </span>
                  <span>·</span>
                  <span>14-day money-back guarantee</span>
                  <span>·</span>
                  <span>Cancel any time</span>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card px-5 py-6 h-fit lg:sticky lg:top-6">
                <p className="text-xs uppercase tracking-[0.18em] text-muted mb-4">Order summary</p>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted capitalize">{plan} · {billing}</span>
                    <span className="text-foreground font-medium">${price}/mo</span>
                  </div>
                  {setupFee > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted">One-time setup fee</span>
                      <span className="text-foreground font-medium">${setupFee}</span>
                    </div>
                  )}
                  <div className="border-t border-border pt-3 flex justify-between font-semibold text-foreground">
                    <span>Due today</span>
                    <span>${price + setupFee}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted">
                    <span>Then monthly</span>
                    <span>${price}/mo</span>
                  </div>
                </div>
                <div className="mt-5 border-t border-border pt-4">
                  <p className="text-xs font-medium text-foreground mb-2">{publicationName || 'Your publication'}</p>
                  <ul className="space-y-1">
                    {selectedPlan.features.slice(0, 5).map((f) => (
                      <li key={f} className="flex items-center gap-2 text-xs text-muted">
                        <span className="text-brand-primary">✓</span> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
