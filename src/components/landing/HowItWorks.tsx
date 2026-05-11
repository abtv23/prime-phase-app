import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const items = [
  { n: '01', t: 'Симетрия', sub: 'Vertical & horizontal axis',
    d: 'Откриваме 64 опорни точки и измерваме отклонението между двете половини на лицето с под-милиметрова точност.',
    m: '92.4', label: '/100' },
  { n: '02', t: 'Пропорции', sub: 'Φ — златно сечение',
    d: 'Сравняваме 18 ключови съотношения с класическия канон на Маркуардт и средните в твоята възрастова група.',
    m: '1.618', label: 'φ ratio' },
  { n: '03', t: 'Текстура', sub: 'Pore + tone uniformity',
    d: 'Невронна мрежа оценява еднородност на тен, плътност на порите и микро-релеф — без да съхранява снимката.',
    m: 'A−', label: 'grade' },
]

export default function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return
    gsap.fromTo(
      sectionRef.current.querySelectorAll('.step'),
      { opacity: 0, y: 40 },
      { opacity: 1, y: 0, duration: 0.7, stagger: 0.15, ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 70%' } }
    )
  }, [])

  return (
    <section className="section" id="how-it-works" ref={sectionRef}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div className="section__head">
          <span className="eyebrow"><span className="dot" />THE SCIENCE</span>
          <h2>Зад числата стои <em>наука</em>, не магия.</h2>
          <p>Три независими модела работят в паралел и обединяват резултата си в един окончателен AURA Score.</p>
        </div>
        <div className="steps-grid">
          {items.map((it, i) => (
            <div key={i} className="step glass">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className="step__num">{it.n} · {it.sub}</span>
                  <div style={{ width: 52, height: 52, position: 'relative', flexShrink: 0 }}>
                    <div className="spider" style={{ position: 'absolute', inset: 0 }} />
                    <div style={{ position: 'absolute', inset: 0, border: '1px solid var(--line-2)', borderRadius: '50%' }} />
                    <div style={{ position: 'absolute', inset: '30%', border: '1px solid var(--line)', borderRadius: '50%' }} />
                  </div>
                </div>
                <div className="step__title">{it.t}</div>
                <p className="step__desc">{it.d}</p>
              </div>
              <div className="step__metric">
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                  <span className="step__metric-val">{it.m}</span>
                  <span className="step__metric-lbl">{it.label}</span>
                </div>
                <span className="mono" style={{ fontSize: 10, color: 'oklch(0.85 0.12 145)', letterSpacing: '0.14em' }}>● ACTIVE</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
