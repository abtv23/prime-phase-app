import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { Lock } from 'lucide-react'
import type { ScoreResult } from '../../utils/scoring'
import { scoreWord } from '../../utils/scoring'
import ScoreBadge from '../ui/ScoreBadge'
import { ShareCardModal } from './ShareCard'
import { useLang } from '../../i18n/useLang'
import { getUserPlan, isPaidPlan } from '../../utils/store'

interface ScorePanelProps {
  scores: ScoreResult
  imageUrl?: string
  onReset: () => void
}

function scoreColor(v: number) {
  if (v >= 85) return 'oklch(0.40 0.18 145)'
  if (v >= 70) return 'oklch(0.52 0.16 75)'
  return '#c0152a'
}

// Deterministic mock celebrity data based on the score
function getCelebrityMatches(overall: number, symmetry: number): Array<{ name: string; similarity: number; trait: string }> {
  const pool = [
    { name: 'Timothée Chalamet', simBase: 88, trait: 'Перфектна скулна структура' },
    { name: 'Henry Cavill',      simBase: 82, trait: 'Изключителна симетрия' },
    { name: 'Zendaya',           simBase: 91, trait: 'Хармония на чертите' },
    { name: 'Ana de Armas',      simBase: 87, trait: 'Пропорции на устните' },
    { name: 'Chris Hemsworth',   simBase: 79, trait: 'Широка челюст' },
    { name: 'Bella Hadid',       simBase: 93, trait: 'Златно сечение' },
    { name: 'Ryan Gosling',      simBase: 85, trait: 'Ъгли на очите' },
    { name: 'Anya Taylor-Joy',   simBase: 76, trait: 'Широко поставени очи' },
    { name: 'Robert Pattinson',  simBase: 84, trait: 'Профил на челюстта' },
    { name: 'Deepika Padukone',  simBase: 90, trait: 'Симетрия на лицето' },
  ]
  // Pick 3 based on score range — deterministic, not random
  const idx = Math.floor((overall * 7 + symmetry * 3) % (pool.length - 2))
  return pool.slice(idx, idx + 3).map((c, i) => ({
    name: c.name,
    similarity: Math.max(62, Math.min(94, c.simBase - i * 4 + Math.floor(overall / 10))),
    trait: c.trait,
  }))
}

// Blurred / locked section placeholder
function LockedSection({ label, ctaLabel }: { label: string; ctaLabel: string }) {
  const plan = getUserPlan()
  return (
    <div style={{ position: 'relative', margin: '0 20px 14px', borderRadius: 14, overflow: 'hidden' }}>
      {/* Blurred fake content */}
      <div style={{ filter: 'blur(6px)', pointerEvents: 'none', userSelect: 'none', opacity: 0.6 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, padding: '14px 0 4px' }}>
          {[72, 85, 61, 78].map((v, i) => (
            <div key={i} style={{
              background: 'rgba(0,0,0,0.04)', border: '1px solid var(--line)',
              borderRadius: 12, padding: '10px 12px',
            }}>
              <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--ink-3)', marginBottom: 4 }}>████████</div>
              <div style={{ fontFamily: 'var(--serif)', fontSize: 26, lineHeight: 1 }}>{(v / 10).toFixed(1)}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'rgba(255,255,255,0.72)',
        backdropFilter: 'blur(2px)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 12, padding: 20,
        borderRadius: 14,
        border: '1px solid var(--line)',
      }}>
        <Lock size={18} color="oklch(0.48 0.26 295)" />
        <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--ink)', textAlign: 'center', lineHeight: 1.5 }}>
          {label}
        </p>
        <Link to={`/payment?plan=${plan === 'free' ? 'full' : plan}`}>
          <button className="btn btn--primary" style={{ fontSize: 13, height: 38, padding: '0 20px' }}>
            {ctaLabel}
          </button>
        </Link>
      </div>
    </div>
  )
}

