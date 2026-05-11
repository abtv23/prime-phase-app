import type { FeatureScoreItem } from './store'

export interface Point { x: number; y: number; id: string }

export const GROUP_COLOR: Record<string, string> = {
  median: '#1A1A1A',
  width:  '#7C3AED',
  eye:    '#2563EB',
  nose:   '#059669',
  mouth:  '#DC2626',
}

export const GROUP_LABEL: Record<string, string> = {
  median: 'Central Axis',
  width:  'Facial Width',
  eye:    'Eye Zone',
  nose:   'Nose',
  mouth:  'Mouth',
}

export interface LandmarkDef {
  id: string
  label: string
  shortLabel: string
  description: string
  group: 'median' | 'width' | 'eye' | 'nose' | 'mouth'
}

export const LANDMARKS: LandmarkDef[] = [
  // ── Central axis (median) ─────────────────────────────────────────
  { id: 'tr',       label: 'Trichion',             shortLabel: 'Tr',   group: 'median', description: 'Midpoint of the hairline (top of face)' },
  { id: 'g',        label: 'Glabella',             shortLabel: 'G',    group: 'median', description: 'Most prominent point between the eyebrows' },
  { id: 'n',        label: 'Nasion',               shortLabel: 'N',    group: 'median', description: 'Root of the nose between the eyes' },
  { id: 'prn',      label: 'Pronasale',            shortLabel: 'Prn',  group: 'median', description: 'Most projecting tip of the nose' },
  { id: 'sn',       label: 'Subnasale',            shortLabel: 'Sn',   group: 'median', description: 'Base of the nasal septum — where it meets the upper lip' },
  { id: 'sto',      label: 'Stomion',              shortLabel: 'Sto',  group: 'median', description: 'Central point of the line where lips meet' },
  { id: 'pg',       label: 'Pogonion',             shortLabel: 'Pg',   group: 'median', description: 'Most prominent point of the chin' },
  { id: 'me',       label: 'Menton',               shortLabel: 'Me',   group: 'median', description: 'Lowest point of the chin (total face height)' },

  // ── Facial width ──────────────────────────────────────────────────
  { id: 'eu_r',     label: 'Euryon Right',         shortLabel: 'Eu R', group: 'width',  description: 'Widest cranial point — right side (above ear)' },
  { id: 'eu_l',     label: 'Euryon Left',          shortLabel: 'Eu L', group: 'width',  description: 'Widest cranial point — left side (above ear)' },
  { id: 'zy_r',     label: 'Zygion Right',         shortLabel: 'Zy R', group: 'width',  description: 'Widest cheekbone point — right side' },
  { id: 'zy_l',     label: 'Zygion Left',          shortLabel: 'Zy L', group: 'width',  description: 'Widest cheekbone point — left side' },
  { id: 'go_r',     label: 'Gonion Right',         shortLabel: 'Go R', group: 'width',  description: 'Outer jaw angle point — right side' },
  { id: 'go_l',     label: 'Gonion Left',          shortLabel: 'Go L', group: 'width',  description: 'Outer jaw angle point — left side' },

  // ── Eye zone ──────────────────────────────────────────────────────
  { id: 'p_r',      label: 'Pupil Right',          shortLabel: 'P R',  group: 'eye',    description: 'Exact centre of the right pupil' },
  { id: 'p_l',      label: 'Pupil Left',           shortLabel: 'P L',  group: 'eye',    description: 'Exact centre of the left pupil' },
  { id: 'en_r',     label: 'Endocanthion Right',   shortLabel: 'En R', group: 'eye',    description: 'Inner corner of the right eye (near nose)' },
  { id: 'en_l',     label: 'Endocanthion Left',    shortLabel: 'En L', group: 'eye',    description: 'Inner corner of the left eye (near nose)' },
  { id: 'ex_r',     label: 'Exocanthion Right',    shortLabel: 'Ex R', group: 'eye',    description: 'Outer corner of the right eye' },
  { id: 'ex_l',     label: 'Exocanthion Left',     shortLabel: 'Ex L', group: 'eye',    description: 'Outer corner of the left eye' },

  // ── Nose ──────────────────────────────────────────────────────────
  { id: 'al_r',     label: 'Alare Right',          shortLabel: 'Al R', group: 'nose',   description: 'Outermost lateral point of the right nose wing' },
  { id: 'al_l',     label: 'Alare Left',           shortLabel: 'Al L', group: 'nose',   description: 'Outermost lateral point of the left nose wing' },

  // ── Mouth ─────────────────────────────────────────────────────────
  { id: 'ls',       label: 'Labiale Superius',     shortLabel: 'Ls',   group: 'mouth',  description: "Centre of the upper lip border — Cupid's bow" },
  { id: 'crista_r', label: 'Crista Philtri Right', shortLabel: 'Cr R', group: 'mouth',  description: 'Right elevated ridge of the philtrum' },
  { id: 'crista_l', label: 'Crista Philtri Left',  shortLabel: 'Cr L', group: 'mouth',  description: 'Left elevated ridge of the philtrum' },
  { id: 'ch_r',     label: 'Cheilion Right',       shortLabel: 'Ch R', group: 'mouth',  description: 'Right corner (commissure) of the mouth' },
  { id: 'ch_l',     label: 'Cheilion Left',        shortLabel: 'Ch L', group: 'mouth',  description: 'Left corner (commissure) of the mouth' },
  { id: 'li',       label: 'Labiale Inferius',     shortLabel: 'Li',   group: 'mouth',  description: 'Centre of the lower lip border' },
]

