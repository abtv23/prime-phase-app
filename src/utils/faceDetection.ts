import * as faceapi from 'face-api.js'
import type { Point } from './scoring'

const MODEL_URL = '/models'
let modelPromise: Promise<void> | null = null

function ensureModels() {
  if (!modelPromise) {
    modelPromise = Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
      faceapi.nets.faceLandmark68TinyNet.loadFromUri(MODEL_URL),
    ]).then(() => {})
  }
  return modelPromise
}

export async function detectFaceLandmarks(
  img: HTMLImageElement
): Promise<Array<{ x: number; y: number }> | null> {
  await ensureModels()
  const result = await faceapi
    .detectSingleFace(img, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.3 }))
    .withFaceLandmarks(true)
  return result ? result.landmarks.positions : null
}

// Dlib 68-point model (subject's perspective: right = viewer's left)
// Jaw: 0–16 | R.brow: 17–21 | L.brow: 22–26 | Bridge: 27–30
// Nose base: 31–35 | R.eye: 36–41 | L.eye: 42–47
// Outer lip: 48–59 | Inner lip: 60–67
export type FaceApiIdx = number | [number, number]

export const FACE_API_IDX: Record<string, FaceApiIdx> = {
  n:     27,         // nasion
  prn:   30,         // pronasale
  sn:    33,         // subnasale
  sto:   [51, 57],   // stomion — midpoint upper/lower lip
  me:    8,          // menton
  go_r:  12,         // gonion right (subject right = viewer left)
  go_l:  4,          // gonion left
  en_r:  39,         // endocanthion right
  en_l:  42,         // endocanthion left
  ex_r:  36,         // exocanthion right
  ex_l:  45,         // exocanthion left
  p_r:   [37, 40],   // pupil right
  p_l:   [43, 46],   // pupil left
  al_r:  31,         // alare right
  al_l:  35,         // alare left
  ls:    51,         // labiale superius
  ch_r:  48,         // cheilion right
  ch_l:  54,         // cheilion left
  li:    57,         // labiale inferius
}

// Estimate the 9 landmarks not in the face-api 68-pt model:
// tr, g, eu_r, eu_l, zy_r, zy_l, pg, crista_r, crista_l
export function estimateMissingLandmarks(
  mapped: Record<string, Point>,
  pos: Array<{ x: number; y: number }>,
  ox: number,
  oy: number,
  sc: number,
): Record<string, Point> {
  const m = { ...mapped }

  // Central axis X
  const axisIds = ['n', 'prn', 'sn', 'sto', 'me'].filter(id => m[id])
  const axisX = axisIds.length > 0
    ? axisIds.reduce((s, id) => s + m[id].x, 0) / axisIds.length
    : (m.en_r && m.en_l ? (m.en_r.x + m.en_l.x) / 2 : ox)

  // G (glabella) — midpoint of inner brow corners (pts 21, 22)
  if (!m.g) {
    m.g = {
      id: 'g',
      x: ox + ((pos[21].x + pos[22].x) / 2) * sc,
      y: oy + ((pos[21].y + pos[22].y) / 2) * sc,
    }
  }

  // TR (trichion) — above G by ≈ one middle-third span (N→Sn)
  if (!m.tr && m.g && m.n && m.sn) {
    m.tr = { id: 'tr', x: axisX, y: m.g.y - (m.sn.y - m.n.y) * 1.1 }
  }

  // ZY (zygion) — face-api jaw contour widest visible points (2 and 14)
  if (!m.zy_r) m.zy_r = { id: 'zy_r', x: ox + pos[2].x  * sc, y: oy + pos[2].y  * sc }
  if (!m.zy_l) m.zy_l = { id: 'zy_l', x: ox + pos[14].x * sc, y: oy + pos[14].y * sc }

  // EU (euryon) — ≈5% wider than ZY, raised toward eye level
  if (!m.eu_r && m.zy_r && m.zy_l) {
    const halfW = (m.zy_l.x - m.zy_r.x) / 2
    const midX  = (m.zy_r.x + m.zy_l.x) / 2
    const eyeY  = m.en_r && m.en_l ? (m.en_r.y + m.en_l.y) / 2 : m.zy_r.y
    m.eu_r = { id: 'eu_r', x: midX - halfW * 1.06, y: eyeY + (m.zy_r.y - eyeY) * 0.35 }
    m.eu_l = { id: 'eu_l', x: midX + halfW * 1.06, y: eyeY + (m.zy_l.y - eyeY) * 0.35 }
  }

  // PG (pogonion) — just above ME on axis
  if (!m.pg && m.me && m.sn) {
    m.pg = { id: 'pg', x: axisX, y: m.me.y - (m.me.y - m.sn.y) * 0.05 }
  }

  // CRISTA PHILTRI — between SN and LS, offset ≈ 30% of nose-wing distance
  if (!m.crista_r && m.sn && m.ls && m.al_r) {
    // al_r is subject's right = smaller x; distance from axis to al_r
    const dx = Math.abs(m.sn.x - m.al_r.x) * 0.3
    const dy = (m.ls.y - m.sn.y) * 0.5
    m.crista_r = { id: 'crista_r', x: axisX - dx, y: m.sn.y + dy }
    m.crista_l = { id: 'crista_l', x: axisX + dx, y: m.sn.y + dy }
  }

  return m
}
