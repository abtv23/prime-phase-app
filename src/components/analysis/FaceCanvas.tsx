import { useRef, useEffect, useCallback, useState } from 'react'
import type { Point } from '../../utils/scoring'
import { LANDMARKS, GROUP_COLOR } from '../../utils/scoring'
import { detectFaceLandmarks, FACE_API_IDX, estimateMissingLandmarks } from '../../utils/faceDetection'

interface FaceCanvasProps {
  imageUrl: string
  points: Record<string, Point>         // stored in natural image px coords
  activeIndex: number
  onPointSet: (id: string, point: Point) => void
  onPointMove: (id: string, point: Point) => void
  onAutoDetect?: (points: Record<string, Point>) => void
  onDetectFailed?: () => void
}

const LANDMARK_GROUP: Record<string, string> = Object.fromEntries(
  LANDMARKS.map(lm => [lm.id, lm.group])
)

const HIT_RADIUS = 12
const MEDIAN_IDS = ['tr', 'g', 'n', 'prn', 'sn', 'sto', 'pg', 'me']

export default function FaceCanvas({
  imageUrl, points, activeIndex,
  onPointSet, onPointMove, onAutoDetect, onDetectFailed,
}: FaceCanvasProps) {
  const canvasRef   = useRef<HTMLCanvasElement>(null)
  const imgRef      = useRef<HTMLImageElement | null>(null)
  const offsetRef   = useRef({ ox: 0, oy: 0, scale: 1 })
  const draggingRef = useRef<string | null>(null)
  const detectedRef = useRef('')
  const [detecting, setDetecting] = useState(false)

  // Convert natural image coords → canvas px
  const toCanvas = (pt: Point) => {
    const { ox, oy, scale } = offsetRef.current
    return { x: ox + pt.x * scale, y: oy + pt.y * scale }
  }

  // Convert canvas px → natural image coords (clamp to image bounds)
  const toImage = useCallback((cx: number, cy: number): { x: number; y: number } => {
    const { ox, oy, scale } = offsetRef.current
    const img = imgRef.current
    if (!img || scale === 0) return { x: 0, y: 0 }
    return {
      x: Math.max(0, Math.min(img.naturalWidth,  (cx - ox) / scale)),
      y: Math.max(0, Math.min(img.naturalHeight, (cy - oy) / scale)),
    }
  }, [])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !imgRef.current) return
    const W = canvas.offsetWidth
    const H = canvas.offsetHeight
    if (W === 0 || H === 0) return
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W
      canvas.height = H
    }
    const ctx = canvas.getContext('2d')!
    const img = imgRef.current

    const scale = Math.min(W / img.naturalWidth, H / img.naturalHeight)
    const iw = img.naturalWidth  * scale
    const ih = img.naturalHeight * scale
    const ox = (W - iw) / 2
    const oy = (H - ih) / 2
    offsetRef.current = { ox, oy, scale }

    ctx.clearRect(0, 0, W, H)
    ctx.drawImage(img, ox, oy, iw, ih)

    // Only draw landmarks confirmed so far (0..activeIndex)
    const confirmedIds = new Set(LANDMARKS.slice(0, activeIndex + 1).map(lm => lm.id))
    const visible = Object.fromEntries(
      Object.entries(points).filter(([id]) => confirmedIds.has(id))
    )

    // ── Central axis ─────────────────────────────────────────────
    const axisPts = MEDIAN_IDS.map(id => visible[id]).filter(Boolean)
    if (axisPts.length >= 2) {
      const axisX = axisPts.reduce((s, pt) => s + toCanvas(pt).x, 0) / axisPts.length
      ctx.save()
      ctx.strokeStyle = 'rgba(26,26,26,0.22)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4])
      ctx.beginPath(); ctx.moveTo(axisX, oy); ctx.lineTo(axisX, oy + ih); ctx.stroke()
      ctx.restore()
    }

    // ── Facial thirds lines (N, Sn) ───────────────────────────────
    for (const id of ['n', 'sn'] as const) {
      if (visible[id]) {
        const cy = toCanvas(visible[id]).y
        ctx.save()
        ctx.strokeStyle = 'rgba(26,26,26,0.14)'; ctx.lineWidth = 1; ctx.setLineDash([5, 3])
        ctx.beginPath(); ctx.moveTo(ox, cy); ctx.lineTo(ox + iw, cy); ctx.stroke()
        ctx.restore()
      }
    }

    // ── Bilateral connection lines ────────────────────────────────
    const pairs: [string, string][] = [
      ['eu_r','eu_l'],['zy_r','zy_l'],['go_r','go_l'],
      ['en_r','en_l'],['ex_r','ex_l'],['p_r','p_l'],['al_r','al_l'],['ch_r','ch_l'],
    ]
    for (const [r, l] of pairs) {
      if (visible[r] && visible[l]) {
        const pr = toCanvas(visible[r]), pl = toCanvas(visible[l])
        const c = GROUP_COLOR[LANDMARK_GROUP[r]] ?? '#1A1A1A'
        ctx.save()
        ctx.strokeStyle = c; ctx.globalAlpha = 0.14; ctx.lineWidth = 1; ctx.setLineDash([])
        ctx.beginPath(); ctx.moveTo(pr.x, pr.y); ctx.lineTo(pl.x, pl.y); ctx.stroke()
        ctx.restore()
      }
    }

    // ── Active point pulse ring ───────────────────────────────────
    const activeLm = activeIndex < LANDMARKS.length ? LANDMARKS[activeIndex] : null
    if (activeLm && points[activeLm.id]) {
      const { x, y } = toCanvas(points[activeLm.id])
      const c = GROUP_COLOR[activeLm.group] ?? '#1A1A1A'
      ctx.save()
      ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 2)
      ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.globalAlpha = 0.7; ctx.stroke()
      ctx.beginPath(); ctx.arc(x, y, 22, 0, Math.PI * 2)
      ctx.strokeStyle = c; ctx.lineWidth = 1; ctx.globalAlpha = 0.3; ctx.stroke()
      ctx.restore()
    }

    // ── Points ────────────────────────────────────────────────────
    Object.entries(visible).forEach(([id, pt]) => {
      const { x, y } = toCanvas(pt)
      const c = GROUP_COLOR[LANDMARK_GROUP[id]] ?? '#1A1A1A'
      const lm = LANDMARKS.find(l => l.id === id)
      const isActive = activeLm?.id === id

      ctx.save()
      ctx.beginPath(); ctx.arc(x, y, isActive ? 10 : 7, 0, Math.PI * 2)
      ctx.fillStyle = c; ctx.globalAlpha = 0.18; ctx.fill()
      ctx.restore()

      ctx.save()
      ctx.beginPath(); ctx.arc(x, y, isActive ? 6 : 4, 0, Math.PI * 2)
      ctx.fillStyle = c; ctx.fill()
      ctx.restore()

      ctx.save()
      ctx.font = `${isActive ? 600 : 400} 9px Inter, sans-serif`
      ctx.fillStyle = c; ctx.globalAlpha = isActive ? 1 : 0.75
      ctx.fillText(lm?.shortLabel ?? id, x + 10, y + 3)
      ctx.restore()
    })

    if (detecting) {
      ctx.save()
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(ox, oy, iw, ih)
      ctx.font = '600 13px Inter, sans-serif'; ctx.fillStyle = '#1A1A1A'; ctx.textAlign = 'center'
      ctx.fillText('Detecting landmarks…', W / 2, H / 2)
      ctx.restore()
    }
  }, [points, activeIndex, detecting, toImage])

  useEffect(() => {
    window.addEventListener('resize', draw)
    return () => window.removeEventListener('resize', draw)
  }, [draw])

  // Image load + auto-detect
  useEffect(() => {
    if (!imageUrl) return
    const img = new Image()
    img.src = imageUrl
    img.onload = async () => {
      imgRef.current = img
      draw()

      if (onAutoDetect && detectedRef.current !== imageUrl) {
        detectedRef.current = imageUrl
        setDetecting(true)
        try {
          const positions = await detectFaceLandmarks(img)
          if (positions) {
            // Map in NATURAL image coordinates (no canvas offset)
            const mapped: Record<string, Point> = {}
            for (const [id, idx] of Object.entries(FACE_API_IDX)) {
              if (Array.isArray(idx)) {
                const [i, j] = idx
                mapped[id] = {
                  id,
                  x: (positions[i].x + positions[j].x) / 2,
                  y: (positions[i].y + positions[j].y) / 2,
                }
              } else {
                mapped[id] = { id, x: positions[idx].x, y: positions[idx].y }
              }
            }
            // Estimate the 9 remaining landmarks in natural image coords
            const full = estimateMissingLandmarks(mapped, positions, 0, 0, 1)
            onAutoDetect(full)
          } else {
            onDetectFailed?.()
          }
        } catch {
          onDetectFailed?.()
        } finally {
          setDetecting(false)
        }
      }
    }
  }, [imageUrl, draw, onAutoDetect, onDetectFailed])

  useEffect(() => { draw() }, [draw, points])

  // Canvas px position from mouse event
  const getCanvasPx = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return {
      cx: (e.clientX - rect.left) * (canvas.width  / rect.width),
      cy: (e.clientY - rect.top)  * (canvas.height / rect.height),
    }
  }, [])

  // Find existing point near canvas position
  const findPointAt = useCallback((cx: number, cy: number): string | null => {
    for (const [id, pt] of Object.entries(points)) {
      const { x, y } = toCanvas(pt)
      if (Math.hypot(x - cx, y - cy) < HIT_RADIUS) return id
    }
    return null
  }, [points])

  const handleMouseDown = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const { cx, cy } = getCanvasPx(e)
    const nearId = findPointAt(cx, cy)
    if (nearId) { draggingRef.current = nearId; e.preventDefault() }
  }, [getCanvasPx, findPointAt])

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const { cx, cy } = getCanvasPx(e)
    if (draggingRef.current) {
      const imgPos = toImage(cx, cy)
      onPointMove(draggingRef.current, { id: draggingRef.current, ...imgPos })
    }
    const nearId = findPointAt(cx, cy)
    canvasRef.current!.style.cursor =
      draggingRef.current || nearId ? 'move'
      : activeIndex < LANDMARKS.length ? 'crosshair' : 'default'
  }, [getCanvasPx, findPointAt, onPointMove, toImage, activeIndex])

  const handleMouseUp = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (draggingRef.current) { draggingRef.current = null; return }
    if (activeIndex >= LANDMARKS.length) return
    const { cx, cy } = getCanvasPx(e)
    const imgPos = toImage(cx, cy)
    const lm = LANDMARKS[activeIndex]
    onPointSet(lm.id, { id: lm.id, ...imgPos })
  }, [getCanvasPx, toImage, activeIndex, onPointSet])

  const handleMouseLeave = useCallback(() => {
    draggingRef.current = null
    if (canvasRef.current)
      canvasRef.current.style.cursor = activeIndex < LANDMARKS.length ? 'crosshair' : 'default'
  }, [activeIndex])

  return (
    <canvas
      ref={canvasRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
    />
  )
}
