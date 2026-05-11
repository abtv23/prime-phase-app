import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { User, BarChart2, Calendar, LogOut, Edit2, Check, X, Eye, EyeOff, Trash2 } from 'lucide-react'
import { loadProfile, saveProfile, loadAnalysis, loadUserAnalyses, logoutUser, deleteAccount } from '../utils/store'
import type { UserProfile, AnalysisRecord } from '../utils/store'
import { scoreWord } from '../utils/scoring'
import LangToggle from '../components/ui/LangToggle'
import { useLang } from '../i18n/useLang'

function scoreColor(v: number) {
  if (v === 0)  return '#444'
  if (v >= 85)  return 'oklch(0.40 0.18 145)'
  if (v >= 70)  return 'oklch(0.52 0.16 75)'
  return '#c0152a'
}

function formatDate(iso: string, lang: string) {
  return new Date(iso).toLocaleDateString(lang === 'bg' ? 'bg-BG' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

function ScoreRing({ value, size = 120 }: { value: number; size?: number }) {
  const r = size / 2 - 6
  const circ = 2 * Math.PI * r
  return (
    <div style={{ position: 'relative', width: size, height: size }} className="profile-score-ring">
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        <circle
          cx={size/2} cy={size/2} r={r} fill="none"
          stroke={value > 0 ? scoreColor(value) : 'rgba(255,255,255,0.15)'}
          strokeWidth="2.5"
          strokeDasharray={`${circ * value / 100} ${circ}`}
          strokeLinecap="round"
        />
      </svg>
      <div className="profile-score-ring__inner">
        <span className="profile-score-ring__num">{value > 0 ? value : '—'}</span>
        <span className="profile-score-ring__lbl">SCORE</span>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const { tr, lang } = useLang()
  const p_ = tr.profile
  const s_ = tr.scores
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [analysis, setAnalysis] = useState<AnalysisRecord | null>(null)
  const [history, setHistory] = useState<AnalysisRecord[]>([])
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState({ gender: '' as UserProfile['gender'], age: '' as UserProfile['age'] })
  const [isPublic, setIsPublic] = useState(false)
  const [activeTab, setActiveTab] = useState<'analysis' | 'history'>('analysis')
  const [deleteStep, setDeleteStep] = useState<'idle' | 'confirm'>('idle')

  const DIMS: { key: keyof Omit<AnalysisRecord, 'date' | 'details' | 'id' | 'userId' | 'featureScores' | 'imageDataUrl'>; label: string }[] = [
    { key: 'symmetry',         label: s_.symmetry },
    { key: 'facialThirds',     label: s_.facialThirds },
    { key: 'goldenRatio',      label: s_.goldenRatio },
    { key: 'fiveFifths',       label: s_.fiveFifths },
    { key: 'intercanthalRule', label: s_.intercanthalRule },
    { key: 'jawProportion',    label: s_.jawProportion },
    { key: 'lipHarmony',       label: s_.lipHarmony },
  ]

  function scoreLabel(v: number) {
    if (v === 0)  return '—'
    if (v >= 90)  return s_.exceptional
    if (v >= 80)  return s_.excellent
    if (v >= 70)  return s_.aboveAverage
    if (v >= 60)  return s_.average
    return s_.belowAverage
  }

  useEffect(() => {
    const p = loadProfile()
    if (!p) { navigate('/auth'); return }
    setProfile(p)
    setDraft({ gender: p.gender, age: p.age })
    setIsPublic(p.analysisPublic ?? false)
    setAnalysis(loadAnalysis())
    setHistory(loadUserAnalyses())
  }, [navigate])

  const saveEdit = () => {
    if (!profile) return
    const updated = { ...profile, gender: draft.gender, age: draft.age }
    saveProfile(updated)
    setProfile(updated)
    setEditing(false)
  }

  const cancelEdit = () => {
    if (!profile) return
    setDraft({ gender: profile.gender, age: profile.age })
    setEditing(false)
  }

  const togglePublic = () => {
    if (!profile) return
    const next = !isPublic
    const updated = { ...profile, analysisPublic: next }
    saveProfile(updated)
    setProfile(updated)
    setIsPublic(next)
  }

  const handleLogout = () => {
    logoutUser()
    navigate('/')
  }

  const handleDeleteAccount = () => {
    deleteAccount()
    navigate('/')
  }

  if (!profile) return null

  const overall = analysis?.overall ?? 0
  const word = overall > 0 ? scoreWord(overall, lang) : null

  return (
    <div className="aura-page profile-page" role="main" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* Topbar */}
      <header className="profile-topbar" role="banner">
        <Link to="/" className="profile-topbar__logo" style={{ textDecoration: 'none' }}>
          <span className="wordmark" style={{ fontSize: 18, letterSpacing: '0.28em' }}>AURA</span>
        </Link>
        <nav className="profile-topbar__nav" aria-label="Profile navigation">
          <Link to="/analysis" className="profile-topbar__link">{p_.newAnalysis}</Link>
          <Link to="/results" className="profile-topbar__link">{p_.viewResults}</Link>
          <LangToggle white />
          <button className="profile-topbar__link profile-topbar__logout" onClick={handleLogout} aria-label={p_.signOut}>
            <LogOut size={14} /> {p_.signOut}
          </button>
        </nav>
      </header>

      <div className="profile-body">
        {/* Sidebar */}
        <aside className="profile-sidebar" aria-label="User information">
          <div className="profile-avatar" aria-hidden="true">
            <User size={36} strokeWidth={1.2} />
          </div>
          <h2 className="profile-sidebar__name">{profile.name || 'User'}</h2>
          <p className="profile-sidebar__email">{profile.email}</p>
          <div className="profile-sidebar__meta">
            <Calendar size={11} aria-hidden="true" />
            <span>{p_.memberSince} {formatDate(profile.createdAt, lang)}</span>
          </div>

          <div className="profile-sidebar__divider" role="separator" />

          {/* Personal info */}
          <div className="profile-info-block">
            <div className="profile-info-block__header">
              <span className="profile-info-block__title">{p_.personalInfo}</span>
              {!editing
                ? <button className="profile-edit-btn" onClick={() => setEditing(true)} aria-label={p_.edit}>
                    <Edit2 size={11} aria-hidden="true" /> {p_.edit}
                  </button>
                : <div style={{ display: 'flex', gap: 6 }}>
                    <button className="profile-edit-btn profile-edit-btn--save" onClick={saveEdit} aria-label="Запази">
                      <Check size={11} />
                    </button>
                    <button className="profile-edit-btn profile-edit-btn--cancel" onClick={cancelEdit} aria-label="Откажи">
                      <X size={11} />
                    </button>
                  </div>
              }
            </div>

            <div className="profile-info-row">
              <span className="profile-info-row__label">{p_.gender}</span>
              {editing
                ? <select
                    className="profile-select"
                    value={draft.gender}
                    onChange={e => setDraft(d => ({ ...d, gender: e.target.value as UserProfile['gender'] }))}
                    aria-label={p_.gender}
                  >
                    <option value="">{p_.notSpecified}</option>
                    <option value="female">{p_.female}</option>
                    <option value="male">{p_.male}</option>
                    <option value="other">{p_.other}</option>
                  </select>
                : <span className="profile-info-row__val">
                    {profile.gender === 'female' ? p_.female
                      : profile.gender === 'male' ? p_.male
                      : profile.gender === 'other' ? p_.other
                      : <em>{p_.notSpecified}</em>}
                  </span>
              }
            </div>

            <div className="profile-info-row">
              <span className="profile-info-row__label">{p_.age}</span>
              {editing
                ? <input
                    className="profile-input"
                    type="number" min={10} max={100}
                    placeholder={p_.years}
                    value={draft.age === '' ? '' : String(draft.age)}
                    onChange={e => setDraft(d => ({ ...d, age: e.target.value === '' ? '' : parseInt(e.target.value) }))}
                    aria-label={p_.age}
                  />
                : <span className="profile-info-row__val">
                    {profile.age !== '' ? `${profile.age}${p_.years}` : <em>{p_.notSpecified}</em>}
                  </span>
              }
            </div>

            {(profile.gender || profile.age !== '') && (
              <p className="profile-info-note">{p_.calibrateNote}</p>
            )}
          </div>

          <div className="profile-sidebar__divider" role="separator" />

          {/* Visibility toggle */}
          <div>
            <button
              onClick={togglePublic}
              className="profile-visibility-btn"
              aria-pressed={isPublic}
              aria-label={isPublic ? p_.madePublic : p_.makePublic}
              style={{
                width: '100%', padding: '12px 14px', borderRadius: 12,
                background: isPublic ? 'oklch(0.40 0.18 145 / 0.10)' : 'rgba(0,0,0,0.04)',
                border: `1px solid ${isPublic ? 'oklch(0.40 0.18 145 / 0.35)' : 'var(--line)'}`,
                cursor: 'pointer', textAlign: 'left',
                display: 'flex', alignItems: 'center', gap: 10,
                transition: 'all .2s', fontFamily: 'var(--sans)',
              }}
            >
              {isPublic
                ? <Eye size={16} color="oklch(0.40 0.18 145)" aria-hidden="true" />
                : <EyeOff size={16} color="var(--ink-3)" aria-hidden="true" />
              }
              <div style={{ flex: 1 }}>
                <p style={{
                  fontSize: 13, fontWeight: 500,
                  color: isPublic ? 'oklch(0.40 0.18 145)' : 'var(--ink-2)',
                  marginBottom: 2,
                }}>
                  {isPublic ? p_.madePublic : p_.makePublic}
                </p>
                <p style={{ fontSize: 11, color: 'var(--ink-4)', fontFamily: 'var(--mono)' }}>
                  {p_.makePublicNote}
                </p>
              </div>
              {/* Toggle pill */}
              <div style={{
                width: 36, height: 20, borderRadius: 999, flexShrink: 0,
                background: isPublic ? 'oklch(0.40 0.18 145)' : 'rgba(0,0,0,0.15)',
                position: 'relative', transition: 'background .2s',
              }}>
                <div style={{
                  position: 'absolute', top: 3, left: isPublic ? 18 : 3,
                  width: 14, height: 14, borderRadius: '50%',
                  background: '#fff', transition: 'left .2s',
                  boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
                }} />
              </div>
            </button>
          </div>
          {/* GDPR: Delete account (Gemini #4 — Right to be forgotten) */}
          <div className="profile-sidebar__divider" role="separator" />
          <div>
            {deleteStep === 'idle' ? (
              <button
                onClick={() => setDeleteStep('confirm')}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: 10,
                  background: 'transparent',
                  border: '1px solid var(--line)',
                  cursor: 'pointer', textAlign: 'left',
                  display: 'flex', alignItems: 'center', gap: 8,
                  fontFamily: 'var(--sans)', fontSize: 13,
                  color: 'var(--ink-3)', transition: 'all .2s',
                }}
              >
                <Trash2 size={13} aria-hidden="true" />
                {tr.deleteAccount.button}
              </button>
            ) : (
              <div style={{
                padding: '14px 16px', borderRadius: 12,
                background: 'oklch(0.50 0.22 30 / 0.06)',
                border: '1px solid oklch(0.50 0.22 30 / 0.25)',
              }}>
                <p style={{ fontSize: 13, fontWeight: 500, color: 'oklch(0.40 0.22 30)', marginBottom: 4 }}>
                  {tr.deleteAccount.confirmTitle}
                </p>
                <p style={{ fontSize: 12, color: 'var(--ink-3)', marginBottom: 14, lineHeight: 1.5 }}>
                  {tr.deleteAccount.confirmDesc}
                </p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={handleDeleteAccount}
                    style={{
                      flex: 1, padding: '8px 0', borderRadius: 8, border: 'none',
                      background: 'oklch(0.50 0.22 30)', color: '#fff',
                      cursor: 'pointer', fontSize: 12, fontFamily: 'var(--sans)', fontWeight: 500,
                    }}
                  >
                    {tr.deleteAccount.confirmBtn}
                  </button>
                  <button
                    onClick={() => setDeleteStep('idle')}
                    style={{
                      flex: 1, padding: '8px 0', borderRadius: 8,
                      border: '1px solid var(--line)', background: 'transparent',
                      cursor: 'pointer', fontSize: 12, fontFamily: 'var(--sans)',
                      color: 'var(--ink-2)',
                    }}
                  >
                    {tr.deleteAccount.cancelBtn}
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Main */}
        <main className="profile-main">
          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 24 }} role="tablist">
            {[
              { id: 'analysis', label: p_.latestAnalysis },
              { id: 'history',  label: p_.myAnalyses },
            ].map(tab => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => setActiveTab(tab.id as 'analysis' | 'history')}
                style={{
                  padding: '8px 18px', borderRadius: 999, border: 'none', cursor: 'pointer',
                  fontSize: 14, fontFamily: 'var(--sans)', transition: 'all .2s',
                  background: activeTab === tab.id ? 'rgba(0,0,0,0.08)' : 'transparent',
                  color: activeTab === tab.id ? 'var(--ink)' : 'var(--ink-3)',
                  fontWeight: activeTab === tab.id ? 500 : 400,
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Analysis tab */}
          {activeTab === 'analysis' && (
            <>
              {/* Score card */}
              <div className="profile-score-card" role="region" aria-label={p_.latestAnalysis}>
                <div className="profile-score-card__left">
                  <p className="profile-score-card__eyebrow">
                    <BarChart2 size={11} aria-hidden="true" /> {p_.latestAnalysis}
                  </p>
                  <ScoreRing value={overall} />

                  {/* Spotify word */}
                  {word && (
                    <div style={{
                      fontFamily: 'var(--serif)', fontSize: 22, fontStyle: 'italic',
                      color: scoreColor(overall), textAlign: 'center',
                    }}>
                      {word}
                    </div>
                  )}

                  {overall > 0 && (
                    <p className="profile-score-card__label" style={{ color: scoreColor(overall) }}>
                      {scoreLabel(overall)}
                    </p>
                  )}
                  {analysis && (
                    <p className="profile-score-card__date">{p_.analysedOn} {formatDate(analysis.date, lang)}</p>
                  )}
                  {!analysis && (
                    <p className="profile-score-card__empty">{p_.noAnalysis}</p>
                  )}
                </div>

                <div className="profile-score-card__right">
                  {/* Feature scores */}
                  {analysis?.featureScores?.length > 0 && (
                    <div style={{ marginBottom: 20 }}>
                      <p style={{
                        fontSize: 11, fontFamily: 'var(--mono)', letterSpacing: '0.14em',
                        textTransform: 'uppercase', color: 'var(--ink-3)', marginBottom: 12,
                      }}>
                        {s_.featureBreakdown}
                      </p>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                        {analysis.featureScores.map(f => (
                          <div key={f.id} style={{
                            textAlign: 'center', padding: '10px 8px', borderRadius: 10,
                            background: f.rank === 'top' ? 'oklch(0.40 0.18 145 / 0.08)'
                              : f.rank === 'low' ? 'oklch(0.50 0.22 30 / 0.06)'
                              : 'rgba(0,0,0,0.03)',
                            border: `1px solid ${
                              f.rank === 'top' ? 'oklch(0.40 0.18 145 / 0.25)'
                              : f.rank === 'low' ? 'oklch(0.50 0.22 30 / 0.20)'
                              : 'var(--line)'}`,
                          }}>
                            <div style={{
                              fontFamily: 'var(--serif)', fontSize: 22, lineHeight: 1,
                              color: f.rank === 'top' ? 'oklch(0.40 0.18 145)'
                                : f.rank === 'low' ? 'oklch(0.50 0.22 30)'
                                : 'var(--ink)',
                            }}>
                              {(f.score / 10).toFixed(1)}
                            </div>
                            <div style={{ fontSize: 10, color: 'var(--ink-3)', fontFamily: 'var(--mono)', marginTop: 3, letterSpacing: '0.06em' }}>
                              {lang === 'bg' ? f.label : f.labelEn}
                            </div>
                            {f.rank && (
                              <div style={{ fontSize: 9, marginTop: 2, color: f.rank === 'top' ? 'oklch(0.40 0.18 145)' : 'oklch(0.50 0.22 30)', fontFamily: 'var(--mono)' }}>
                                {f.rank === 'top' ? '★ BEST' : '↓ WEAK'}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dimension bars */}
                  {DIMS.map(({ key, label }) => {
                    const val = analysis ? (analysis[key] as number) : 0
                    return (
                      <div key={key} className="profile-dim">
                        <div className="profile-dim__row">
                          <span className="profile-dim__label">{label}</span>
                          <span className="profile-dim__val" style={{ color: scoreColor(val) }}>
                            {val > 0 ? val : '—'}
                          </span>
                        </div>
                        <div className="profile-dim__track">
                          <div className="profile-dim__fill" style={{ width: `${val}%`, background: scoreColor(val), opacity: val === 0 ? 0 : 0.8 }} />
                        </div>
                        {analysis?.details?.[key] && (
                          <p className="profile-dim__detail">{analysis.details[key]}</p>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Public visibility CTA */}
              {analysis && !isPublic && (
                <div className="glass" style={{ borderRadius: 16, padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                  <div>
                    <p style={{ fontSize: 15, fontWeight: 500, marginBottom: 3 }}>
                      {p_.makePublic}
                    </p>
                    <p style={{ fontSize: 13, color: 'var(--ink-3)' }}>{p_.makePublicNote}</p>
                  </div>
                  <button onClick={togglePublic} className="btn btn--ghost" style={{ height: 40, fontSize: 14 }}>
                    <Eye size={15} aria-hidden="true" /> Активирай
                  </button>
                </div>
              )}

              {/* CTA */}
              <div className="profile-cta">
                <Link to="/analysis" className="profile-cta__btn">
                  {analysis ? p_.runNew : p_.startFirst}
                </Link>
                {analysis && <p className="profile-cta__note">{p_.updateNote}</p>}
              </div>
            </>
          )}

          {/* History tab */}
          {activeTab === 'history' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} role="feed" aria-label="Моите анализи">
              {history.length === 0 && (
                <div className="glass" style={{ borderRadius: 20, padding: '40px 28px', textAlign: 'center' }}>
                  <p style={{ fontSize: 16, color: 'var(--ink-3)' }}>{p_.noAnalysis}</p>
                  <Link to="/analysis">
                    <button className="btn btn--primary" style={{ marginTop: 20 }}>
                      {p_.startFirst} →
                    </button>
                  </Link>
                </div>
              )}
              {history.map((rec, i) => {
                const w = scoreWord(rec.overall, lang)
                return (
                  <article key={rec.id} className="glass" style={{ borderRadius: 18, padding: '20px 24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                      {/* Index */}
                      <div style={{
                        width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                        background: i === 0 ? 'oklch(0.48 0.26 295 / 0.10)' : 'rgba(0,0,0,0.05)',
                        border: `1px solid ${i === 0 ? 'oklch(0.48 0.26 295 / 0.30)' : 'var(--line)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 13, fontFamily: 'var(--mono)', color: 'var(--ink-3)',
                      }}>
                        #{i + 1}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: 13, color: 'var(--ink-3)', fontFamily: 'var(--mono)' }}>
                          {formatDate(rec.date, lang)}
                        </p>
                        <p style={{ fontSize: 16, color: 'var(--ink)', marginTop: 2 }}>
                          {w}
                        </p>
                      </div>
                      {/* Score */}
                      <div style={{ textAlign: 'right' }}>
                        <div className="serif" style={{ fontSize: 36, lineHeight: 1, color: scoreColor(rec.overall) }}>
                          {rec.overall}
                        </div>
                        <div className="mono" style={{ fontSize: 10, color: 'var(--ink-3)' }}>/ 100</div>
                      </div>
                    </div>

                    {/* Feature pills */}
                    {rec.featureScores?.length > 0 && (
                      <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                        {rec.featureScores.map(f => (
                          <span key={f.id} style={{
                            padding: '3px 10px', borderRadius: 999, fontSize: 12,
                            background: f.rank === 'top' ? 'oklch(0.40 0.18 145 / 0.10)' : 'rgba(0,0,0,0.04)',
                            border: `1px solid ${f.rank === 'top' ? 'oklch(0.40 0.18 145 / 0.25)' : 'var(--line)'}`,
                            color: f.rank === 'top' ? 'oklch(0.40 0.18 145)' : 'var(--ink-3)',
                            fontFamily: 'var(--mono)',
                          }}>
                            {lang === 'bg' ? f.label : f.labelEn} {(f.score / 10).toFixed(1)}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                )
              })}

              <div style={{ textAlign: 'center', marginTop: 8 }}>
                <Link to="/analysis">
                  <button className="btn btn--primary">{p_.runNew}</button>
                </Link>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
