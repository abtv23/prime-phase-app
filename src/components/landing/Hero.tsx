import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { Link } from 'react-router-dom'
import { useLang } from '../../i18n/useLang'

export default function Hero() {
  const textRef = useRef<HTMLDivElement>(null)
  const { tr } = useLang()

  useEffect(() => {
    if (!textRef.current) return
    gsap.fromTo(
      textRef.current.querySelectorAll('.hero-anim'),
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: 'power3.out', delay: 0.2 }
    )
  }, [])

  return (
    <section className="hero" id="home" aria-label="Hero section">
      <div className="hero__inner">
        {/* LEFT — copy */}
        <div ref={textRef}>
          <div className="hero__pill hero-anim">
            <span className="dot" aria-hidden="true" />
            AI · АНАЛИЗ НА ЛИЦЕТО · v3.2
          </div>

          <h1 className="hero__title hero-anim">
            Колко <em>съвършено</em><br />
            е твоето <em>лице</em>?
          </h1>

          <p className="hero__desc hero-anim">
            Научен анализ на симетрия, пропорции и текстура от невронна мрежа,
            обучена върху 4.2 милиона лица. Резултат за&nbsp;27&nbsp;секунди.
          </p>

          <div className="hero__actions hero-anim">
            <Link to="/auth?mode=register">
              <button className="btn btn--primary" aria-label="Анализирай лицето си">
                Анализирай лицето си
                <span aria-hidden="true" style={{ opacity: 0.5, fontFamily: 'var(--mono)', fontSize: 11 }}>· ⌘A</span>
              </button>
            </Link>
            <button className="btn btn--ghost">▶ Виж 30s демо</button>
          </div>

          {/* trust row */}
          <div className="hero__stats hero-anim" aria-label="Social proof">
            <div style={{ display: 'flex' }} aria-hidden="true">
              {['/face-1.jpg','/face-6.jpg','/face-7.png','/face-9.png'].map((src, i) => (
                <div key={i} style={{
                  width: 32, height: 32, borderRadius: '50%',
                  border: '2px solid var(--bg)', marginLeft: i ? -10 : 0,
                  overflow: 'hidden', flexShrink: 0,
                }}>
                  <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
                </div>
              ))}
            </div>
            <div>
              <div style={{ fontSize: 15, color: 'var(--ink)' }}>
                <strong style={{ fontWeight: 600 }}>+142,000</strong> анализирани лица този месец
              </div>
              <div style={{ fontSize: 13, color: 'var(--ink-3)', marginTop: 2 }}>
                ★★★★★ 4.92 · App Store · Google Play
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT — real face photo + scan overlay */}
        <div className="hero__phone" aria-hidden="true">
          <div style={{
            position: 'absolute', inset: 0, borderRadius: 28,
            overflow: 'hidden',
            border: '1px solid var(--line-2)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.80), 0 30px 80px -40px rgba(0,0,0,0.14)',
          }}>
            {/* Real photo */}
            <img
              src="/hero-face-2.png"
              alt=""
              style={{
                position: 'absolute', inset: 0,
                width: '100%', height: '100%',
                objectFit: 'cover',
                objectPosition: 'center top',
                display: 'block',
              }}
            />

            {/* Dark vignette overlay so scan is visible */}
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(180deg, rgba(0,0,0,0.10) 0%, transparent 40%, rgba(0,0,0,0.35) 100%)',
              pointerEvents: 'none',
            }} />

            {/* Scan grid lines */}
            <div style={{
              position: 'absolute', inset: 0,
              background:
                'repeating-linear-gradient(0deg, transparent 0 22px, rgba(100,160,255,0.06) 22px 23px),' +
                'repeating-linear-gradient(90deg, transparent 0 22px, rgba(100,160,255,0.04) 22px 23px)',
              maskImage: 'radial-gradient(60% 75% at 50% 45%, #000 30%, transparent 75%)',
              WebkitMaskImage: 'radial-gradient(60% 75% at 50% 45%, #000 30%, transparent 75%)',
              pointerEvents: 'none',
            }} />

            {/* Scanning beam */}
            <div className="hero-scan-beam" />

            {/* Corner brackets */}
            {[
              { top: 14, left: 14,  borderRight: 'none', borderBottom: 'none' },
              { top: 14, right: 14, borderLeft: 'none', borderBottom: 'none' },
              { bottom: 14, left: 14,  borderRight: 'none', borderTop: 'none' },
              { bottom: 14, right: 14, borderLeft: 'none', borderTop: 'none' },
            ].map((style, i) => (
              <div key={i} style={{
                position: 'absolute',
                width: 24, height: 24,
                border: '2px solid oklch(0.55 0.20 295 / 0.80)',
                ...style,
              }} />
            ))}

            {/* Landmark dots — simulated */}
            {[
              { top: '28%', left: '38%' }, { top: '28%', left: '62%' },
              { top: '36%', left: '35%' }, { top: '36%', left: '65%' },
              { top: '50%', left: '50%' },
              { top: '60%', left: '42%' }, { top: '60%', left: '58%' },
              { top: '70%', left: '50%' },
            ].map((pos, i) => (
              <div key={i} style={{
                position: 'absolute',
                width: 6, height: 6,
                borderRadius: '50%',
                background: 'oklch(0.55 0.20 295)',
                boxShadow: '0 0 8px oklch(0.55 0.20 295 / 0.9)',
                ...pos,
                transform: 'translate(-50%, -50%)',
                animation: `dot-pulse ${1.5 + i * 0.2}s ease-in-out infinite`,
              }} />
            ))}

            {/* Face outline SVG overlay */}
            <svg
              viewBox="0 0 300 400"
              style={{
                position: 'absolute', inset: 0, width: '100%', height: '100%',
                opacity: 0.25, pointerEvents: 'none',
              }}
              preserveAspectRatio="xMidYMid meet"
            >
              <ellipse cx="150" cy="170" rx="82" ry="105"
                fill="none" stroke="oklch(0.55 0.20 295)"
                strokeWidth="1.2" strokeDasharray="4 6" />
            </svg>
          </div>

          {/* symmetry chip */}
          <div className="glass hero-chip" style={{
            position: 'absolute', top: 28, left: -40, padding: '14px 18px',
            minWidth: 200, borderRadius: 14, zIndex: 2,
          }}>
            <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.16em' }}>SYMMETRY</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
              <span className="serif" style={{ fontSize: 38, lineHeight: 1 }}>92.4</span>
              <span className="mono" style={{ fontSize: 12, color: 'var(--ink-3)' }}>/100</span>
              <span className="chip" style={{ marginLeft: 'auto', borderColor: 'oklch(0.48 0.26 295 / 0.5)', color: 'oklch(0.48 0.26 295)' }}>+1σ</span>
            </div>
            <div className="bar" style={{ marginTop: 10 }}><span style={{ width: '92%' }} /></div>
          </div>

          {/* feature match chip */}
          <div className="glass hero-chip" style={{
            position: 'absolute', bottom: 50, right: -32, padding: '12px 14px',
            width: 220, borderRadius: 14, zIndex: 2,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="mesh-3" style={{ width: 38, height: 48, borderRadius: 8, flexShrink: 0 }} />
              <div>
                <div className="mono" style={{ fontSize: 9, color: 'var(--ink-3)', letterSpacing: '0.14em' }}>STRONGEST FEATURE</div>
                <div style={{ fontSize: 14, marginTop: 2 }}>Симетрия · 9.2/10</div>
                <div style={{ fontSize: 11, color: 'var(--ink-3)' }}>Очи · 8.9/10</div>
              </div>
            </div>
          </div>

          {/* analyzing chip */}
          <div className="glass hero-chip" style={{
            position: 'absolute', top: '46%', right: -20, padding: '10px 14px',
            borderRadius: 12, zIndex: 2,
          }}>
            <span className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.16em' }}>
              ◐ ANALYZING · 27.3s
            </span>
          </div>
        </div>
      </div>

      {/* logo strip */}
      <div className="hero__logo-strip" style={{
        maxWidth: 1280, margin: '80px auto 0', paddingTop: 28,
        borderTop: '1px solid var(--line)',
        display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 40, alignItems: 'center',
      }}>
        <div className="mono" style={{ fontSize: 13, color: 'var(--ink-3)', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
          Споменати в
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--ink-3)' }}>
          {['CAPITAL', 'TECHCRUNCH', 'BTV', 'NOVA', 'FORBES BG', 'VOGUE BG'].map(n => (
            <span key={n} className="serif" style={{ fontSize: 16, letterSpacing: '0.18em' }}>{n}</span>
          ))}
        </div>
      </div>
    </section>
  )
}
