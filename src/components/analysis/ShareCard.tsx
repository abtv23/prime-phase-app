import { useState, useRef } from 'react'
import QRCode from 'qrcode'
import type { ScoreResult } from '../../utils/scoring'
import { scoreWord } from '../../utils/scoring'
import { useLang } from '../../i18n/useLang'

const SITE_URL = 'https://aura.app/?utm_source=instagram&utm_medium=story&utm_campaign=share'

interface ShareCardProps {
  scores: ScoreResult
  imageUrl: string
  onClose: () => void
}

async function drawShareCard(
  canvas: HTMLCanvasElement,
  imageUrl: string,
  overall: number,
  word: string
): Promise<void> {
  const W = 1080
  const H = 1920
  canvas.width  = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0,   '#0d0c18')
  bg.addColorStop(0.4, '#110f22')
  bg.addColorStop(1,   '#1a0a30')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Ambient glow blobs
  const drawBlob = (x: number, y: number, r: number, rgb: string, alpha: number) => {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, `rgba(${rgb}, ${alpha})`)
    grad.addColorStop(1, 'transparent')
    ctx.fillStyle = grad
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
  }
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  drawBlob(200,  300, 500, '120, 50, 200', 0.35)
  drawBlob(900,  600, 600, '80,  40, 180', 0.25)
  drawBlob(540, 1600, 700, '100, 30, 160', 0.30)
  ctx.restore()

  // Subtle grid
  ctx.save()
  ctx.strokeStyle = 'rgba(255,255,255,0.025)'
  ctx.lineWidth = 1
  for (let y = 0; y < H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke() }
  for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke() }
  ctx.restore()

  // Load and draw user photo — circular crop
  await new Promise<void>((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      const cx = W / 2
      const cy = H * 0.38
      const radius = 300

      // Glow ring
      const ringGrad = ctx.createRadialGradient(cx, cy, radius - 20, cx, cy, radius + 80)
      ringGrad.addColorStop(0, 'rgba(150, 80, 255, 0.55)')
      ringGrad.addColorStop(1, 'transparent')
      ctx.fillStyle = ringGrad
      ctx.beginPath(); ctx.arc(cx, cy, radius + 80, 0, Math.PI * 2); ctx.fill()

      // Photo circle
      ctx.save()
      ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.clip()
      const ar = img.width / img.height
      let dw = radius * 2, dh = radius * 2
      if (ar > 1) { dw = dh * ar } else { dh = dw / ar }
      ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh)
      ctx.restore()

      // Ring outline
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'
      ctx.lineWidth = 4
      ctx.beginPath(); ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2); ctx.stroke()

      resolve()
    }
    img.onerror = () => resolve()
    img.src = imageUrl
  })

  const cx = W / 2
  ctx.textAlign = 'center'

  // Ghost word watermark
  ctx.fillStyle = 'rgba(255,255,255,0.06)'
  ctx.font = `bold 200px serif`
  ctx.fillText(word, cx, H * 0.73)

  // Score word
  const textGrad = ctx.createLinearGradient(0, H * 0.60, 0, H * 0.70)
  textGrad.addColorStop(0, '#ffffff')
  textGrad.addColorStop(1, 'rgba(200,160,255,0.8)')
  ctx.fillStyle = textGrad
  ctx.font = `bold 90px serif`
  ctx.fillText(word, cx, H * 0.67)

  // Score number
  ctx.fillStyle = '#ffffff'
  ctx.font = `150px serif`
  ctx.fillText(String(overall), cx, H * 0.80)

  // / 100
  ctx.fillStyle = 'rgba(255,255,255,0.38)'
  ctx.font = `36px sans-serif`
  ctx.fillText('/ 100', cx, H * 0.845)

  // AURA wordmark
  ctx.fillStyle = 'rgba(255,255,255,0.88)'
  ctx.font = `48px serif`
  ctx.fillText('AURA', cx, 110)

  // ── QR code section ─────────────────────────────────────────────────
  const QR_SIZE = 200
  const qrCanvas = document.createElement('canvas')
  await QRCode.toCanvas(qrCanvas, SITE_URL, {
    width: QR_SIZE,
    margin: 1,
    color: { dark: '#ffffff', light: '#00000000' },
  })

  // QR background pill
  const qrX = cx - QR_SIZE / 2 - 20
  const qrY = H - 380
  const pillW = QR_SIZE + 40
  const pillH = QR_SIZE + 80

  ctx.save()
  ctx.fillStyle = 'rgba(255,255,255,0.07)'
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 1
  const r = 20
  ctx.beginPath()
  ctx.roundRect(qrX, qrY, pillW, pillH, r)
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  // Draw QR
  ctx.drawImage(qrCanvas, cx - QR_SIZE / 2, qrY + 12, QR_SIZE, QR_SIZE)

  // Label below QR
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.font = `26px sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText('Скенирай за пълен анализ', cx, qrY + pillH - 16)

  // Bottom tagline
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  ctx.font = `24px sans-serif`
  ctx.fillText('aura.app · Facial Analysis', cx, H - 48)
}

export function ShareCardModal({ scores, imageUrl, onClose }: ShareCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { lang, tr } = useLang()
  const s = tr.scores
  const word = scoreWord(scores.overall, lang)
  const [generated, setGenerated] = useState(false)
  const [loading, setLoading] = useState(false)

  const generate = async () => {
    if (!canvasRef.current || loading) return
    setLoading(true)
    await drawShareCard(canvasRef.current, imageUrl, scores.overall, word)
    setGenerated(true)
    setLoading(false)
  }

  const download = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `aura-score-${scores.overall}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const shareNative = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.toBlob(async (blob) => {
      if (!blob) { download(); return }
      const file = new File([blob], `aura-score-${scores.overall}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: `AURA Score: ${scores.overall}`,
            text: `${word} · ${scores.overall}/100 — aura.app`,
          })
        } catch { /* cancelled */ }
      } else {
        download()
      }
    }, 'image/png')
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={s.shareAnalysis}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.72)',
        backdropFilter: 'blur(12px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        background: 'var(--bg)', borderRadius: 24,
        padding: 32, maxWidth: 440, width: '100%',
        border: '1px solid var(--line)',
        boxShadow: '0 40px 80px rgba(0,0,0,0.4)',
        position: 'relative',
      }}>
        <button
          onClick={onClose}
          aria-label="Затвори"
          style={{
            position: 'absolute', top: 16, right: 16,
            background: 'rgba(0,0,0,0.07)', border: '1px solid var(--line)',
            borderRadius: '50%', width: 36, height: 36, cursor: 'pointer',
            fontSize: 18, color: 'var(--ink-2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}
        >×</button>

        <h2 className="serif" style={{ fontSize: 30, marginBottom: 6 }}>
          {s.shareAnalysis}
        </h2>
        <p style={{ fontSize: 15, color: 'var(--ink-3)', marginBottom: 22, lineHeight: 1.5 }}>
          Branded карта за Instagram Stories · 9:16 portrait
        </p>

        {/* Preview */}
        <div style={{
          aspectRatio: '9/16', background: '#0d0c18', borderRadius: 16,
          overflow: 'hidden', marginBottom: 20, position: 'relative',
          border: '1px solid rgba(255,255,255,0.08)',
        }}>
          <canvas
            ref={canvasRef}
            style={{ width: '100%', height: '100%', display: 'block' }}
            aria-label="Share card preview"
          />
          {!generated && (
            <div style={{
              position: 'absolute', inset: 0,
              background: 'linear-gradient(160deg, #0d0c18, #1a0a30)',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
              gap: 12, padding: 32,
            }}>
              <div style={{
                width: 80, height: 80, borderRadius: '50%',
                background: 'rgba(120,60,200,0.3)', border: '2px solid rgba(150,80,255,0.3)',
                marginBottom: 8,
              }} />
              <div style={{
                fontFamily: 'var(--serif)', fontSize: 64, lineHeight: 1,
                background: 'linear-gradient(180deg, #fff, rgba(200,160,255,0.7))',
                WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
              }}>
                {scores.overall}
              </div>
              <div style={{
                fontFamily: 'var(--serif)', fontSize: 22,
                color: 'rgba(255,255,255,0.5)', letterSpacing: '0.08em',
              }}>
                {word}
              </div>
              <div style={{
                fontFamily: 'var(--serif)', fontSize: 18, marginTop: 8,
                letterSpacing: '0.3em', color: 'rgba(255,255,255,0.35)',
              }}>
                AURA
              </div>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
          {!generated ? (
            <button onClick={generate} disabled={loading} className="btn btn--primary btn--full">
              {loading ? 'Генериране...' : '✦ Генерирай карта'}
            </button>
          ) : (
            <>
              <button onClick={shareNative} className="btn btn--primary btn--full">
                ↑ Сподели (Instagram / WhatsApp / TikTok)
              </button>
              <button onClick={download} className="btn btn--ghost btn--full">
                ↓ {s.downloadCard}
              </button>
            </>
          )}
        </div>

        <p style={{ fontSize: 12, color: 'var(--ink-4)', marginTop: 14, textAlign: 'center', fontFamily: 'var(--mono)', letterSpacing: '0.04em' }}>
          1080×1920px PNG · оптимизирано за Stories
        </p>
      </div>
    </div>
  )
}