export default function ScorePanel({ scores, imageUrl = '', onReset }: ScorePanelProps) {
  const ref = useRef<HTMLDivElement>(null)
  const { tr, lang } = useLang()
  const s = tr.scores
  const [showShare, setShowShare] = useState(false)
  const paid = isPaidPlan()

  const DIMS: [keyof Omit<ScoreResult, 'overall' | 'details' | 'featureScores'>, string][] = [
    ['symmetry',         s.symmetry],
    ['facialThirds',     s.facialThirds],
    ['goldenRatio',      s.goldenRatio],
    ['fiveFifths',       s.fiveFifths],
    ['intercanthalRule', s.intercanthalRule],
    ['jawProportion',    s.jawProportion],
    ['lipHarmony',       s.lipHarmony],
  ]

  function getLabel(score: number) {
    if (score >= 90) return s.exceptional
    if (score >= 80) return s.excellent
    if (score >= 70) return s.aboveAverage
    if (score >= 60) return s.average
    return s.belowAverage
  }

  useEffect(() => {
    if (!ref.current) return
    gsap.fromTo(
      ref.current.querySelectorAll('.score-dim, .feature-score-item'),
      { opacity: 0, x: 16 },
      { opacity: 1, x: 0, duration: 0.5, stagger: 0.06, ease: 'power2.out' }
    )
  }, [])

  const word = scoreWord(scores.overall, lang)
  const fmt10 = (v: number) => (v / 10).toFixed(1)
  const celebrities = getCelebrityMatches(scores.overall, scores.symmetry)

  return (
    <>
      <div className="score-panel" ref={ref} role="region" aria-label="Резултати от анализа">
        {/* ── Overall score ────────────────────────── */}
        <div className="score-panel__overall">
          <p className="score-panel__overall-label">{s.overall}</p>
          <div style={{
            fontFamily: 'var(--serif)', fontSize: 22, fontStyle: 'italic',
            color: 'oklch(0.48 0.26 295)', marginBottom: 10, letterSpacing: '0.04em',
          }}>
            {word}
          </div>
          <ScoreBadge score={scores.overall} label={getLabel(scores.overall)} size="lg" />
          <p className="score-panel__percentile">{s.percentile(Math.max(1, 100 - scores.overall + 5))}</p>

          {/* Free tier notice */}
          {!paid && (
            <div style={{
              marginTop: 14, padding: '10px 14px', borderRadius: 10,
              background: 'oklch(0.48 0.26 295 / 0.07)',
              border: '1px solid oklch(0.48 0.26 295 / 0.20)',
              fontSize: 12, color: 'var(--ink-3)', lineHeight: 1.6, textAlign: 'center',
            }}>
              Базов анализ · <Link to="/payment?plan=full" style={{ color: 'oklch(0.48 0.26 295)', fontWeight: 500 }}>
                Отключи пълния за 4.99 EUR →
              </Link>
            </div>
          )}
        </div>

        {/* ── Feature Breakdown ────────────────────── */}
        {paid ? (
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--line)', marginBottom: 14 }}>
            <p style={{
              fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.14em',
              textTransform: 'uppercase', color: 'var(--ink-3)', marginBottom: 14,
            }}>
              {s.featureBreakdown}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {scores.featureScores.map(f => (
                <div key={f.id} className="feature-score-item" style={{
                  background: f.rank === 'top' ? 'oklch(0.40 0.18 145 / 0.08)' : f.rank === 'low' ? 'oklch(0.50 0.22 30 / 0.06)' : 'rgba(0,0,0,0.03)',
                  border: `1px solid ${f.rank === 'top' ? 'oklch(0.40 0.18 145 / 0.25)' : f.rank === 'low' ? 'oklch(0.50 0.22 30 / 0.20)' : 'var(--line)'}`,
                  borderRadius: 12, padding: '10px 12px',
                }}>
                  <div style={{ fontSize: 11, color: 'var(--ink-3)', marginBottom: 4, fontFamily: 'var(--mono)', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: 5 }}>
                    {lang === 'bg' ? f.label : f.labelEn}
                    {f.rank === 'top' && <span style={{ fontSize: 9, color: 'oklch(0.40 0.18 145)', fontFamily: 'var(--mono)' }}>★ BEST</span>}
                    {f.rank === 'low' && <span style={{ fontSize: 9, color: 'oklch(0.50 0.22 30)', fontFamily: 'var(--mono)' }}>↓ WEAK</span>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 2 }}>
                    <span style={{ fontFamily: 'var(--serif)', fontSize: 26, lineHeight: 1, color: f.rank === 'top' ? 'oklch(0.40 0.18 145)' : f.rank === 'low' ? 'oklch(0.50 0.22 30)' : 'var(--ink)' }}>
                      {fmt10(f.score)}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--ink-3)', fontFamily: 'var(--mono)' }}>{s.outOf10}</span>
                  </div>
                  <div style={{ height: 2, background: 'rgba(0,0,0,0.08)', borderRadius: 2, overflow: 'hidden', marginTop: 6 }}>
                    <div style={{ height: '100%', width: `${f.score}%`, background: f.rank === 'top' ? 'oklch(0.40 0.18 145)' : f.rank === 'low' ? 'oklch(0.50 0.22 30)' : 'oklch(0.48 0.26 295)', borderRadius: 2, transition: 'width 1s ease' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ borderBottom: '1px solid var(--line)', marginBottom: 14, paddingBottom: 14 }}>
            <p style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-3)', margin: '16px 20px 8px' }}>
              {s.featureBreakdown}
            </p>
            <LockedSection
              label="Виж кои са твоите най-силни и най-слаби черти"
              ctaLabel="Отключи за 4.99 EUR"
            />
          </div>
        )}

        {/* ── Celebrity lookalike ───────────────────── */}
        {paid ? (
          <div style={{ padding: '0 20px 16px', borderBottom: '1px solid var(--line)', marginBottom: 14 }}>
            <p style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-3)', marginBottom: 14 }}>
              ★ ПРИЛИКА С ИЗВЕСТНИ ЛИЧНОСТИ
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {celebrities.map((c, i) => (
                <div key={c.name} style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 14px', borderRadius: 12,
                  background: i === 0 ? 'oklch(0.48 0.26 295 / 0.07)' : 'rgba(0,0,0,0.03)',
                  border: `1px solid ${i === 0 ? 'oklch(0.48 0.26 295 / 0.20)' : 'var(--line)'}`,
                }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                    background: `oklch(${0.55 + i * 0.05} 0.20 ${270 + i * 20})`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 15, fontFamily: 'var(--serif)', color: '#fff',
                    fontWeight: 600,
                  }}>
                    {c.name.charAt(0)}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--ink)', marginBottom: 2 }}>{c.name}</p>
                    <p style={{ fontSize: 11, color: 'var(--ink-3)', fontFamily: 'var(--mono)' }}>{c.trait}</p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontFamily: 'var(--serif)', fontSize: 22, lineHeight: 1, color: i === 0 ? 'oklch(0.48 0.26 295)' : 'var(--ink)' }}>
                      {c.similarity}%
                    </div>
                    <div style={{ fontSize: 9, fontFamily: 'var(--mono)', color: 'var(--ink-4)', letterSpacing: '0.08em' }}>
                      {i === 0 ? 'НАЙ-БЛИЗО' : 'СХОДСТВО'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div style={{ borderBottom: '1px solid var(--line)', marginBottom: 14, paddingBottom: 14 }}>
            <p style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-3)', margin: '0 20px 8px' }}>
              ★ ПРИЛИКА С ИЗВЕСТНИ ЛИЧНОСТИ
            </p>
            <LockedSection
              label="Виж с кои известни личности споделяш черти"
              ctaLabel="Отключи за 4.99 EUR"
            />
          </div>
        )}

        {/* ── Technical dims (always visible) ─────── */}
        <div className="score-panel__dims" style={{ padding: '0 20px' }}>
          {DIMS.map(([key, label]) => {
            const val = scores[key] as number
            return (
              <div key={key} className="score-dim">
                <div className="score-dim__row">
                  <span className="score-dim__name">{label}</span>
                  <span className="score-dim__val" style={{ color: scoreColor(val) }}>{val}</span>
                </div>
                <div className="score-dim__bar">
                  <div className="score-dim__fill" style={{ width: `${val}%`, background: scoreColor(val), opacity: 0.75 }} />
                </div>
                <p className="score-dim__detail">{scores.details[key]}</p>
              </div>
            )
          })}
        </div>

        {/* ── Actions ──────────────────────────────── */}
        <div className="score-panel__actions">
          <button className="score-action-btn" onClick={onReset}>{s.newAnalysis}</button>
          {paid ? (
            <button
              className="score-action-btn score-action-btn--primary"
              onClick={() => setShowShare(true)}
              aria-label={s.shareAnalysis}
            >
              ↑ {s.shareAnalysis}
            </button>
          ) : (
            <Link to="/payment?plan=full" style={{ flex: 1 }}>
              <button className="score-action-btn score-action-btn--primary" style={{ width: '100%' }}>
                <Lock size={12} /> Wrapped карта — 4.99 EUR
              </button>
            </Link>
          )}
        </div>
      </div>

      {showShare && paid && (
        <ShareCardModal
          scores={scores}
          imageUrl={imageUrl}
          onClose={() => setShowShare(false)}
        />
      )}
    </>
  )
}
