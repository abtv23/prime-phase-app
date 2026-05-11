import { useState } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { registerUser, loginUser, requestPasswordReset } from '../utils/store'
import { useLang } from '../i18n/useLang'

type View = 'login' | 'register' | 'forgot'

export default function AuthPage() {
  const [searchParams] = useSearchParams()
  const [view, setView] = useState<View>(
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  )
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [resetSent, setResetSent] = useState(false)
  const navigate = useNavigate()
  const { tr } = useLang()
  const a = tr.auth

  const validate = () => {
    const e: Record<string, string> = {}
    if (view === 'register' && !form.name.trim()) e.name = a.errors.name
    if (!form.email.includes('@') || !form.email.includes('.')) e.email = a.errors.email
    if (view !== 'forgot' && form.password.length < 6) e.password = a.errors.password
    return e
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSubmitting(true)
    setErrors({})

    if (view === 'forgot') {
      requestPasswordReset(form.email.trim())
      setResetSent(true)
      setSubmitting(false)
      return
    }

    if (view === 'register') {
      const result = registerUser(form.name.trim(), form.email.trim(), form.password)
      if (!result.success) {
        setErrors({ email: a.errors.emailExists })
        setSubmitting(false)
        return
      }
    } else {
      const result = loginUser(form.email.trim(), form.password)
      if (!result.success) {
        // Single generic error — never reveal which field is wrong
        setErrors({ form: a.errors.invalidCredentials })
        setSubmitting(false)
        return
      }
    }

    navigate('/profile')
  }

  const switchView = (v: View) => {
    setView(v)
    setErrors({})
    setResetSent(false)
    setForm({ name: '', email: '', password: '' })
  }

  return (
    <div className="aura-page auth-page" role="main">
      {/* Left panel — decorative */}
      <div className="auth-page__left" aria-hidden="true">
        <Link to="/" style={{ textDecoration: 'none' }}>
          <div className="wordmark auth-page__left-logo">AURA<span className="reg">®</span></div>
        </Link>

        <div className="auth-page__left-decor">
          <div className="auth-score-ring">
            <svg viewBox="0 0 160 160" width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="80" cy="80" r="68" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="2" />
              <circle cx="80" cy="80" r="68" fill="none"
                stroke="oklch(0.48 0.26 295)"
                strokeWidth="1.5"
                strokeDasharray={`${2 * Math.PI * 68 * 0.89} ${2 * Math.PI * 68}`}
                strokeLinecap="round"
              />
            </svg>
            <div className="auth-score-ring__val">
              <div className="auth-score-ring__num">89</div>
              <div className="auth-score-ring__lbl">AURA SCORE</div>
            </div>
          </div>

          <div className="auth-mini-scores">
            {[
              ['Симетрия', 92], ['Златно сечение', 88],
              ['Устни', 85], ['Челюст', 79],
            ].map(([label, val]) => (
              <div key={label as string} className="auth-mini-score">
                <div className="auth-mini-score__val">{val}</div>
                <div className="auth-mini-score__lbl">{label as string}</div>
              </div>
            ))}
          </div>
        </div>

        <blockquote className="auth-page__left-quote">
          "Точността на анализа ме изненада. Очаквах гимик, получих наистина задълбочен доклад."
          <cite>— Елена В., Виена</cite>
        </blockquote>
      </div>

      {/* Right panel — form */}
      <div className="auth-page__right">
        <Link to="/" className="auth-back" aria-label={a.backHome}>
          ← {a.backHome}
        </Link>

        {/* ── Forgot password view ─────────────────────────────── */}
        {view === 'forgot' && (
          <>
            <h1 className="serif" style={{ fontSize: 'clamp(28px, 4vw, 40px)', lineHeight: 1, marginBottom: 8 }}>
              {a.resetPassword.title}
            </h1>
            <p style={{ fontSize: 16, color: 'var(--ink-3)', marginBottom: 32, lineHeight: 1.5 }}>
              {a.resetPassword.subtitle}
            </p>

            {resetSent ? (
              <div style={{
                padding: '20px 24px', borderRadius: 14,
                background: 'oklch(0.40 0.18 145 / 0.08)',
                border: '1px solid oklch(0.40 0.18 145 / 0.25)',
              }}>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--ink-2)' }}>
                  {a.resetPassword.sent}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label htmlFor="reset-email" className="mono" style={{ fontSize: 11, letterSpacing: '0.14em', color: 'var(--ink-3)', textTransform: 'uppercase' }}>
                    {a.resetPassword.emailLabel}
                  </label>
                  <input
                    id="reset-email"
                    className={`field__input${errors.email ? ' field__input--error' : ''}`}
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    aria-describedby={errors.email ? 'reset-email-error' : undefined}
                  />
                  {errors.email && <span id="reset-email-error" role="alert" className="field__error">{errors.email}</span>}
                </div>

                <button
                  type="submit"
                  className="btn btn--primary btn--full"
                  disabled={submitting}
                  aria-busy={submitting}
                  style={{ marginTop: 8 }}
                >
                  {submitting ? '…' : a.resetPassword.submit}
                </button>
              </form>
            )}

            <button
              onClick={() => switchView('login')}
              style={{
                marginTop: 24, background: 'none', border: 'none',
                color: 'var(--ink-3)', cursor: 'pointer', fontSize: 14,
                fontFamily: 'var(--sans)',
              }}
            >
              {a.resetPassword.backToLogin}
            </button>
          </>
        )}

        {/* ── Login / Register views ──────────────────────────── */}
        {view !== 'forgot' && (
          <>
            {/* Tab toggle */}
            <div style={{
              display: 'flex', width: 'fit-content',
              background: 'rgba(0,0,0,0.05)',
              border: '1px solid var(--line)', borderRadius: 999, padding: 4, marginBottom: 36,
            }} role="tablist" aria-label="Режим на достъп">
              {(['login', 'register'] as const).map(m => (
                <button
                  key={m}
                  role="tab"
                  aria-selected={view === m}
                  onClick={() => switchView(m)}
                  style={{
                    padding: '9px 24px', borderRadius: 999, border: 'none', cursor: 'pointer',
                    fontSize: 15, fontFamily: 'var(--sans)', transition: 'all .2s',
                    background: view === m ? 'rgba(255,255,255,0.85)' : 'transparent',
                    color: view === m ? 'var(--ink)' : 'var(--ink-3)',
                    fontWeight: view === m ? 500 : 400,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {m === 'login' ? a.signIn : a.register}
                </button>
              ))}
            </div>

            <h1 className="serif" style={{ fontSize: 'clamp(32px, 4vw, 44px)', lineHeight: 1, marginBottom: 8 }}>
              {view === 'login' ? a.welcomeBack : a.createAccount}
            </h1>
            <p style={{ fontSize: 16, color: 'var(--ink-3)', marginBottom: 32, lineHeight: 1.5 }}>
              {view === 'login' ? a.signInSubtitle : a.registerSubtitle}
            </p>

            {/* Form-level error (login only) — single generic message */}
            {errors.form && (
              <div role="alert" style={{
                padding: '12px 16px', borderRadius: 10, marginBottom: 16,
                background: 'oklch(0.50 0.22 30 / 0.07)',
                border: '1px solid oklch(0.50 0.22 30 / 0.25)',
                fontSize: 14, color: 'oklch(0.40 0.22 30)',
              }}>
                {errors.form}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {view === 'register' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <label htmlFor="auth-name" className="mono" style={{ fontSize: 11, letterSpacing: '0.14em', color: 'var(--ink-3)', textTransform: 'uppercase' }}>
                    {a.fullName}
                  </label>
                  <input
                    id="auth-name"
                    className={`field__input${errors.name ? ' field__input--error' : ''}`}
                    type="text"
                    placeholder={a.namePlaceholder}
                    autoComplete="name"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    aria-describedby={errors.name ? 'name-error' : undefined}
                  />
                  {errors.name && <span id="name-error" role="alert" className="field__error">{errors.name}</span>}
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label htmlFor="auth-email" className="mono" style={{ fontSize: 11, letterSpacing: '0.14em', color: 'var(--ink-3)', textTransform: 'uppercase' }}>
                  {a.emailAddress}
                </label>
                <input
                  id="auth-email"
                  className={`field__input${errors.email ? ' field__input--error' : ''}`}
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                />
                {errors.email && <span id="email-error" role="alert" className="field__error">{errors.email}</span>}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <label htmlFor="auth-password" className="mono" style={{ fontSize: 11, letterSpacing: '0.14em', color: 'var(--ink-3)', textTransform: 'uppercase' }}>
                  {a.password}
                </label>
                <input
                  id="auth-password"
                  className={`field__input${errors.password ? ' field__input--error' : ''}`}
                  type="password"
                  placeholder="••••••••"
                  autoComplete={view === 'register' ? 'new-password' : 'current-password'}
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                />
                {errors.password && <span id="password-error" role="alert" className="field__error">{errors.password}</span>}
              </div>

              {view === 'login' && (
                <div style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    onClick={() => switchView('forgot')}
                    style={{ fontSize: 14, color: 'var(--ink-3)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'var(--sans)' }}
                  >
                    {a.resetPassword.link}
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="btn btn--primary btn--full"
                disabled={submitting}
                style={{ marginTop: 8 }}
                aria-busy={submitting}
              >
                {submitting ? '…' : view === 'login' ? a.signIn : a.createAccount}
              </button>
            </form>

            <p style={{ fontSize: 14, color: 'var(--ink-3)', marginTop: 24, textAlign: 'center' }}>
              {view === 'login' ? a.noAccount : a.haveAccount}{' '}
              <button
                onClick={() => switchView(view === 'login' ? 'register' : 'login')}
                style={{ background: 'none', border: 'none', color: 'oklch(0.48 0.26 295)', cursor: 'pointer', fontSize: 14, fontFamily: 'var(--sans)' }}
              >
                {view === 'login' ? a.registerLink : a.signInLink}
              </button>
            </p>

            {view === 'register' && (
              <p style={{ fontSize: 13, color: 'var(--ink-4)', marginTop: 16, textAlign: 'center', lineHeight: 1.6 }}>
                {a.terms}{' '}
                <a href="#" style={{ color: 'var(--ink-3)' }}>{a.termsLink}</a>{' '}
                {a.and}{' '}
                <a href="#" style={{ color: 'var(--ink-3)' }}>{a.privacyLink}</a>.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  )
}