// ── Helpers ───────────────────────────────────────────────────────────
function dist(a: Point, b: Point) {
  return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2)
}

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

function gaussianScore(ratio: number, ideal: number, sigma: number) {
  const diff = (ratio - ideal) / sigma
  return Math.round(clamp(100 * Math.exp(-0.5 * diff * diff), 45, 100))
}

function hDist(a: Point, b: Point) { return Math.abs(a.x - b.x) }
function vDist(a: Point, b: Point) { return Math.abs(a.y - b.y) }

// ── Score types ───────────────────────────────────────────────────────
export interface ScoreResult {
  symmetry: number
  facialThirds: number
  goldenRatio: number
  fiveFifths: number
  intercanthalRule: number
  jawProportion: number
  lipHarmony: number
  overall: number
  details: Record<string, string>
  featureScores: FeatureScoreItem[]
}

// ── Main calculation ──────────────────────────────────────────────────
export function calculateScores(
  p: Record<string, Point>,
  gender: 'male' | 'female' | 'other' | '' = '',
  age: number | '' = ''
): ScoreResult {

  const faceHeight   = vDist(p.tr,   p.me)
  const bizygomatic  = hDist(p.zy_r, p.zy_l)
  const bigonial     = hDist(p.go_r, p.go_l)
  const euryonWidth  = hDist(p.eu_r, p.eu_l)
  const intercanthal = hDist(p.en_r, p.en_l)
  const eyeWidthR    = hDist(p.en_r, p.ex_r)
  const eyeWidthL    = hDist(p.en_l, p.ex_l)
  const eyeWidth     = (eyeWidthR + eyeWidthL) / 2
  const alWidth      = hDist(p.al_r, p.al_l)
  const mouthWidth   = hDist(p.ch_r, p.ch_l)
  const pupilDist    = hDist(p.p_r,  p.p_l)

  // ── 1. Bilateral Symmetry ────────────────────────────────────────
  const medianIds = ['tr','g','n','prn','sn','sto','pg','me']
  const axisX = medianIds.reduce((s, id) => s + p[id].x, 0) / medianIds.length

  const pairs: [string, string][] = [
    ['eu_r','eu_l'],['zy_r','zy_l'],['go_r','go_l'],
    ['en_r','en_l'],['ex_r','ex_l'],['p_r','p_l'],
    ['al_r','al_l'],['ch_r','ch_l'],['crista_r','crista_l'],
  ]
  const avgAsym = pairs.reduce((sum, [r, l]) => {
    const xAsym = Math.abs(Math.abs(p[r].x - axisX) - Math.abs(p[l].x - axisX))
    const yAsym = Math.abs(p[r].y - p[l].y)
    return sum + (xAsym + yAsym * 0.4) / bizygomatic
  }, 0) / pairs.length

  const symmetry = gaussianScore(avgAsym, 0, 0.05)

  // ── 2. Facial Thirds ─────────────────────────────────────────────
  const upper  = vDist(p.tr, p.g)
  const middle = vDist(p.g,  p.sn)
  const lower  = vDist(p.sn, p.me)
  const total  = upper + middle + lower
  const idealThird = total / 3
  const thirdsDeviation = (
    Math.abs(upper - idealThird) + Math.abs(middle - idealThird) + Math.abs(lower - idealThird)
  ) / (3 * idealThird)
  const facialThirds = gaussianScore(thirdsDeviation, 0, 0.13)

  // ── 3. Golden Ratio ──────────────────────────────────────────────
  const widthHeightRatio = bizygomatic / faceHeight
  const goldenRatio = gaussianScore(widthHeightRatio, 0.65, 0.08)

  // ── 4. Five-Fifths / Eye spacing ─────────────────────────────────
  const icEyeRatio = intercanthal / eyeWidth
  const fiveFifths = gaussianScore(icEyeRatio, 1.05, 0.20)

  // ── 5. Intercanthal–Nasal harmony ───────────────────────────────
  const nasalRatio = alWidth / intercanthal
  const intercanthalRule = gaussianScore(nasalRatio, 0.90, 0.12)

  // ── 6. Jaw proportion ────────────────────────────────────────────
  const jawIdeal = gender === 'female' ? 0.72 : gender === 'male' ? 0.82 : 0.77
  const jawRatio = bigonial / bizygomatic
  const jawProportion = gaussianScore(jawRatio, jawIdeal, 0.12)

  // ── 7. Lip harmony ───────────────────────────────────────────────
  const lipRatio = mouthWidth / pupilDist
  const lipHarmony = gaussianScore(lipRatio, 0.90, 0.16)

  // ── 8. Ear framing (derived from euryon width vs bizygomatic) ────
  // Ideal: ears frame slightly wider than cheekbones, ratio ~1.18
  const earFramingRatio = euryonWidth / bizygomatic
  const earScore = gaussianScore(earFramingRatio, 1.18, 0.10)

  // ── Eye composite (spacing harmony + individual eye width ratio) ─
  // Left-right eye width symmetry
  const eyeSymRatio = Math.min(eyeWidthR, eyeWidthL) / Math.max(eyeWidthR, eyeWidthL)
  const eyeSymScore = gaussianScore(eyeSymRatio, 1.0, 0.08)
  const eyeComposite = Math.round((fiveFifths * 0.55 + eyeSymScore * 0.45))

  // ── Nose composite (alar width harmony + symmetry) ───────────────
  const alSymRatio = 1 - Math.abs(
    Math.abs(p.al_r.x - axisX) - Math.abs(p.al_l.x - axisX)
  ) / (alWidth / 2 + 1)
  const alSymScore = gaussianScore(alSymRatio, 1.0, 0.06)
  const noseComposite = Math.round((intercanthalRule * 0.60 + alSymScore * 0.40))

  // ── Lips composite (harmony + philtrum ratio) ────────────────────
  const philtrumWidth = hDist(p.crista_r, p.crista_l)
  const philtrumRatio = philtrumWidth / mouthWidth
  const philtrumScore = gaussianScore(philtrumRatio, 0.42, 0.09)
  const lipsComposite = Math.round((lipHarmony * 0.65 + philtrumScore * 0.35))

  // ── Jaw/Chin composite ────────────────────────────────────────────
  const chinProjection = dist(p.pg, p.me) / faceHeight
  const chinScore = gaussianScore(chinProjection, 0.105, 0.03)
  const jawComposite = Math.round((jawProportion * 0.70 + chinScore * 0.30))

  // ── Weights ──────────────────────────────────────────────────────
  const rawOverall =
    symmetry         * 0.32 +
    facialThirds     * 0.16 +
    goldenRatio      * 0.17 +
    fiveFifths       * 0.13 +
    intercanthalRule * 0.11 +
    jawProportion    * 0.07 +
    lipHarmony       * 0.04

  const ageNum = typeof age === 'number' && age > 0 ? age : 0
  const ageMod = ageNum === 0 ? 0
    : ageNum < 18 ? -3
    : ageNum <= 35 ? 0
    : ageNum <= 50 ? -2
    : -5

  const overall = Math.round(clamp(rawOverall + ageMod, 45, 100))

  // ── Feature scores (X.X / 10 format) ─────────────────────────────
  const rawFeatures: FeatureScoreItem[] = [
    { id: 'eyes',     label: 'Очи',      labelEn: 'Eyes',     score: eyeComposite,  rank: null },
    { id: 'nose',     label: 'Нос',      labelEn: 'Nose',     score: noseComposite, rank: null },
    { id: 'lips',     label: 'Устни',    labelEn: 'Lips',     score: lipsComposite, rank: null },
    { id: 'jaw',      label: 'Челюст',   labelEn: 'Jaw',      score: jawComposite,  rank: null },
    { id: 'ears',     label: 'Уши',      labelEn: 'Ears',     score: earScore,      rank: null },
    { id: 'symmetry', label: 'Симетрия', labelEn: 'Symmetry', score: symmetry,      rank: null },
  ]

  // Assign rank: top = highest, low = lowest
  const sorted = [...rawFeatures].sort((a, b) => b.score - a.score)
  const featureScores: FeatureScoreItem[] = rawFeatures.map(f => {
    if (f.id === sorted[0].id) return { ...f, rank: 'top' }
    if (f.id === sorted[sorted.length - 1].id) return { ...f, rank: 'low' }
    return f
  })

  return {
    symmetry,
    facialThirds,
    goldenRatio,
    fiveFifths,
    intercanthalRule,
    jawProportion,
    lipHarmony,
    overall,
    featureScores,
    details: {
      symmetry:        `Mean bilateral deviation: ${(avgAsym * 100).toFixed(1)}% of face width`,
      facialThirds:    `Upper (Tr→G) ${(upper/total*100).toFixed(0)}% · Mid (G→Sn) ${(middle/total*100).toFixed(0)}% · Lower (Sn→Me) ${(lower/total*100).toFixed(0)}% — ideal 33/33/33`,
      goldenRatio:     `Bizygomatic/height: ${widthHeightRatio.toFixed(3)} — ideal 0.65`,
      fiveFifths:      `Intercanthal/eye-width: ${icEyeRatio.toFixed(2)} — ideal 1.05`,
      intercanthalRule:`Alar/intercanthal: ${nasalRatio.toFixed(2)} — ideal 0.90`,
      jawProportion:   `Bigonial/bizygomatic: ${jawRatio.toFixed(2)} — ideal ${jawIdeal}`,
      lipHarmony:      `Mouth/interpupillary: ${lipRatio.toFixed(2)} — ideal 0.90`,
    },
  }
}

