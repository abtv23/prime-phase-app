import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const scores = [
  { name: 'Симетрия', range: '0–100', desc: 'Сравняваме двете половини на лицето. Над 85 е изключително рядко.' },
  { name: 'Златно сечение', range: '0–100', desc: 'Разстоянията между очи, нос и уста спрямо φ = 1.618.' },
  { name: 'Пропорции на лицето', range: '0–100', desc: 'Челото, средната и долната трета трябва да са с еднаква височина.' },
  { name: 'Правило 5/5', range: '0–100', desc: 'Ширината на лицето трябва да е 5 пъти ширината на едно око.' },
  { name: 'Кантален ъгъл', range: '0–100', desc: 'Разстоянието между ъглите на очите спрямо ширината на носа.' },
  { name: 'Челюстни пропорции', range: '0–100', desc: 'Ъглите и ширината на челюстта спрямо скулите.' },
  { name: 'Уста', range: '0–100', desc: 'Пропорциите горна/долна устна и ширината на устата.' },
  { name: 'Обща хармония', range: '0–100', desc: 'Претеглена средна от всички метрики — твоят AURA Score.' },
]

export default function ScoreExplainer() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return
    gsap.fromTo(
      sectionRef.current.querySelectorAll('.score-explainer-card'),
      { opacity: 0, y: 24 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.07, ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' } }
    )
  }, [])

  return (
    <section className="section" id="features" ref={sectionRef}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div className="section__head">
          <span className="eyebrow"><span className="dot" />8 МЕТРИКИ</span>
          <h2>Какво <em>измерваме</em>?</h2>
          <p>Всяка метрика се базира на научно доказани естетически принципи.</p>
        </div>
        <div className="score-explainer-grid">
          {scores.map((s, i) => (
            <div key={i} className="score-explainer-card glass">
              <div className="score-explainer-card__range">МЕТРИКА {String(i + 1).padStart(2, '0')}</div>
              <div className="score-explainer-card__name">{s.name}</div>
              <p className="score-explainer-card__desc">{s.desc}</p>
              <p className="score-explainer-card__example">Скала: {s.range}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
