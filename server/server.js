'use strict'
require('dotenv').config()
const express = require('express')
const cors    = require('cors')
const Stripe  = require('stripe')

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
})

const app = express()

// ── Webhook (must come before express.json() — needs raw body) ───────────
app.post('/api/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  const sig = req.headers['stripe-signature']

  let event
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    )
  } catch {
    // Never expose the reason — prevents probing the webhook endpoint
    return res.status(400).json({ error: 'Webhook validation failed' })
  }

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const pi = event.data.object
      const planId = pi.metadata?.planId
      // TODO: mark user subscription active in your database
      // Audit log — no PII, only transaction metadata (Gemini #20)
      console.log('[audit] payment_intent.succeeded', { id: pi.id, planId, amount: pi.amount, currency: pi.currency })
      break
    }
    case 'payment_intent.payment_failed': {
      const pi = event.data.object
      console.log('[audit] payment_intent.payment_failed', { id: pi.id })
      break
    }
    default:
      break
  }

  res.json({ received: true })
})

// ── General middleware ────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())

// ── Plan price map (amount in euro cents) ────────────────────────────────
const PLAN_PRICES = {
  full: { amount: 499,  currency: 'eur', name: 'AURA Пълен анализ' },   // 4.99 EUR one-time
  pro:  { amount: 1299, currency: 'eur', name: 'AURA Pro план' },        // 12.99 EUR/month
}

// ── Create Payment Intent (Gemini #7, #8) ────────────────────────────────
app.post('/api/create-payment-intent', async (req, res) => {
  const { planId, idempotencyKey } = req.body ?? {}

  if (!planId || !PLAN_PRICES[planId]) {
    return res.status(400).json({ error: 'Invalid plan' })
  }
  if (!idempotencyKey || typeof idempotencyKey !== 'string') {
    return res.status(400).json({ error: 'idempotencyKey required' })
  }

  const { amount, currency, name } = PLAN_PRICES[planId]

  try {
    const paymentIntent = await stripe.paymentIntents.create(
      {
        amount,
        currency,
        automatic_payment_methods: { enabled: true },
        description: name,
        metadata: { planId },
      },
      { idempotencyKey } // Gemini #8 — prevents double charging on retry
    )

    res.json({ clientSecret: paymentIntent.client_secret })
  } catch {
    // Generic error — never expose Stripe internals (Gemini #17)
    res.status(500).json({ error: 'Payment initialization failed. Please try again.' })
  }
})

// ── Health check ──────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ ok: true }))

// ── 404 fallback — generic, no stack traces (Gemini #17) ─────────────────
app.use((_req, res) => res.status(404).json({ error: 'Not found' }))

// ── Global error handler ─────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[error]', err?.message)
  res.status(500).json({ error: 'Internal server error' })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log(`[server] listening on http://localhost:${PORT}`))