// ── Spotify-style score word ──────────────────────────────────────────
export function scoreWord(overall: number, lang: 'bg' | 'en' = 'bg'): string {
  if (lang === 'bg') {
    if (overall >= 95) return 'ЛЕГЕНДА'
    if (overall >= 90) return 'ИКОНИЧЕН'
    if (overall >= 85) return 'ЗАШЕМЕТЯВАЩ'
    if (overall >= 80) return 'ЗАБЕЛЕЖИТЕЛЕН'
    if (overall >= 75) return 'ПРИВЛЕКАТЕЛЕН'
    if (overall >= 70) return 'ХАРИЗМАТИЧЕН'
    if (overall >= 65) return 'ОЧАРОВАТЕЛЕН'
    if (overall >= 60) return 'ЗАБЕЛЕЖИМ'
    return 'УНИКАЛЕН'
  }
  if (overall >= 95) return 'LEGEND'
  if (overall >= 90) return 'ICONIC'
  if (overall >= 85) return 'STUNNING'
  if (overall >= 80) return 'EXCEPTIONAL'
  if (overall >= 75) return 'ATTRACTIVE'
  if (overall >= 70) return 'CHARISMATIC'
  if (overall >= 65) return 'CHARMING'
  if (overall >= 60) return 'NOTABLE'
  return 'UNIQUE'
}
