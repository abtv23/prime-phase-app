import { Link } from 'react-router-dom'
import { useLang } from '../../i18n/useLang'

// Generic well-known public figure profiles with archetype descriptions
// No specific show or protected brand is referenced
const PERSONAS = [
  { name: 'Класически тип',   nameEn: 'Classic Type',    match: 94, scores: [96, 92, 89], desc: 'Симетрия', photo: '/face-5.png' },
  { name: 'Скандинавски тип', nameEn: 'Nordic Type',     match: 89, scores: [88, 91, 87], desc: 'Скули',    photo: '/face-2.png' },
  { name: 'Средиземноморски', nameEn: 'Mediterranean',   match: 87, scores: [84, 88, 92], desc: 'Устни',    photo: '/face-4.png' },
]

export default function CelebrityMatch() {
  const { tr, lang } = useLang()
  const c = tr.celebrity

  return (
    <section aria-labelledby="celebrity-heading" className="bachelor-section">
      <div className="glass celebrity-wrap" style={{
        borderRadius: 32, padding: 56, position: 'relative', overflow: 'hidden',
      }}>
        {/* watermark */}
        <div className="serif" aria-hidden="true" style={{
          position: 'absolute', right: -40, top: -60, fontSize: 280,
          opacity: 0.04, lineHeight: 1, fontStyle: 'italic', pointerEvents: 'none',
        }}>match</div>

        <div className="celebrity-grid">
          {/* Left — copy */}
          <div>
            <span className="chip" style={{
              background: 'oklch(0.48 0.26 295 / 0.10)',
              borderColor: 'oklch(0.48 0.26 295 / 0.35)',
              color: 'oklch(0.48 0.26 295)',
            }}>
              {c.chip}
            </span>
            <h2 id="celebrity-heading" className="serif" style={{ fontSize: 'clamp(36px, 4vw, 56px)', lineHeight: 1.05, margin: '20px 0 0' }}>
              {c.title1} <em>{c.title2}</em>
            </h2>
            <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--ink-2)', marginTop: 22, maxWidth: 460 }}>
              {c.desc}
            </p>

            <ul style={{ marginTop: 28, padding: 0, listStyle: 'none', display: 'grid', gap: 12 }} role="list">
              {c.features.map(([t, s]) => (
                <li key={t} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <span aria-hidden="true" style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: 'oklch(0.48 0.26 295)',
                    boxShadow: '0 0 10px oklch(0.48 0.26 295 / 0.40)',
                    flexShrink: 0,
                  }} />
                  <span style={{ fontSize: 16 }}>{t}</span>
                  <span style={{ fontSize: 14, color: 'var(--ink-3)' }}>· {s}</span>
                </li>
              ))}
            </ul>

            <Link to="/auth?mode=register">
              <button className="btn btn--primary" style={{ marginTop: 32 }} aria-label={c.cta}>
                {c.cta}
              </button>
            </Link>
          </div>

          {/* Right — persona cards */}
          <div className="persona-list" role="list" aria-label="Примерни съвпадения">
            {PERSONAS.map((persona, i) => (
              <div key={i} role="listitem" className="glass persona-card" style={{
                border: i === 0 ? '1px solid oklch(0.48 0.26 295 / 0.40)' : undefined,
                boxShadow: i === 0 ? '0 0 0 1px oklch(0.48 0.26 295 / 0.15)' : undefined,
              }}>
                <div aria-hidden="true" style={{
                  width: 52, height: 52, borderRadius: '50%', flexShrink: 0,
                  overflow: 'hidden', border: '2px solid rgba(255,255,255,0.15)',
                }}>
                  <img src={persona.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 4 }}>
                    {lang === 'bg' ? persona.name : persona.nameEn}
                  </p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {persona.scores.map((s, j) => (
                      <span key={j} style={{
                        fontSize: 12, color: 'var(--ink-3)', fontFamily: 'var(--mono)',
                      }}>{s}</span>
                    ))}
                    <span style={{ fontSize: 12, color: 'var(--ink-4)' }}>· {persona.desc}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div className="serif" style={{ fontSize: 28, lineHeight: 1, color: 'oklch(0.48 0.26 295)' }}>
                    {persona.match}%
                  </div>
                  <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)', letterSpacing: '0.12em' }}>
                    {c.similarity}
                  </div>
                </div>
              </div>
            ))}

            {/* Score pill */}
            <div className="glass-strong" style={{
              padding: '12px 20px', borderRadius: 999,
              display: 'flex', alignItems: 'center', gap: 16,
              marginTop: 4, alignSelf: 'flex-start',
            }}>
              <span className="mono" style={{ fontSize: 11, color: 'var(--ink-3)', letterSpacing: '0.14em' }}>
                {c.similarity}
              </span>
              <span className="serif" style={{ fontSize: 26, lineHeight: 1 }}>94.1%</span>
              <span className="mono" style={{ fontSize: 11, color: 'oklch(0.40 0.18 145)' }}>
                ● {c.top} 3%
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
