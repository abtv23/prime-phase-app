import { useState, useCallback, useRef, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Upload, RotateCcw, ChevronRight, CheckCircle2 } from 'lucide-react'
import FaceCanvas from '../components/analysis/FaceCanvas'
import LandmarkStepper from '../components/analysis/LandmarkStepper'
import ScorePanel from '../components/analysis/ScorePanel'
import Button from '../components/ui/Button'
import { LANDMARKS, GROUP_COLOR, GROUP_LABEL, calculateScores } from '../utils/scoring'
import type { Point, ScoreResult } from '../utils/scoring'
import { loadProfile, saveProfile, saveAnalysis, canRunAnalysis, getCurrentUserId } from '../utils/store'
import type { UserProfile } from '../utils/store'
import LangToggle from '../components/ui/LangToggle'
import { useLang } from '../i18n/useLang'
import { checkUploadRateLimit, stripExifAndCreateUrl } from '../utils/rateLimiter'

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png']
const MAX_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

type Stage = 'upload' | 'mark' | 'result'

export default function AnalysisPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const paymentSuccess = searchParams.get('payment') === 'success'

  const dismissPaymentBanner = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('payment')
    setSearchParams(next, { replace: true })
  }

  const [stage, setStage]           = useState<Stage>('upload')
  const [imageUrl, setImageUrl]     = useState('')
  const [points, setPoints]         = useState<Record<string, Point>>({})
  const [activeIndex, setActiveIndex] = useState(0)
  const [scores, setScores]         = useState<ScoreResult | null>(null)
  const [detectFailed, setDetectFailed] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)
  const blobUrlRef = useRef<string>('')

  // Revoke the current blob URL to free memory and clear ephemeral image data
  const revokeCurrent = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current)
      blobUrlRef.current = ''
    }
  }

  // Revoke on unmount
  useEffect(() => () => revokeCurrent(), [])

  // Profile info state
  const storedProfile = loadProfile()
  const [profileDraft, setProfileDraft] = useState({
    gender: storedProfile?.gender ?? '' as UserProfile['gender'],
    age: storedProfile?.age ?? '' as UserProfile['age'],
  })
  const [ageText, setAgeText] = useState(storedProfile?.age ? String(storedProfile.age) : '')
  const profileComplete = profileDraft.gender !== '' && profileDraft.age !== ''

  const { tr } = useLang()
  const an = tr.analysis

  const saveProfileDraft = () => {
    const p = loadProfile()
    if (p) saveProfile({ ...p, gender: profileDraft.gender, age: profileDraft.age })
  }

  const startWithFile = async (file: File) => {
    setUploadError('')

    // Auth + plan gate before validation
    if (!getCurrentUserId()) {
      window.location.href = '/auth?mode=register&next=/analysis'
      return
    }
    const access = canRunAnalysis()
    if (!access.allowed) {
      setUploadError(
        access.reason === 'limit_reached'
          ? 'Достигна безплатния лимит. Вземи пълния анализ за 4.99 EUR.'
          : 'Влез в профила си, за да продължиш.'
      )
      return
    }

    // Input validation: file type (Gemini #10)
    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError(tr.uploadError.invalidType)
      return
    }
    // Input validation: file size (Gemini #10)
    if (file.size > MAX_SIZE_BYTES) {
      setUploadError(tr.uploadError.tooLarge)
      return
    }
    // Rate limiting (Gemini #9)
    const rate = checkUploadRateLimit()
    if (!rate.allowed) {
      setUploadError(tr.uploadError.rateLimited)
      return
    }

    try {
      revokeCurrent()
      // Strip EXIF/PII metadata via canvas redraw (Gemini #3)
      const cleanUrl = await stripExifAndCreateUrl(file)
      blobUrlRef.current = cleanUrl
      setImageUrl(cleanUrl)
      setStage('mark')
      setPoints({})
      setActiveIndex(0)
      setDetectFailed(false)
    } catch {
      setUploadError('Грешка при зареждане на файла. Опитай с друга снимка.')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) startWithFile(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (file) startWithFile(file)
  }

  // Auto-detection complete — all 28 landmarks estimated; start review at index 0
  const handleAutoDetect = useCallback((detected: Record<string, Point>) => {
    setPoints(detected)
    setActiveIndex(0)
  }, [])

  const handleDetectFailed = useCallback(() => {
    setDetectFailed(true)
  }, [])

  const handlePointSet = useCallback((id: string, point: Point) => {
    setPoints(prev => ({ ...prev, [id]: point }))
  }, [])

  const handlePointMove = useCallback((id: string, point: Point) => {
    setPoints(prev => ({ ...prev, [id]: point }))
  }, [])

  const handleCalculate = () => {
    if (Object.keys(points).length < LANDMARKS.length) return
    saveProfileDraft()
    const result = calculateScores(points, profileDraft.gender, profileDraft.age)
    setScores(result)
    saveAnalysis({ ...result, date: new Date().toISOString() })
    setStage('result')
  }

  const handleReset = () => {
    revokeCurrent() // Ephemeral storage: free image from memory (Gemini #1)
    setStage('upload'); setImageUrl(''); setPoints({})
    setActiveIndex(0); setScores(null); setDetectFailed(false)
    setUploadError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  const placed    = new Set(Object.keys(points))
  const allPlaced = placed.size >= LANDMARKS.length
  const stages: Stage[] = ['upload', 'mark', 'result']
  const stepLabels = [an.upload, an.markPoints, an.results]
  const activeLm = activeIndex < LANDMARKS.length ? LANDMARKS[activeIndex] : null

  return (
    <div className="aura-page analysis-page" style={{ position: 'relative', overflow: 'hidden' }}>
      {/* ── Payment success banner ─────────────────────────────── */}
      {paymentSuccess && (
        <div role="status" style={{
          position: 'fixed', top: 16, left: '50%', transform: 'translateX(-50%)',
          zIndex: 2000, display: 'flex', alignItems: 'center', gap: 10,
          background: 'oklch(0.28 0.08 145)', border: '1px solid oklch(0.40 0.18 145 / 0.5)',
          borderRadius: 12, padding: '12px 20px', boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
          fontSize: 14, color: '#fff', whiteSpace: 'nowrap',
        }}>
          <CheckCircle2 size={16} color="oklch(0.65 0.22 145)" />
          Плащането е успешно! Пълният анализ е активиран.
          <button onClick={dismissPaymentBanner} style={{
            marginLeft: 8, background: 'none', border: 'none', cursor: 'pointer',
            color: 'rgba(255,255,255,0.55)', fontSize: 18, lineHeight: 1,
          }}>×</button>
        </div>
      )}

      {/* ── Top bar ────────────────────────────────────────────── */}
      <div className="analysis-topbar">
        <Link to="/" className="analysis-topbar__logo" style={{ textDecoration: 'none' }}>
          <span className="wordmark" style={{ fontSize: 18, letterSpacing: '0.28em' }}>AURA</span>
        </Link>
        <div className="analysis-topbar__steps">
          {stepLabels.map((lbl, i) => (
            <span key={lbl} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className={`analysis-topbar__step${stages.indexOf(stage) === i ? ' analysis-topbar__step--active' : stages.indexOf(stage) > i ? ' analysis-topbar__step--done' : ''}`}>
                {lbl}
              </span>
              {i < 2 && <ChevronRight size={12} />}
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <LangToggle />
          <button className="analysis-topbar__reset" onClick={handleReset}>
            <RotateCcw size={12} /> {an.reset}
          </button>
        </div>
      </div>

      {/* ── Upload stage ───────────────────────────────────────── */}
      {stage === 'upload' && (
        <div className="analysis-body analysis-upload">
          <div style={{ width: '100%', maxWidth: 480, display: 'flex', flexDirection: 'column', gap: 16, position: 'relative', zIndex: 1 }}>

            {/* Profile info card */}
            {!profileComplete && (
              <div className="glass" style={{ padding: '20px 24px' }}>
                <p style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--ink-3)', marginBottom: 12 }}>
                  {an.requiredBefore}
                </p>
                <p style={{ fontSize: 13, color: 'var(--ink-2)', marginBottom: 16, lineHeight: 1.6 }}>
                  {an.requiredDesc}
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-3)' }}>{an.gender}</label>
                    <select
                      className="field__input"
                      value={profileDraft.gender}
                      onChange={e => setProfileDraft(d => ({ ...d, gender: e.target.value as UserProfile['gender'] }))}
                    >
                      <option value="">{an.genderSelect}</option>
                      <option value="female">{an.female}</option>
                      <option value="male">{an.male}</option>
                      <option value="other">{an.other}</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <label style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-3)' }}>{an.age}</label>
                    <input
                      className="field__input"
                      type="number" min={10} max={100}
                      placeholder={an.agePlaceholder}
                      value={ageText}
                      onChange={e => setAgeText(e.target.value)}
                      onBlur={() => {
                        const n = parseInt(ageText)
                        const val = isNaN(n) ? '' : n
                        setProfileDraft(d => ({ ...d, age: val as UserProfile['age'] }))
                      }}
                    />
                  </div>
                </div>
              </div>
            )}

            {profileComplete && (
              <div className="glass" style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ade80', flexShrink: 0 }} />
                  <p style={{ fontSize: 11, color: 'var(--ink-2)' }}>
                    {an.calibrated(
                      profileDraft.gender === 'female' ? an.female : profileDraft.gender === 'male' ? an.male : an.other,
                      profileDraft.age
                    )}
                  </p>
                </div>
                <button onClick={() => { setProfileDraft({ gender: '' as UserProfile['gender'], age: '' }); setAgeText('') }} style={{ fontSize: 10, color: 'var(--ink-3)', background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'underline' }}>{an.change}</button>
              </div>
            )}

            {/* Upload error */}
            {uploadError && (
              <div role="alert" style={{
                padding: '12px 16px', borderRadius: 10,
                background: 'oklch(0.50 0.22 30 / 0.07)',
                border: '1px solid oklch(0.50 0.22 30 / 0.25)',
                fontSize: 13, color: 'oklch(0.40 0.22 30)',
              }}>
                {uploadError}
              </div>
            )}

            {/* Drop zone */}
            <div
              className={`analysis-upload__zone${!profileComplete ? ' analysis-upload__zone--locked' : ''}`}
              onDrop={profileComplete ? handleDrop : undefined}
              onDragOver={profileComplete ? e => e.preventDefault() : undefined}
              onClick={profileComplete ? () => fileRef.current?.click() : undefined}
            >
              <div className="analysis-upload__icon"><Upload size={20} /></div>
              <h2 className="analysis-upload__title">{an.uploadTitle}</h2>
              <p className="analysis-upload__desc">{an.uploadDesc}</p>
              {profileComplete
                ? <button className="btn btn--ghost" style={{ marginTop: 8 }}>{an.chooseFile}</button>
                : <p style={{ fontSize: 11, color: 'var(--ink-4)' }}>{an.fillFirst}</p>
              }
              <p className="analysis-upload__note">{an.dragDrop}</p>
            </div>
          </div>
          <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" style={{ display: 'none' }} onChange={handleFileChange} />
        </div>
      )}

      {/* ── Mark stage ─────────────────────────────────────────── */}
      {stage === 'mark' && (
        <div className="analysis-body" style={{ flex: 1, display: 'flex', overflow: 'hidden', height: 'calc(100vh - 56px)', alignItems: 'stretch' }}>

          {/* Sidebar */}
          <div className="analysis-sidebar">
            <div className="analysis-sidebar__head">
              <p className="analysis-sidebar__head-label">{an.landmarks}</p>
              <p className="analysis-sidebar__head-count">{an.placed(placed.size, LANDMARKS.length)}</p>
              {activeLm && (
                <p className="analysis-sidebar__head-hint">
                  → {activeLm.shortLabel}: {activeLm.description}
                </p>
              )}
            </div>
            <div className="analysis-sidebar__list">
              <LandmarkStepper activeIndex={activeIndex} placed={placed} onJumpTo={setActiveIndex} />
            </div>
            <div className="analysis-sidebar__foot">
              <Button onClick={handleCalculate} disabled={!allPlaced} fullWidth size="sm">
                {an.calculateScore}
              </Button>
              {!allPlaced && (
                <p className="analysis-sidebar__remaining">{an.remaining(LANDMARKS.length - placed.size)}</p>
              )}
            </div>
          </div>

          {/* Canvas + floating popup */}
          <div className="analysis-canvas" style={{ flex: 1, position: 'relative' }}>
            <FaceCanvas
              imageUrl={imageUrl}
              points={points}
              activeIndex={activeIndex}
              onPointSet={handlePointSet}
              onPointMove={handlePointMove}
              onAutoDetect={handleAutoDetect}
              onDetectFailed={handleDetectFailed}
            />

            {/* ── Floating landmark info popup ──────────────────── */}
            {activeLm && (
              <div style={{
                position: 'absolute',
                top: 16,
                right: 16,
                width: 224,
                background: 'rgba(16, 16, 16, 0.86)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
                border: '1px solid rgba(255,255,255,0.09)',
                borderRadius: 10,
                padding: '14px 16px',
                zIndex: 20,
                color: '#fff',
                fontFamily: 'Inter, sans-serif',
                boxShadow: '0 8px 32px rgba(0,0,0,0.35)',
              }}>
                {/* Group + counter */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 10 }}>
                  <span style={{
                    width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
                    background: GROUP_COLOR[activeLm.group],
                  }} />
                  <span style={{
                    fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase',
                    color: GROUP_COLOR[activeLm.group], fontWeight: 600,
                  }}>
                    {GROUP_LABEL[activeLm.group]}
                  </span>
                  <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.32)', marginLeft: 'auto' }}>
                    {activeIndex + 1} / {LANDMARKS.length}
                  </span>
                </div>

                {/* Name */}
                <div style={{ marginBottom: 6 }}>
                  <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.45)', marginRight: 6 }}>
                    {activeLm.shortLabel}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>
                    {activeLm.label}
                  </span>
                </div>

                {/* Description */}
                <p style={{
                  fontSize: 11,
                  color: 'rgba(255,255,255,0.58)',
                  lineHeight: 1.65,
                  marginBottom: 10,
                }}>
                  {activeLm.description}
                </p>

                {/* Status */}
                <div style={{
                  fontSize: 10,
                  color: placed.has(activeLm.id)
                    ? 'rgba(74,222,128,0.9)'
                    : 'rgba(255,200,80,0.9)',
                  marginBottom: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                }}>
                  <span style={{ fontSize: 8 }}>{placed.has(activeLm.id) ? '●' : '○'}</span>
                  {placed.has(activeLm.id)
                    ? 'Point placed — click or drag to adjust'
                    : 'Click on the image to place this point'}
                </div>

                {/* Navigation buttons */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => setActiveIndex(i => Math.max(0, i - 1))}
                    disabled={activeIndex === 0}
                    style={{
                      flex: 1, padding: '7px 0',
                      background: 'rgba(255,255,255,0.07)',
                      border: '1px solid rgba(255,255,255,0.13)',
                      color: '#fff', borderRadius: 5, fontSize: 11,
                      cursor: activeIndex === 0 ? 'not-allowed' : 'pointer',
                      opacity: activeIndex === 0 ? 0.35 : 1,
                    }}
                  >
                    ← Back
                  </button>
                  <button
                    onClick={() => {
                      if (activeIndex >= LANDMARKS.length - 1 && allPlaced) {
                        handleCalculate()
                      } else {
                        setActiveIndex(i => Math.min(LANDMARKS.length - 1, i + 1))
                      }
                    }}
                    style={{
                      flex: 2, padding: '7px 0',
                      background: GROUP_COLOR[activeLm.group],
                      border: 'none', color: '#fff', borderRadius: 5,
                      fontSize: 11, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    {activeIndex >= LANDMARKS.length - 1
                      ? (allPlaced ? an.calculate : 'Finish →')
                      : 'Next →'}
                  </button>
                </div>

                {/* Progress bar */}
                <div style={{
                  marginTop: 12,
                  height: 2,
                  background: 'rgba(255,255,255,0.1)',
                  borderRadius: 2,
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${((activeIndex + 1) / LANDMARKS.length) * 100}%`,
                    background: GROUP_COLOR[activeLm.group],
                    transition: 'width 0.2s ease',
                  }} />
                </div>
              </div>
            )}

            {/* Bottom hint bar */}
            <div className="analysis-canvas__hint">
              {allPlaced
                ? <>{an.allPlaced} <button onClick={handleCalculate}>{an.calculate}</button></>
                : detectFailed
                  ? <>{an.noFace} <strong>{activeLm?.label}</strong></>
                  : placed.has(activeLm?.id ?? '')
                    ? <>{an.reposition} <strong>{activeLm?.label}</strong></>
                    : <>{an.clickPlace} <strong>{activeLm?.label}</strong></>
              }
            </div>
          </div>
        </div>
      )}

      {/* ── Result stage ───────────────────────────────────────── */}
      {stage === 'result' && scores && (
        <div className="analysis-body" style={{ flex: 1, display: 'flex', overflow: 'hidden', height: 'calc(100vh - 56px)', alignItems: 'stretch' }}>
          <div className="analysis-canvas" style={{ flex: 1, position: 'relative' }}>
            <FaceCanvas
              imageUrl={imageUrl}
              points={points}
              activeIndex={LANDMARKS.length}
              onPointSet={() => {}}
              onPointMove={() => {}}
            />
          </div>
          <ScorePanel scores={scores} imageUrl={imageUrl} onReset={handleReset} />
        </div>
      )}
    </div>
  )
}
