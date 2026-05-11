import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const cards = [
  { mesh: 'mesh-1', photo: '/face-6.jpg', name: '@maria.k',  score: 94, tier: 'OBSIDIAN', tag: 'симетрия' },
  { mesh: 'mesh-3', photo: '/face-9.png', name: '@dani_v',   score: 91, tier: 'PEARL',    tag: 'пропорции' },
  { mesh: 'mesh-2', photo: '/face-1.jpg', name: '@_kalin',   score: 88, tier: 'PEARL',    tag: 'челюст' },
  { mesh: 'mesh-4', photo: '/face-7.png', name: '@vee.x',    score: 96, tier: 'OBSIDIAN', tag: 'златно сечение' },
  { mesh: 'mesh-5', photo: '/face-8.png', name: '@iva.exe',  score: 89, tier: 'PEARL',    tag: 'усмивка' },
  { mesh: 'mesh-6', photo: '/face-3.jpg', name: '@borissov', score: 84, tier: 'STANDARD', tag: 'симетрия' },
  { mesh: 'mesh-2', photo: '/face-2.png', name: '@sofiya_m', score: 92, tier: 'OBSIDIAN', tag: 'пропорции' },
  { mesh: 'mesh-5', photo: '/face-4.png', name: '@alex.bd',  score: 87, tier: 'PEARL',    tag: 'челюст' },
  { mesh: 'mesh-1', photo: '/face-5.png', name: '@georgi_k', score: 90, tier: 'PEARL',    tag: 'скули' },
]

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!sectionRef.current) return
    gsap.fromTo(
      sectionRef.current.querySelectorAll('.wrapped-card'),
      { opacity: 0, y: 30, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.1, ease: 'power2.out',
        scrollTrigger: { trigger: sectionRef.current, start: 'top 75%' } }
    )
  }, [])

  return (
    <section className="section" ref={sectionRef}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 36, flexWrap: 'wrap', gap: 20 }}>
          <div>
            <span className="eyebrow"><span className="dot" />SOCIAL PROOF</span>
            <h2 className="serif" style={{ fontSize: 'clamp(40px,4.5vw,64px)', lineHeight: 0.98, margin: '18px 0 0' }}>
              Резултати, които <em style={{
                fontStyle: 'italic',
                background: 'linear-gradient(95deg, oklch(0.58 0.28 295), oklch(0.42 0.30 295) 60%)',
                WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
              }}>искаш да споделиш</em>.
            </h2>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', letterSpacing: '0.14em' }}>LIVE FROM TODAY</div>
            <div className="serif" style={{ fontSize: 32, marginTop: 4 }}>+8,142</div>
            <div style={{ fontSize: 12, color: 'var(--ink-3)' }}>анализа в последните 24h</div>
          </div>
        </div>
        <div className="wrapped-grid">
          {cards.map((c, i) => (
            <div key={i} className={`wrapped-card ${c.mesh}`}>
              <img src={c.photo} alt="" aria-hidden="true" style={{
                position: 'absolute', inset: 0, width: '100%', height: '100%',
                objectFit: 'cover', objectPosition: 'center top',
                opacity: 0.35, mixBlendMode: 'luminosity',
              }} />
              <div className="wrapped-card__grain" />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', position: 'relative' }}>
                <div className="wordmark" style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>AURA</div>
                <span className="mono" style={{ fontSize: 10, letterSpacing: '0.16em', color: 'rgba(255,255,255,0.7)' }}>{c.tier}</span>
              </div>
              <div style={{ position: 'relative' }}>
                <div className="mono" style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)', letterSpacing: '0.14em', marginBottom: 4 }}>
                  твоят {c.tag}
                </div>
                <div className="wrapped-card__score">{c.score}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, color: 'rgba(255,255,255,0.85)' }}>
                  <span style={{ fontSize: 13 }}>{c.name}</span>
                  <span className="mono" style={{ fontSize: 10, letterSpacing: '0.14em', color: 'rgba(255,255,255,0.7)' }}>2026 · WRAP</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
