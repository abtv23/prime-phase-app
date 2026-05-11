import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadPublicEntries } from '../utils/store'
import type { PublicEntry } from '../utils/store'
import { scoreWord } from '../utils/scoring'
import LangToggle from '../components/ui/LangToggle'
import { useLang } from '../i18n/useLang'

function scoreColor(v: number) {
  if (v >= 85) return 'oklch(0.40 0.18 145)'
  if (v >= 70) return 'oklch(0.52 0.16 75)'
  return '#c0152a'
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('bg-BG', { day: 'numeric', month: 'short' })
}

function ScoreRing({ value, size = 80 }: { value: number; size?: number }) {
  const r = size / 2 - 6
  const circumference = 2 * Math.PI * r
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.10)" strokeWidth="2" />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={value > 0 ? scoreColor(value) : 'rgba(255,255,255,0.15)'}
          strokeWidth="2.5"
          strokeDasharray={`${circumference * value / 100} ${circumference}`}
          strokeLinecap="round"
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        color: '#fff',
      }}>
        <span style={{ fontFamily: 'var(--serif)', fontSize: size * 0.27, lineHeight: 1 }}>{value}</span>
      </div>
    </div>
  )
}

export default function ResultsPage() {
  const { tr, lang } = useLang()
  const r_ = tr.results
  const [entries, setEntries] = useState<PublicEntry[]>([])

  useEffect(() => {
    setEntries(loadPublicEntries())
  }, [])

  return (
    <div className="aura-page results-page" style={{ minHeight: '100vh' }}>
      {/* Topbar */}
      <header className="results-topbar" role="banner">
        <Link to="/" style={{ textDecoration: 'none' }}>
          <span className="wordmark" style={{ fontSize: 20, letterSpacing: '0.3em' }}>AURA</span>
        </Link>
        <nav style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <LangToggle />
          <Link to="/profile" style={{
            fontSize: 14, color: 'var(--ink-3)', textDecoration: 'none',
            display: 'flex', alignItems: 'center', gap: 5,
          }}>
            ← {r_.backToProfile}
          </Link>
        </nav>
      </header>

      <main style={{ maxWidth: 880, margin: '0 auto', padding: '40px 24px 80px' }}>
        {/* Header */}
        <div style={{ marginBottom: 48, textAlign: 'center' }}>
          <span className="chip" style={{
            background: 'oklch(0.48 0.26 295 / 0.10)',
            borderColor: 'oklch(0.48 0.26 295 / 0.35)',
            color: 'oklch(0.48 0.26 295)',
            marginBottom: 20, display: 'inline-flex',
          }}>
            ◉ LIVE
          </span>
          <h1 className="serif" style={{ fontSize: 'clamp(40px, 6vw, 72px)', lineHeight: 0.95, margin: '16px 0 0' }}>
            {r_.title}
          </h1>
          <p style={{ fontSize: 18, color: 'var(--ink-2)', marginTop: 16, lineHeight: 1.5, maxWidth: 480, margin: '16px auto 0' }}>
            {r_.subtitle}
          </p>
        </div>

        {entries.length === 0 ? (
          <div className="glass" style={{
            borderRadius: 24, padding: '64px 40px', textAlign: 'center',
          }}>
            <div style={{
              width: 80, height: 80, borderRadius: '50%',
              background: 'rgba(0,0,0,0.05)', border: '1px solid var(--line)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 24px', fontSize: 32,
            }} aria-hidden="true">
              ◎
            </div>
            <p style={{ fontSize: 18, color: 'var(--ink-2)', marginBottom: 12 }}>{r_.noResults}</p>
            <p style={{ fontSize: 15, color: 'var(--ink-3)' }}>{r_.beFirst}</p>
            <Link to="/analysis">
              <button className="btn btn--primary" style={{ marginTop: 28 }}>
                Направи анализ →
              </button>
            </Link>
          </div>
        ) : (
          <div
            style={{ display: 'grid', gap: 16 }}
            role="feed"
            aria-label="Публични анализи"
          >
            {entries.map((entry, i) => {
              const word = scoreWord(entry.analysis.overall, lang)
              return (
                <article
                  key={entry.analysis.id}
                  className="glass results-card"
                  style={{ borderRadius: 20, padding: '24px 28px', position: 'relative' }}
                  aria-label={`${entry.userName} — ${entry.analysis.overall} points`}
                >
                  {/* Rank badge */}
                  {i < 3 && (
                    <div style={{
                      position: 'absolute', top: -10, left: 28,
                      background: i === 0 ? 'oklch(0.45 0.12 85)' : i === 1 ? '#888' : '#a07040',
                      color: '#fff', borderRadius: 999, padding: '3px 10px',
                      fontSize: 11, fontFamily: 'var(--mono)', letterSpacing: '0.12em',
                    }}>
                      #{i + 1}
                    </div>
                  )}

                  <div style={{
                    display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap',
                  }}>
                    {/* Avatar */}
                    <div
                      className={`mesh-${(i % 6) + 1}`}
                      style={{ width: 52, height: 52, borderRadius: '50%', flexShrink: 0 }}
                      aria-hidden="true"
                    />

                    {/* Name + date */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 17, fontWeight: 500, color: 'var(--ink)', marginBottom: 3 }}>
                        {entry.userName}
                      </p>
                      <p style={{ fontSize: 13, color: 'var(--ink-3)', fontFamily: 'var(--mono)' }}>
                        {formatDate(entry.analysis.date)}
                      </p>
                    </div>

                    {/* Spotify word */}
                    <div style={{
                      fontFamily: 'var(--serif)', fontSize: 20, fontStyle: 'italic',
                      color: scoreColor(entry.analysis.overall),
                      flexShrink: 0,
                    }}>
                      {word}
                    </div>

                    {/* Score ring */}
                    <ScoreRing value={entry.analysis.overall} size={72} />
                  </div>

                  {/* Feature pills */}
                  {entry.analysis.featureScores?.length > 0 && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
                      {entry.analysis.featureScores.slice(0, 4).map(f => (
                        <span key={f.id} style={{
                          padding: '4px 10px', borderRadius: 999,
                          background: f.rank === 'top' ? 'oklch(0.40 0.18 145 / 0.10)' : 'rgba(0,0,0,0.05)',
                          border: `1px solid ${f.rank === 'top' ? 'oklch(0.40 0.18 145 / 0.30)' : 'var(--line)'}`,
                          fontSize: 12, color: f.rank === 'top' ? 'oklch(0.40 0.18 145)' : 'var(--ink-3)',
                          fontFamily: 'var(--mono)',
                        }}>
                          {lang === 'bg' ? f.label : f.labelEn} {(f.score / 10).toFixed(1)}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Dim bars */}
                  <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                    gap: '8px 16px', marginTop: 16,
                  }}>
                    {[
                      { label: lang === 'bg' ? 'Симетрия' : 'Symmetry', val: entry.analysis.symmetry },
                      { label: lang === 'bg' ? 'Пропорции' : 'Proportions', val: entry.analysis.goldenRatio },
                      { label: lang === 'bg' ? 'Устни' : 'Lips', val: entry.analysis.lipHarmony },
                      { label: lang === 'bg' ? 'Челюст' : 'Jaw', val: entry.analysis.jawProportion },
                    ].map(({ label, val }) => (
                      <div key={label}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                          <span style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'var(--mono)' }}>{label}</span>
                          <span style={{ fontSize: 11, color: 'var(--ink)', fontFamily: 'var(--mono)' }}>{val}</span>
                        </div>
                        <div style={{ height: 2, background: 'rgba(0,0,0,0.08)', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{
                            height: '100%', width: `${val}%`,
                            background: scoreColor(val), borderRadius: 2,
                          }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              )
            })}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 48 }}>
          <Link to="/analysis">
            <button className="btn btn--primary">
              Направи своя анализ →
            </button>
          </Link>
          <p style={{ marginTop: 14, fontSize: 13, color: 'var(--ink-4)', fontFamily: 'var(--mono)' }}>
            Активирай видимостта от профила си, за да се появиш тук
          </p>
        </div>
      </main>
    </div>
  )
}
