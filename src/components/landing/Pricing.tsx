import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router-dom'
import { getCurrentUserId } from '../../utils/store'

gsap.registerPlugin(ScrollTrigger)

const tiers = [
  {
    id: 'single',
    name: 'Базов',
    price: 'Безплатно',
    sub: 'без регистрация',
    badge: null,
    list: [
      'AURA Score /100',
      'Симетрия, пропорции, хармония',
      'Основни метрики (7 измерения)',
    ],
    locked: [
      'Детайлен breakdown на чертите',
      'Прилика с известни личности',
      'Wrapped карта за Instagram',
    ],
    cta: 'Опитай безплатно',
    highlight: false,
    planParam: '',
  },
  {
    id: 'full',
    name: 'Пълен анализ',
    price: '4.99',
    currency: 'EUR',
    sub: 'еднократно плащане',
    badge: '★ POPULAR',
    list: [
      'Всичко от Базов',
      'Детайлен breakdown — най-силни и слаби черти',
      'Прилика с известни личности + общи черти',
      'Spotify Wrapped карта за Instagram Stories',
      'QR код → линк към сайта при споделяне',
    ],
    locked: [],
    cta: 'Вземи пълния анализ',
    highlight: true,
    planParam: 'full',
  },
  {
    id: 'pro',
    name: 'Pro план',
    price: '12.99',
    currency: 'EUR',
    sub: '/ месец · отмени по всяко време',
    badge: null,
    list: [
      'Всичко от Пълен анализ',
      'Персонален план с конкретни стъпки',
      'Проследяване на развитието',
      'Качвай снимки по всяко време',
      'Сравнение на резултатите с времето',
      'Приоритетна поддръжка',
    ],
    locked: [],
    cta: 'Стартирай Pro',
    highlight: false,
    planParam: 'pro',
  },
]

export default function Pricing() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return
    gsap.fromTo(
      sectionRef.current.querySelectorAll('.pricing-card'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } }
    )
  }, [])

  const isLoggedIn = !!getCurrentUserId()

  return (
    <section className="section" id="pricing" ref={sectionRef}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto 48px' }}>
          <span className="eyebrow"><span className="dot" />PRICING · TRANSPARENT</span>
          <h2 className="serif" style={{ fontSize: 'clamp(40px,4.5vw,64px)', lineHeight: 0.98, margin: '18px 0 0' }}>
            Базовият анализ е <em style={{
              fontStyle: 'italic',
              background: 'linear-gradient(95deg, oklch(0.58 0.28 295), oklch(0.42 0.30 295) 60%)',
              WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
            }}>безплатен</em>.<br />Останалото е по избор.
          </h2>
        </div>
        <div className="pricing-grid">
          {tiers.map((t) => (
            <div key={t.id} className={`pricing-card glass${t.highlight ? ' pricing-card--highlight glass-strong' : ''}`}>
              {t.badge && <div className="pricing-card__badge">{t.badge}</div>}
              <div className="pricing-card__name">{t.name}</div>
              <div className="pricing-card__price">
                <span className="amount">{t.price}</span>
                {t.currency && (
                  <span style={{ fontSize: 16, fontFamily: 'var(--mono)', marginLeft: 4, color: 'var(--ink-3)' }}>
                    {t.currency}
                  </span>
                )}
              </div>
              <div style={{ fontSize: 12, color: 'var(--ink-3)', marginBottom: 18 }}>{t.sub}</div>
              <hr className="rule" />
              <ul className="pricing-card__features" style={{ marginTop: 18 }}>
                {t.list.map((l, j) => (
                  <li key={j}>
                    <span className="plus" style={{ color: 'oklch(0.40 0.18 145)' }}>✓</span>
                    <span>{l}</span>
                  </li>
                ))}
                {t.locked.map((l, j) => (
                  <li key={`locked-${j}`} style={{ opacity: 0.38 }}>
                    <span className="plus">—</span>
                    <span style={{ textDecoration: 'line-through' }}>{l}</span>
                  </li>
                ))}
              </ul>
              <Link to={t.planParam ? (isLoggedIn ? `/payment?plan=${t.planParam}` : `/auth?mode=register&next=/payment?plan=${t.planParam}`) : '/analysis'}>
                <button
                  className={`btn ${t.highlight ? 'btn--primary' : 'btn--ghost'}`}
                  style={{ width: '100%', marginTop: 8 }}
                >
                  {t.cta}
                </button>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
