import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Lock, Check, ShieldCheck } from 'lucide-react'
import { loadStripe } from '@stripe/stripe-js'
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'
import { upgradePlan, type PlanId } from '../utils/store'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ?? '')

const plans = [
  {
    id: 'full' as PlanId,
    name: 'Пълен анализ',
    price: '4.99',
    priceNum: 499,        // EUR cents
    currency: 'EUR',
    period: 'еднократно',
    features: [
      'Детайлен breakdown — най-силни и слаби черти',
      'Прилика с известни личности + общи черти',
      'Spotify Wrapped карта за Instagram Stories',
      'QR код → линк при споделяне',
    ],
    highlight: true,
  },
  {
    id: 'pro' as PlanId,
    name: 'Pro план',
    price: '12.99',
    priceNum: 1299,       // EUR cents
    currency: 'EUR',
    period: '/ месец',
    features: [
      'Всичко от Пълен анализ',
      'Персонален план с конкретни стъпки',
      'Проследяване на развитието',
      'Качвай снимки по всяко време',
      'Сравнение с течение на времето',
    ],
    highlight: false,
  },
]

// ── Checkout form (inside <Elements>) ────────────────────────────────────
function CheckoutForm({ planId, displayPrice }: { planId: PlanId; displayPrice: string }) {
  const stripe   = useStripe()
  const elements = useElements()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg,   setErrorMsg]   = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setSubmitting(true)
    setErrorMsg('')

    const { error: submitError } = await elements.submit()
    if (submitError) {
      setErrorMsg(submitError.message ?? 'Грешка при плащане.')
      setSubmitting(false)
      return
    }

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/analysis?payment=success&plan=${planId}`,
      },
      redirect: 'if_required',
    })

    if (error) {
      setErrorMsg(error.message ?? 'Плащането не беше успешно. Опитай отново.')
      setSubmitting(false)
      return
    }

    // Payment succeeded without redirect — mark user immediately
    upgradePlan(planId)
    navigate('/analysis?payment=success')
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <PaymentElement options={{ layout: 'tabs' }} />

      {errorMsg && (
        <div role="alert" style={{
          padding: '12px 16px', borderRadius: 10,
          background: 'oklch(0.50 0.22 30 / 0.07)',
          border: '1px solid oklch(0.50 0.22 30 / 0.25)',
          fontSize: 14, color: 'oklch(0.40 0.22 30)',
        }}>
          {errorMsg}
        </div>
      )}

      <button
        type="submit"
        className="btn btn--primary"
        disabled={submitting || !stripe}
        style={{ width: '100%' }}
        aria-busy={submitting}
      >
        <Lock size={14} />
        {submitting ? 'Обработване…' : `Плати ${displayPrice} EUR сигурно`}
      </button>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
        {['SSL / TLS 1.3', 'PCI DSS Level 1', 'Powered by Stripe'].map(badge => (
          <div key={badge} style={{
            display: 'flex', alignItems: 'center', gap: 5,
            fontSize: 11, color: 'var(--ink-4)', fontFamily: 'var(--mono)',
          }}>
            <Lock size={9} />{badge}
          </div>
        ))}
      </div>
    </form>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────
export default function PaymentPage() {
  const [searchParams] = useSearchParams()
  const navigate       = useNavigate()

  // Pre-select plan from URL param (?plan=full or ?plan=pro)
  const urlPlan = searchParams.get('plan') as PlanId | null
  const defaultPlan = plans.find(p => p.id === urlPlan) ? urlPlan! : 'full'
  const [selectedId, setSelectedId] = useState<PlanId>(defaultPlan)

  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [loading,      setLoading]      = useState(false)
  const [initError,    setInitError]    = useState('')

  // Handle redirect-based payment success (Stripe sends back here)
  useEffect(() => {
    const paymentIntent = searchParams.get('payment_intent')
    const planFromUrl   = searchParams.get('plan') as PlanId | null
    if (paymentIntent && planFromUrl && (planFromUrl === 'full' || planFromUrl === 'pro')) {
      upgradePlan(planFromUrl)
      navigate('/analysis?payment=success', { replace: true })
    }
  }, [searchParams, navigate])

  const selected = plans.find(p => p.id === selectedId)!

  const initPayment = useCallback(async (planId: PlanId) => {
    setLoading(true)
    setInitError('')
    setClientSecret(null)

    const idempotencyKey = `${planId}-${crypto.randomUUID()}`
    try {
      const res = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, idempotencyKey }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Server error')
      setClientSecret(data.clientSecret)
    } catch {
      setInitError('Неуспешно зареждане на формата. Провери връзката и опитай отново.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { initPayment(selectedId) }, [selectedId, initPayment])

  const appearance = {
    theme: 'stripe' as const,
    variables: {
      colorPrimary: 'oklch(0.48 0.26 295)',
      borderRadius: '10px',
      fontFamily: 'Geist, Inter, sans-serif',
    },
  }

  return (
    <div className="aura-page" style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>

      {/* ── Left: Plan selection ──────────────────────────── */}
      <div style={{ padding: '60px 56px', borderRight: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 40 }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <div className="wordmark">AURA<span className="reg">®</span></div>
        </Link>

        <div>
          <div className="eyebrow" style={{ marginBottom: 20 }}><span className="dot" />Избери план</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {plans.map(plan => (
              <button
                key={plan.id}
                onClick={() => setSelectedId(plan.id)}
                style={{
                  textAlign: 'left', padding: '20px 22px', borderRadius: 16, cursor: 'pointer',
                  border: `1px solid ${selectedId === plan.id
                    ? plan.highlight ? 'oklch(0.48 0.26 295 / 0.5)' : 'var(--line-2)'
                    : 'var(--line)'}`,
                  background: selectedId === plan.id ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.40)',
                  transition: 'all .2s',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontSize: 13, fontFamily: 'var(--mono)', letterSpacing: '0.1em', color: 'var(--ink-3)', textTransform: 'uppercase' }}>
                      {plan.name}
                    </div>
                    {plan.highlight && (
                      <span className="chip" style={{ marginTop: 6, background: 'oklch(0.48 0.26 295 / 0.10)', borderColor: 'oklch(0.48 0.26 295 / 0.35)', color: 'oklch(0.48 0.26 295)' }}>
                        ★ POPULAR
                      </span>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="serif" style={{ fontSize: 28 }}>{plan.price}</span>
                    <span style={{ fontSize: 12, color: 'var(--ink-3)', marginLeft: 4 }}>{plan.currency}</span>
                    <div style={{ fontSize: 11, color: 'var(--ink-4)', fontFamily: 'var(--mono)', marginTop: 2 }}>{plan.period}</div>
                  </div>
                </div>
                <ul style={{ padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {plan.features.map(f => (
                    <li key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--ink-2)' }}>
                      <Check size={12} style={{ color: 'oklch(0.48 0.26 295)', flexShrink: 0 }} />{f}
                    </li>
                  ))}
                </ul>
              </button>
            ))}
          </div>

          <div style={{ marginTop: 20, padding: '16px 20px', borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="mono" style={{ fontSize: 12, color: 'var(--ink-3)', letterSpacing: '0.1em' }}>ОБЩО ДНЕС</span>
            <span className="serif" style={{ fontSize: 24 }}>{selected.price} {selected.currency}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--ink-4)' }}>
          <Lock size={11} />TLS 1.3 · PCI DSS · Stripe
        </div>
      </div>

      {/* ── Right: Stripe Elements form ──────────────────── */}
      <div style={{ padding: '60px 56px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--ink-3)', textDecoration: 'none', marginBottom: 48 }}>
          ← Назад
        </Link>

        <h1 className="serif" style={{ fontSize: 40, lineHeight: 1, marginBottom: 8 }}>Данни за плащане</h1>
        <p style={{ fontSize: 14, color: 'var(--ink-3)', marginBottom: 28 }}>
          Сигурно плащане чрез Stripe. Анулиране по всяко време.
        </p>

        <div style={{
          padding: '14px 18px', borderRadius: 12, marginBottom: 28,
          background: 'oklch(0.40 0.18 145 / 0.06)',
          border: '1px solid oklch(0.40 0.18 145 / 0.20)',
          display: 'flex', gap: 12, alignItems: 'flex-start',
        }}>
          <ShieldCheck size={16} color="oklch(0.40 0.18 145)" style={{ flexShrink: 0, marginTop: 2 }} />
          <p style={{ fontSize: 12, color: 'var(--ink-3)', lineHeight: 1.6 }}>
            Данните на картата <strong>никога не преминават през нашите сървъри</strong> — обработват се директно от Stripe (PCI DSS Level 1).
          </p>
        </div>

        {initError && (
          <div role="alert" style={{
            padding: '12px 16px', borderRadius: 10, marginBottom: 16,
            background: 'oklch(0.50 0.22 30 / 0.07)',
            border: '1px solid oklch(0.50 0.22 30 / 0.25)',
            fontSize: 14, color: 'oklch(0.40 0.22 30)',
          }}>
            {initError}
            <button
              onClick={() => initPayment(selectedId)}
              style={{ marginLeft: 12, background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'oklch(0.40 0.22 30)', textDecoration: 'underline' }}
            >
              Опитай отново
            </button>
          </div>
        )}

        {loading && (
          <div style={{ fontSize: 14, color: 'var(--ink-3)', padding: '20px 0' }}>
            Зарежда форма за плащане…
          </div>
        )}

        {clientSecret && (
          <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
            <CheckoutForm planId={selectedId} displayPrice={selected.price} />
          </Elements>
        )}
      </div>
    </div>
  )
}
